import React, { useState, useEffect, useRef } from 'react'

interface InputBarProps {
  placeholder: string
  isLoading: boolean
  isOpen: boolean
  isAuthenticated: boolean
  onSend: (content: string) => Promise<void>
}

export default function InputBar({
  placeholder,
  isLoading,
  isOpen,
  isAuthenticated,
  onSend,
}: InputBarProps): React.ReactElement {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])

  const handleSend = async () => {
    const trimmed = value.trim()
    if (trimmed === '' || isLoading) {
      return
    }

    const content = trimmed
    setValue('')
    await onSend(content)
  }

  return (
    <div className="flex items-center gap-2 px-3 py-3 border-t border-gray-100">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
          }
        }}
        placeholder={placeholder}
        disabled={isLoading || !isAuthenticated}
        className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[color:var(--sdk-accent)] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      />
      <button
        onClick={handleSend}
        disabled={isLoading || value.trim() === '' || !isAuthenticated}
        aria-label="Send message"
        className="w-9 h-9 rounded-full bg-[color:var(--sdk-accent)] flex items-center justify-center hover:opacity-90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" className="opacity-25" />
            <path
              fill="white"
              className="opacity-75"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        )}
      </button>
    </div>
  )
}

