import React from 'react'
import { AuthError as AuthErrorType } from '../types'

interface AuthErrorProps {
  error: AuthErrorType
  onRetry: () => Promise<void>
}

export default function AuthError({ error, onRetry }: AuthErrorProps): React.ReactElement {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
      <div className="mb-4">
        <svg
          className="w-12 h-12 text-red-500 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Authentication Failed</h3>
      <p className="text-sm text-gray-600 mb-4">{error.message}</p>
      {error.retryable && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-[color:var(--sdk-accent)] text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          Retry
        </button>
      )}
    </div>
  )
}

