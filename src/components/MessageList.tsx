import React, { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import { UIMessage } from '../types'

interface MessageListProps {
  messages: UIMessage[]
  onRetry: () => Promise<void>
}

export default function MessageList({ messages, onRetry }: MessageListProps): React.ReactElement {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
      {messages.map((message) => (
        <MessageBubble
          key={message.id ?? message.timestamp}
          message={message}
          onRetry={onRetry}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

