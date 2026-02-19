import { AuthResponse, AuthError } from '../types'
import { storeToken, getStoredToken, clearToken } from './db'

export function getCIDFromScriptSrc(): string | null {
  const scripts = document.getElementsByTagName('script')
  for (let i = 0; i < scripts.length; i++) {
    const script = scripts[i]
    const src = script.src
    if (src && src.includes('chatbot-sdk.js')) {
      try {
        const url = new URL(src)
        const cid = url.searchParams.get('cid')
        if (cid) {
          return cid
        }
        const pathParts = url.pathname.split('/')
        const filename = pathParts[pathParts.length - 1]
        if (filename === 'chatbot-sdk.js' && pathParts.length > 1) {
          const potentialCid = pathParts[pathParts.length - 2]
          if (potentialCid && potentialCid !== 'dist' && potentialCid !== 'src') {
            return potentialCid
          }
        }
      } catch {
        continue
      }
    }
  }
  return null
}

export function getCookieId(): string | null {
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === 'WIGZO_LEARNER_ID' && value) {
      return decodeURIComponent(value)
    }
  }
  return null
}

export function getDomain(): string {
  return window.location.hostname
}

export async function authenticate(
  authEndpoint: string,
  cid: string,
  cookieId: string | null,
  domain: string
): Promise<AuthResponse> {
  const maxRetries = 3
  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(authEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cid,
          cookieId,
          domain,
        }),
      })

      if (!response.ok) {
        throw new Error(`Auth API returned ${response.status}`)
      }

      const authHeader = response.headers.get('Authorization')
      const expiresHeader = response.headers.get('X-Token-Expires') || response.headers.get('Expires')

      let token: string | null = null
      if (authHeader) {
        token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader
      }

      if (!token) {
        try {
          const data = await response.json()
          if (data && typeof data === 'object' && 'token' in data) {
            token = String(data.token)
          }
        } catch {
          // Response might not be JSON
        }
      }

      if (!token) {
        throw new Error('No token found in response headers or body')
      }

      const expiresAt = expiresHeader
        ? parseInt(expiresHeader, 10)
        : Date.now() + 3600000

      await storeToken(token, expiresAt)

      return { token, expiresAt }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      if (attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt) * 1000
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }

  const authError: AuthError = {
    message: lastError?.message || 'Authentication failed after 3 attempts',
    retryable: true,
  }
  throw authError
}

export async function getValidToken(): Promise<string | null> {
  const tokenRecord = await getStoredToken()
  return tokenRecord?.token || null
}

export function isTokenValid(tokenRecord: { expiresAt: number } | undefined): boolean {
  if (!tokenRecord) {
    return false
  }
  return tokenRecord.expiresAt > Date.now()
}

export { clearToken }

