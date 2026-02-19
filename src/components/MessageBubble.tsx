import React from 'react'
import { UIMessage } from '../types'

interface MessageBubbleProps {
  message: UIMessage
  onRetry: () => Promise<void>
}

function formatRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)

  if (seconds < 60) {
    return 'just now'
  }

  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    return `${minutes} min ago`
  }

  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600)
    return `${hours}h ago`
  }

  const days = Math.floor(seconds / 86400)
  return `${days}d ago`
}

export default function MessageBubble({
  message,
  onRetry,
}: MessageBubbleProps): React.ReactElement {
  if (message.status === 'typing') {
    return (
      <div className="self-start animate-fade-in">
        <div className="flex gap-1 px-4 py-3 bg-gray-100 rounded-2xl rounded-bl-sm">
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-dot_1s_ease-in-out_infinite]"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-dot_1s_ease-in-out_infinite]"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-dot_1s_ease-in-out_infinite]"
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    )
  }

  if (message.status === 'error') {
    return (
      <div className="self-start animate-fade-in flex flex-col gap-1 max-w-[75%]">
        <div className="px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-2xl rounded-bl-sm text-sm">
          {message.content}
        </div>
        <button
          onClick={onRetry}
          className="text-xs text-[color:var(--sdk-accent)] hover:underline self-start ml-1 mt-0.5"
        >
          Retry
        </button>
      </div>
    )
  }

  const isUser = message.role === 'user'

  return (
    <div
      className={`flex flex-col gap-1 animate-fade-in max-w-[75%] ${
        isUser ? 'self-end items-end' : 'self-start items-start'
      }`}
    >
      <div
        className={
          isUser
            ? 'px-4 py-2 text-sm leading-relaxed bg-[color:var(--sdk-accent)] text-white rounded-2xl rounded-br-sm'
            : 'px-4 py-2 text-sm leading-relaxed bg-gray-100 text-gray-800 rounded-2xl rounded-bl-sm'
        }
      >
        {message.content}
      </div>
      <span className="text-[10px] text-gray-400 px-1">{formatRelativeTime(message.timestamp)}</span>
    </div>
  )
}

