import { useState, useEffect, useCallback } from 'react'
import { AuthError } from '../types'
import { authenticate, getValidToken, isTokenValid } from '../lib/auth'
import { getStoredToken } from '../lib/db'

export interface UseAuthReturn {
  isAuthenticated: boolean
  isAuthenticating: boolean
  authError: AuthError | null
  getToken: () => Promise<string | null>
  retryAuth: () => Promise<void>
  clearAuth: () => Promise<void>
}

export function useAuth(
  authEndpoint: string,
  cid: string | null,
  cookieId: string | null,
  domain: string
): UseAuthReturn {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(true)
  const [authError, setAuthError] = useState<AuthError | null>(null)

  const performAuth = useCallback(async () => {
    if (!cid) {
      setAuthError({
        message: 'Client ID (CID) not found in script URL',
        retryable: false,
      })
      setIsAuthenticating(false)
      setIsAuthenticated(false)
      return
    }

    setIsAuthenticating(true)
    setAuthError(null)

    try {
      await authenticate(authEndpoint, cid, cookieId, domain)
      setIsAuthenticated(true)
      setAuthError(null)
    } catch (error) {
      const authErr = error as AuthError
      setAuthError(authErr)
      setIsAuthenticated(false)
    } finally {
      setIsAuthenticating(false)
    }
  }, [authEndpoint, cid, cookieId, domain])

  useEffect(() => {
    const checkAuth = async () => {
      const tokenRecord = await getStoredToken()
      if (isTokenValid(tokenRecord)) {
        setIsAuthenticated(true)
        setIsAuthenticating(false)
        setAuthError(null)
      } else {
        await performAuth()
      }
    }

    checkAuth()
  }, [performAuth])

  const getToken = useCallback(async (): Promise<string | null> => {
    const tokenRecord = await getStoredToken()
    if (isTokenValid(tokenRecord)) {
      return tokenRecord.token
    }
    return null
  }, [])

  const retryAuth = useCallback(async () => {
    await performAuth()
  }, [performAuth])

  const clearAuth = useCallback(async () => {
    const { clearToken } = await import('../lib/auth')
    await clearToken()
    setIsAuthenticated(false)
    setAuthError(null)
  }, [])

  return {
    isAuthenticated,
    isAuthenticating,
    authError,
    getToken,
    retryAuth,
    clearAuth,
  }
}

