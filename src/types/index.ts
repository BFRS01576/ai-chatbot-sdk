export interface SDKConfig {
  agentName: string
  agentAvatar: string
  accentColor: string
  placeholder: string
  apiEndpoint: string
  authEndpoint: string
  position?: 'bottom-right' | 'bottom-left'
  welcomeMessage?: string
  sessionId?: string
}

export interface Message {
  id?: number
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  sessionId: string
}

export type UIMessage = Message & {
  status: 'normal' | 'typing' | 'error'
}

export interface AuthResponse {
  token: string
  expiresAt: number
}

export type AuthError = {
  message: string
  retryable: boolean
}

