# Create_AI_API

Create_AI_API is a companion app: sign up, confirm a login link, and get an
API key (`cai-...`) that's powered by your own Ollama server — use it in
your own apps the same way you'd use an OpenAI, Anthropic, or Ollama Cloud
key.

## Sign-up flow

1. **Account** — email + password (8+ characters). The password is used only
   to validate this step and is discarded immediately — never stored.
2. **Profile** — name + mobile number.
3. **Email sent** — a mock inbox with a "Create_AI_API · Confirm your login"
   message and an "Open your login link" button.
4. **Confirm** — "Do you want to login to this app?" with an Okay button.
   Confirming generates your `cai-...` API key.

## What's inside

- **Home** — overview of your account, API key, and quick links.
- **AI Chatbot** — chat with Qwen models on your Ollama server (Qwen3.5,
  Qwen3-VL 235B, Qwen3-Coder, Qwen3), with prompt chips (Explain, Write,
  Ideas, Plan) and ChatGPT-style bubbles. Every request is authenticated
  with your API key and sent to this app's own `/api/chat` endpoint, which
  forwards it to your Ollama server.
- **WhatsApp** — configure a WhatsApp number to receive a friendly chatbot
  that answers questions about the app.
- **Contact us** — call Create_AI; an AI chatbot answers questions about the
  app over a simulated phone call.
- **Settings** — view/copy/regenerate your API key (masked by default), see
  a ready-to-use code snippet, upgrade to Pro, review the security & privacy
  panel, install the app, and clear local data.
- **Pro subscription** — $25/year, paid by scanning a QR code in Settings.
  Once paid, the account is marked Pro and the payment is recorded.
- **Admin** — visible only on the device that registered the very first
  account on this browser. Lists every registered user (masked emails),
  their plan, and a table of Pro subscription payments (amount, method,
  reference, date).

## How the chatbot is powered (Ollama)

This app includes a serverless function at `api/chat.js`, deployed
automatically by Vercel as `/api/chat`. The browser calls this same-origin
endpoint (avoiding CORS issues), which:

1. Validates the request's `Authorization: Bearer cai-...` key format.
2. Maps the friendly model name (e.g. `qwen3.5`) to a real Ollama model name.
3. Forwards the chat request to `OLLAMA_HOST` (and `OLLAMA_API_KEY` if set).
4. Returns the reply to the browser.

### Required setup after deploying

In your Vercel project, go to **Settings -> Environment Variables** and add:

| Name             | Required | Description                                                      |
|------------------|----------|-------------------------------------------------------------------|
| `OLLAMA_HOST`    | Yes      | URL of your Ollama server, reachable from Vercel (not `localhost`) |
| `OLLAMA_API_KEY` | No       | Bearer token if your Ollama server/Ollama Cloud requires auth     |
| `MODEL_MAP_JSON` | No       | JSON map from UI model names to your actual pulled model names    |

Default model mapping (used if `MODEL_MAP_JSON` is not set):

```json
{
  "qwen3.5": "qwen2.5:7b",
  "qwen3-vl-235b": "qwen2-vl:7b",
  "qwen3-coder": "qwen2.5-coder:7b",
  "qwen3": "qwen2.5:7b"
}
```

Make sure these models are pulled on your Ollama server (`ollama pull qwen2.5:7b`,
etc.), or override `MODEL_MAP_JSON` with model names you've actually pulled.

After adding the environment variables, redeploy (Vercel does this
automatically on the next push, or use **Deployments -> Redeploy**).

> `OLLAMA_HOST=http://localhost:11434` will **not** work once deployed —
> Vercel's servers can't reach your laptop. Use Ollama Cloud or a
> self-hosted server with a public URL (e.g. via a tunnel or a cloud VM).



## Privacy and security

- **Password never retained** — wiped from memory after the account step.
- **Personal details never leave the device** — email, name, and mobile are
  stored only in this browser's local storage and are never included in
  chatbot requests (only `role` and `content` are sent).
- **API key masked by default** — shown as `cai-xxxx••••••••abcd` until you
  choose to reveal it. The code snippet is masked too. Copy always copies
  the real key.
- **Idle auto-lock** — after 2 minutes of inactivity, the app locks behind a
  screen.
- **Log out wipes everything** — account, API key, and chat history are all
  removed from this device.

### What a real backend would add

A browser-only app can reduce on-screen exposure, but real protection
against data breaches needs a server that:

- Hashes passwords with bcrypt/argon2 (never stores plaintext).
- Encrypts personal data (email, name, mobile) at rest.
- Stores only a hash of each API key, shown in full just once at creation.
- Serves everything over HTTPS with secure/HttpOnly cookies.
- Rate-limits signup and key endpoints.
- Keeps PII out of URLs, logs, and analytics.

## Installing the app

Create_AI_API is a installable PWA. Use the Install button on Home or
Settings, or your browser's native install prompt / "Add to Home screen".
Installing keeps your account, key, and chat history saved on your device so
you don't need to log in again.

## Local development

The `/api/chat` serverless function only runs under Vercel's dev server, not
plain `vite dev`. To test the full flow locally:

```bash
npm install -g vercel
vercel dev
```

Set `OLLAMA_HOST` (and optionally `OLLAMA_API_KEY`) in a `.env` file or via
`vercel env` for local testing — see `.env.example`.

If you just want to work on the UI without a working chatbot, `npm run dev`
is fine; `/api/chat` calls will fail with a connection error, which is
expected.

## Build

```bash
npm run build
```

## Troubleshooting

**"I couldn't reach the chatbot right now"** — check, in order:

1. Is `OLLAMA_HOST` set in Vercel's environment variables, and did you
   redeploy after setting it?
2. Is `OLLAMA_HOST` a publicly reachable URL (not `localhost`)?
3. Does your Ollama server have the mapped model pulled (see model mapping
   table above)? Check the response body in your browser's network tab for
   `/api/chat` — it includes a `detail` field with the underlying error.
4. If using Ollama Cloud or a protected server, is `OLLAMA_API_KEY` set
   correctly?
