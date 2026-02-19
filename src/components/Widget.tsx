import React, { useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useChat } from '../hooks/useChat'
import LauncherButton from './LauncherButton'
import ChatWindow from './ChatWindow'
import { SDKConfig } from '../types'
import { getCIDFromScriptSrc, getCookieId, getDomain } from '../lib/auth'

interface WidgetProps {
  config: SDKConfig & { sessionId: string }
  onClearRef: (fn: () => Promise<void>) => void
}

export default function Widget({ config, onClearRef }: WidgetProps): React.ReactElement {
  const cid = getCIDFromScriptSrc()
  const cookieId = getCookieId()
  const domain = getDomain();

  const { isAuthenticated, isAuthenticating, authError, getToken, retryAuth } = useAuth(
    config.authEndpoint,
    cid,
    cookieId,
    domain
  )

  const { messages, isOpen, isLoading, setIsOpen, sendMessage, retryLastMessage, clearChat } =
    useChat(config, getToken)

  useEffect(() => {
    onClearRef(clearChat)
  }, [clearChat, onClearRef])

  return (
    <>
      <LauncherButton
        isOpen={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        position={config.position || 'bottom-right'}
      />
      <p>Hi</p>
      <ChatWindow
        config={config}
        messages={messages}
        isLoading={isLoading}
        isOpen={isOpen}
        authError={authError}
        isAuthenticated={isAuthenticated}
        onClose={() => setIsOpen(false)}
        onSend={sendMessage}
        onRetry={retryLastMessage}
        onClear={clearChat}
        onRetryAuth={retryAuth}
      />
    </>
  )
}

