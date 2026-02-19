import { useState, useEffect, useCallback } from 'react'
import { saveMessage, getSessionMessages, clearSession } from '../lib/db'
import { SDKConfig, UIMessage } from '../types'

export interface UseChatReturn {
  messages: UIMessage[]
  isOpen: boolean
  isLoading: boolean
  setIsOpen: (open: boolean) => void
  sendMessage: (content: string) => Promise<void>
  retryLastMessage: () => Promise<void>
  clearChat: () => Promise<void>
}

export function useChat(
  config: SDKConfig & { sessionId: string },
  getToken: () => Promise<string | null>
): UseChatReturn {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const loadMessages = async () => {
      const savedMessages = await getSessionMessages(config.sessionId)
      if (savedMessages.length === 0 && config.welcomeMessage) {
        setMessages([
          {
            role: 'assistant',
            content: config.welcomeMessage,
            timestamp: Date.now(),
            sessionId: config.sessionId,
            status: 'normal',
          },
        ])
      } else {
        setMessages(savedMessages.map((msg) => ({ ...msg, status: 'normal' as const })))
      }
    }

    loadMessages()
  }, [config.sessionId, config.welcomeMessage])

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim()
      if (trimmed === '' || isLoading) {
        return
      }

      const userMsg: UIMessage = {
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
        sessionId: config.sessionId,
        status: 'normal',
      }

      await saveMessage(userMsg)
      setMessages((prev) => [...prev, userMsg])

      setIsLoading(true)

      const typingMsg: UIMessage = {
        role: 'assistant',
        status: 'typing',
        content: '',
        timestamp: Date.now(),
        sessionId: config.sessionId,
      }

      setMessages((prev) => [...prev, typingMsg])

      try {
        const token = await getToken()
        if (!token) {
          throw new Error('No authentication token available')
        }

        const history = messages
          .filter((m) => m.status === 'normal')
          .map((m) => ({
            role: m.role,
            content: m.content,
          }))

        const response = await fetch(config.apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: trimmed,
            history,
          }),
        })

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`)
        }

        const data = await response.json()
        const reply = (data as { reply: string }).reply

        const assistantMsg: UIMessage = {
          role: 'assistant',
          status: 'normal',
          content: reply,
          timestamp: Date.now(),
          sessionId: config.sessionId,
        }

        await saveMessage(assistantMsg)
        setMessages((prev) => prev.filter((m) => m.status !== 'typing').concat(assistantMsg))
      } catch (error) {
        const errorMsg: UIMessage = {
          role: 'assistant',
          status: 'error',
          content: 'Something went wrong. Please try again.',
          timestamp: Date.now(),
          sessionId: config.sessionId,
        }

        setMessages((prev) => prev.filter((m) => m.status !== 'typing').concat(errorMsg))
      } finally {
        setIsLoading(false)
      }
    },
    [config.apiEndpoint, config.sessionId, isLoading, messages, getToken]
  )

  const retryLastMessage = useCallback(async () => {
    let lastErrorIndex = -1
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].status === 'error') {
        lastErrorIndex = i
        break
      }
    }
    if (lastErrorIndex === -1) {
      return
    }

    const withoutError = messages.filter((m) => m.status !== 'error')
    setMessages(withoutError)

    let lastUser: UIMessage | undefined
    for (let i = withoutError.length - 1; i >= 0; i--) {
      if (withoutError[i].role === 'user') {
        lastUser = withoutError[i]
        break
      }
    }
    if (!lastUser) {
      return
    }

    setIsLoading(true)

    const typingMsg: UIMessage = {
      role: 'assistant',
      status: 'typing',
      content: '',
      timestamp: Date.now(),
      sessionId: config.sessionId,
    }

    setMessages((prev) => [...prev, typingMsg])

    try {
      const token = await getToken()
      if (!token) {
        throw new Error('No authentication token available')
      }

      const history = withoutError
        .filter((m) => m.status === 'normal')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }))

      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: lastUser.content,
          history,
        }),
      })

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`)
      }

      const data = await response.json()
      const reply = (data as { reply: string }).reply

      const assistantMsg: UIMessage = {
        role: 'assistant',
        status: 'normal',
        content: reply,
        timestamp: Date.now(),
        sessionId: config.sessionId,
      }

      await saveMessage(assistantMsg)
      setMessages((prev) => prev.filter((m) => m.status !== 'typing').concat(assistantMsg))
    } catch (error) {
      const errorMsg: UIMessage = {
        role: 'assistant',
        status: 'error',
        content: 'Something went wrong. Please try again.',
        timestamp: Date.now(),
        sessionId: config.sessionId,
      }

      setMessages((prev) => prev.filter((m) => m.status !== 'typing').concat(errorMsg))
    } finally {
      setIsLoading(false)
    }
  }, [config.apiEndpoint, config.sessionId, messages, getToken])

  const clearChat = useCallback(async () => {
    await clearSession(config.sessionId)
    if (config.welcomeMessage) {
      setMessages([
        {
          role: 'assistant',
          content: config.welcomeMessage,
          timestamp: Date.now(),
          sessionId: config.sessionId,
          status: 'normal',
        },
      ])
    } else {
      setMessages([])
    }
  }, [config.sessionId, config.welcomeMessage])

  return {
    messages,
    isOpen,
    isLoading,
    setIsOpen,
    sendMessage,
    retryLastMessage,
    clearChat,
  }
}

