import React from 'react'
import { createRoot } from 'react-dom/client'
import Widget from './components/Widget'
import { clearSession } from './lib/db'
import { SDKConfig } from './types'
import { getCIDFromScriptSrc } from './lib/auth'

// @ts-expect-error — CSS imported as raw text string via esbuild loader
import tailwindStyles from './styles/generated-styles.css'

let mounted = false
let activeSessionId: string | null = null
let clearSessionRef: (() => Promise<void>) | null = null

export function init(config: SDKConfig): void {
  if (mounted) {
    return
  }

  mounted = true
  activeSessionId = config.sessionId || `session_${Date.now()}`

  const cid = getCIDFromScriptSrc()
  if (!cid) {
    console.error('ChatbotSDK: CID not found in script URL. Please include ?cid=your-client-id in the script src.')
    return
  }

  const div = document.createElement('div')
  div.id = 'chatbot-sdk-root'
  document.body.appendChild(div)

  const shadowRoot = div.attachShadow({ mode: 'open' })

  const styleElement = document.createElement('style')
  styleElement.textContent = tailwindStyles as string
  shadowRoot.appendChild(styleElement)

  const accentStyle = document.createElement('style')
  accentStyle.textContent = `:host, * { --sdk-accent: ${config.accentColor}; }`
  shadowRoot.appendChild(accentStyle)

  const appContainer = document.createElement('div')
  shadowRoot.appendChild(appContainer)

  const root = createRoot(appContainer)
  root.render(
    <React.StrictMode>
      <Widget
        config={{ ...config, sessionId: activeSessionId }}
        onClearRef={(fn) => {
          clearSessionRef = fn
        }}
      />
      <p>Hi</p>
    </React.StrictMode>
  )
}

export async function clearSessionPublic(): Promise<void> {
  if (clearSessionRef) {
    await clearSessionRef()
  } else if (activeSessionId) {
    await clearSession(activeSessionId)
  }
}

;(window as any).ChatbotSDK = {
  init,
  clearSession: clearSessionPublic,
}

