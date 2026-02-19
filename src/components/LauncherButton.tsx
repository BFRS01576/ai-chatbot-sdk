import React from 'react'

interface LauncherButtonProps {
  isOpen: boolean
  onClick: () => void
  position: 'bottom-right' | 'bottom-left'
}

export default function LauncherButton({
  isOpen,
  onClick,
  position,
}: LauncherButtonProps): React.ReactElement {
  const horizontalClass = position === 'bottom-left' ? 'left-6' : 'right-6'

  return (
    <button
      className={`fixed bottom-6 ${horizontalClass} z-[9999] w-14 h-14 rounded-full shadow-xl flex items-center justify-center bg-[color:var(--sdk-accent)] hover:opacity-90 active:scale-95 transition-all duration-200`}
      aria-label={isOpen ? 'Close chat' : 'Open chat'}
      onClick={onClick}
    >
      {!isOpen ? (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      )}
    </button>
  )
}

