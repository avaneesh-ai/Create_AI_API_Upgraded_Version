// Create_AI_API's chatbot is powered by the Create_AI chatbot backend at
// https://create-pied.vercel.app/api/messages
//
// Every request is authenticated with the user's own generated API key
// (cai-...), exactly like the credential flow used by OpenAI, Anthropic,
// and Ollama Cloud: the key the app issues is the same key that unlocks
// the chatbot.
//
// Privacy note: only the chat messages and selected model are sent.
// The user's email, name, and mobile number are never included in these
// requests, and the API key itself is never logged or written anywhere
// other than this device's local storage.

const CHAT_ENDPOINT = 'https://create-pied.vercel.app/api/messages'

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

// Sends chat messages to the Create_AI chatbot, authenticated with the API key.
// onToken receives streamed text chunks if the backend streams; otherwise the
// full reply arrives in one onToken call.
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

    if (!res.ok) {
      throw new Error(`Create_AI chatbot responded with status ${res.status}`)
    }

    const contentType = res.headers.get('content-type') || ''

    if (contentType.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()
        for (const line of lines) {
          const trimmed = line.replace(/^data:\s*/, '').trim()
          if (!trimmed || trimmed === '[DONE]') continue
          try {
            const json = JSON.parse(trimmed)
            const chunk = json.delta || json.content || json.text || ''
            if (chunk) onToken(chunk)
          } catch {
            // not JSON, treat as raw text chunk
            onToken(trimmed)
          }
        }
      }
      onDone?.()
      return
    }

    // Non-streaming JSON response
    const data = await res.json()
    const text = data.reply || data.message || data.content || data.text ||
      (Array.isArray(data.content) ? data.content.map(c => c.text).filter(Boolean).join('') : '') ||
      JSON.stringify(data)
    onToken(text)
    onDone?.()
  } catch (err) {
    onError?.(err)
  }
}
