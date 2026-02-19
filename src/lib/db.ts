import Dexie, { Table } from 'dexie'
import { Message } from '../types'

interface TokenRecord {
  id?: number
  token: string
  expiresAt: number
}

class ChatDatabase extends Dexie {
  messages!: Table<Message>
  tokens!: Table<TokenRecord>

  constructor() {
    super('ChatbotSDKDB')
    this.version(1).stores({
      messages: '++id, sessionId, timestamp',
      tokens: '++id, token, expiresAt',
    })
  }
}

export const db = new ChatDatabase()

export async function saveMessage(message: Omit<Message, 'id'>): Promise<void> {
  await db.messages.add(message as Message)
}

export async function getSessionMessages(sessionId: string): Promise<Message[]> {
  return await db.messages.where('sessionId').equals(sessionId).sortBy('timestamp')
}

export async function clearSession(sessionId: string): Promise<void> {
  await db.messages.where('sessionId').equals(sessionId).delete()
}

export async function storeToken(token: string, expiresAt: number): Promise<void> {
  await db.tokens.clear()
  await db.tokens.add({ token, expiresAt })
}

export async function getStoredToken(): Promise<TokenRecord | undefined> {
  const tokenRecord = await db.tokens.orderBy('expiresAt').reverse().first()
  if (!tokenRecord) {
    return undefined
  }
  if (tokenRecord.expiresAt <= Date.now()) {
    await db.tokens.delete(tokenRecord.id!)
    return undefined
  }
  return tokenRecord
}

export async function clearToken(): Promise<void> {
  await db.tokens.clear()
}

