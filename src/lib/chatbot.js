// Create_AI_API's chatbot is powered by your own Ollama server, via the
// /api/chat serverless function deployed alongside this app on Vercel.
//
// Calling /api/chat (same-origin) avoids browser CORS restrictions that
// would block a direct cross-origin call to an external API, and keeps
// any Ollama credentials server-side only.
//
// Every request is authenticated with the user's own generated API key
// (cai-...), exactly like the credential flow used by OpenAI, Anthropic,
// and Ollama Cloud: the key the app issues is the same key that unlocks
// the chatbot. /api/chat validates this key before forwarding to Ollama.
//
// Privacy note: only the chat messages and selected model are sent.
// The user's email, name, and mobile number are never included in these
// requests, and the API key itself is never logged or written anywhere
// other than this device's local storage.

const CHAT_ENDPOINT = '/api/chat'

export const QWEN_MODELS = [
  { id: 'qwen3.5', name: 'Qwen3.5', tagline: 'Latest flagship — balanced and fast', tag: 'Cloud' },
  { id: 'qwen3-vl-235b', name: 'Qwen3-VL 235B', tagline: 'Vision-language, great for images and docs', tag: 'Cloud' },
  { id: 'qwen3-coder', name: 'Qwen3-Coder', tagline: 'Specialized for programming help', tag: 'Cloud' },
  { id: 'qwen3', name: 'Qwen3', tagline: 'General purpose, local or cloud', tag: 'Local/Cloud' },
]

export const PROMPT_CHIPS = [
  { label: 'Explain', prompt: 'Can you explain how this works in simple terms?' },
  { label: 'Write', prompt: 'Help me write something based on this.' },
  { label: 'Ideas', prompt: 'Give me a few ideas to consider.' },
  { label: 'Plan', prompt: 'Help me put together a step-by-step plan.' },
]

// Sends chat messages to /api/chat, authenticated with the user's API key.
// The current implementation is non-streaming: the full reply arrives in one
// onToken call, then onDone fires.
export async function sendChatMessage({ apiKey, model, messages, onToken, onDone, onError }) {
  try {
    const res = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model, messages }),
    })

    const data = await res.json().catch(() => null)

    if (!res.ok) {
      const message = data?.error || `The chatbot responded with status ${res.status}.`
      throw new Error(message)
    }

    const text = data?.reply || ''
    onToken(text || "I didn't get a response back. Please try again.")
    onDone?.()
  } catch (err) {
    onError?.(err)
  }
}
