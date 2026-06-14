# Create_AI_API

Create_AI_API is a companion app: sign up, confirm a login link, and get an
API key that's powered by the [Create_AI chatbot](https://create-pied.vercel.app/)
— use it in your own apps the same way you'd use an OpenAI, Anthropic, or
Ollama Cloud key.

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
- **AI Chatbot** — chat with Create_AI's Qwen models (Qwen3.5, Qwen3-VL 235B,
  Qwen3-Coder, Qwen3), with prompt chips (Explain, Write, Ideas, Plan) and
  ChatGPT-style bubbles. Every request is authenticated with your API key
  and sent to `https://create-pied.vercel.app/api/messages`.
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

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
