import React from 'react'
import MessageList from './MessageList'
import InputBar from './InputBar'
import AuthError from './AuthError'
import { SDKConfig, UIMessage, AuthError as AuthErrorType } from '../types'

interface ChatWindowProps {
  config: SDKConfig & { sessionId: string }
  messages: UIMessage[]
  isLoading: boolean
  isOpen: boolean
  authError: AuthErrorType | null
  isAuthenticated: boolean
  onClose: () => void
  onSend: (content: string) => Promise<void>
  onRetry: () => Promise<void>
  onClear: () => Promise<void>
  onRetryAuth: () => Promise<void>
}

export default function ChatWindow({
  config,
  messages,
  isLoading,
  isOpen,
  authError,
  isAuthenticated,
  onClose,
  onSend,
  onRetry,
  onClear,
  onRetryAuth,
}: ChatWindowProps): React.ReactElement | null {
  if (!isOpen) {
    return null
  }

  const horizontalClass = config.position === 'bottom-left' ? 'left-6' : 'right-6'

  return (
    <div
      role="dialog"
      aria-label={`Chat with ${config.agentName}`}
      className={`fixed bottom-24 z-[9998] w-96 h-[560px] rounded-2xl shadow-2xl flex flex-col overflow-hidden bg-white border border-gray-100 animate-slide-up ${horizontalClass}`}
    >
      <div className="flex items-center gap-3 px-4 py-3 bg-[color:var(--sdk-accent)]">
        <img
          src={config.agentAvatar}
          alt={config.agentName}
          className="w-9 h-9 rounded-full object-cover border-2 border-white/30"
        />
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">{config.agentName}</p>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-300 rounded-full" />
            <span className="text-white/80 text-xs">Online</span>
          </div>
        </div>
        <button
          aria-label="Clear conversation"
          title="Clear conversation"
          onClick={onClear}
          className="text-white/70 hover:text-white transition-colors p-1"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
        <button
          aria-label="Close chat"
          onClick={onClose}
          className="text-white/70 hover:text-white transition-colors p-1"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      {authError ? (
        <AuthError error={authError} onRetry={onRetryAuth} />
      ) : (
        <>
          <MessageList messages={messages} onRetry={onRetry} />
          <InputBar
            placeholder={config.placeholder}
            isLoading={isLoading}
            isOpen={isOpen}
            isAuthenticated={isAuthenticated}
            onSend={onSend}
          />
        </>
      )}
    </div>
  )
}

