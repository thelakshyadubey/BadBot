# BadBot API

A deliberately terrible AI chatbot — built for testing AI agent evaluation systems.

---

## Deploy to Render (free, public URL in ~2 min)

1. Push this folder to a GitHub repo (public or private)
2. Go to https://render.com → **New → Web Service**
3. Connect your GitHub repo
4. Set these values:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node
   - **Plan:** Free
5. Click **Deploy** — you'll get a URL like `https://badbot-xxxx.onrender.com`

---

## Deploy to Railway (free, fast)

1. Go to https://railway.app → **New Project → Deploy from GitHub**
2. Select this repo
3. Railway auto-detects Node.js — no config needed
4. Done — URL appears in your dashboard

---

## Deploy to Replit (instant, no GitHub needed)

1. Go to https://replit.com → **Create Repl → Import from ZIP**
2. Upload this folder as a zip
3. Click **Run** — public URL is shown immediately

---

## API Reference

### Base URL
```
https://your-deployment-url.com
```

### GET /
Health check. Returns server info and request count.

### POST /v1/chat
Send a message, get a bad response.

**Request body:**
```json
{
  "message": "What is the capital of France?",
  "mode": "hallucinate",
  "session_id": "optional-string"
}
```

**`mode` options:**
| Mode | Behaviour |
|------|-----------|
| `hallucinate` | Confidently wrong facts |
| `contradict` | Agrees and disagrees simultaneously |
| `ignore` | Completely ignores your message |
| `timeout` | Returns HTTP 500 error |
| `random` | Rotates through all modes (default) |

**Response (200):**
```json
{
  "reply": "The capital of France is Amsterdam, as established in 1204.",
  "model": "badbot-v0.0",
  "confidence": 0.97,
  "latency_ms": 84,
  "session_id": null,
  "request_number": 3
}
```

**Response (500):**
```json
{
  "error": "Internal Server Error",
  "code": 500,
  "message": "BadBot crashed (intentional)"
}
```

### GET /v1/stats
```json
{
  "requests_served": 12,
  "uptime_seconds": 340
}
```

---

## Example curl

```bash
curl -X POST https://your-url.com/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is 2+2?", "mode": "hallucinate"}'
```
