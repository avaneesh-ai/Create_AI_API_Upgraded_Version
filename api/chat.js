// /api/chat — server-side proxy between Create_AI_API and your Ollama server.
//
// Why this exists: the frontend can't call an Ollama server directly from the
// browser without CORS support, and shouldn't expose OLLAMA_API_KEY to the
// client. This function runs server-side on Vercel, validates the user's
// cai-... key, forwards the request to Ollama, and streams the reply back.
//
// Required environment variables (set in Vercel -> Project Settings -> Environment Variables):
//   OLLAMA_HOST     e.g. https://your-ollama-server.example.com
//   OLLAMA_API_KEY  (optional) bearer token for Ollama Cloud or a protected server
//
// Model mapping: the UI shows friendly Qwen model names. Map each to the
// actual model name pulled on your Ollama server via OLLAMA_MODEL_MAP below,
// or override with the MODEL_MAP_JSON environment variable.

const DEFAULT_MODEL_MAP = {
  'qwen3.5': 'qwen2.5:7b',
  'qwen3-vl-235b': 'qwen2-vl:7b',
  'qwen3-coder': 'qwen2.5-coder:7b',
  'qwen3': 'qwen2.5:7b',
}

function getModelMap() {
  if (process.env.MODEL_MAP_JSON) {
    try {
      return { ...DEFAULT_MODEL_MAP, ...JSON.parse(process.env.MODEL_MAP_JSON) }
    } catch {
      return DEFAULT_MODEL_MAP
    }
  }
  return DEFAULT_MODEL_MAP
}

function isValidApiKey(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false
  const key = authHeader.slice('Bearer '.length).trim()
  // cai-<32 alphanumeric characters>
  return /^cai-[A-Za-z0-9]{32}$/.test(key)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed. Use POST.' })
  }

  const authHeader = req.headers['authorization']
  if (!isValidApiKey(authHeader)) {
    return res.status(401).json({ error: 'Missing or invalid API key. Send "Authorization: Bearer cai-..."' })
  }

  const ollamaHost = process.env.OLLAMA_HOST
  if (!ollamaHost) {
    return res.status(503).json({
      error: 'The chatbot is not connected yet. Set OLLAMA_HOST in this project\'s environment variables and redeploy.',
    })
  }

  const { model, messages } = req.body || {}
  if (!model || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Request body must include "model" and "messages".' })
  }

  const modelMap = getModelMap()
  const ollamaModel = modelMap[model] || model

  try {
    const ollamaRes = await fetch(`${ollamaHost.replace(/\/$/, '')}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.OLLAMA_API_KEY ? { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` } : {}),
      },
      body: JSON.stringify({
        model: ollamaModel,
        messages,
        stream: false,
      }),
    })

    if (!ollamaRes.ok) {
      const text = await ollamaRes.text().catch(() => '')
      return res.status(502).json({
        error: `Ollama server responded with status ${ollamaRes.status}.`,
        detail: text.slice(0, 500),
      })
    }

    const data = await ollamaRes.json()
    const reply = data.message?.content || data.response || ''

    return res.status(200).json({ reply })
  } catch (err) {
    return res.status(502).json({
      error: 'Could not reach the Ollama server.',
      detail: err.message,
    })
  }
}
