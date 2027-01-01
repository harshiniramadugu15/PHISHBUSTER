# PhishBuster

**AI-powered cybersecurity assistant** that helps everyday users spot phishing SMS/WhatsApp messages, fraudulent emails, suspicious links, and get practical next-step safety advice — powered by **Google Gemini**, **React**, **Express**, and **Supabase**.

---

## Features

1. **Message Scam Detector (`/detect/message`)** — Analyze SMS, WhatsApp, Telegram, or DM messages for urgency cues, fake job offers, OTP/bank scams, impersonation, and suspicious requests.
2. **Email Phishing Detector (`/detect/email`)** — Inspect sender address, display name spoofing, subject line, and body content for phishing markers and social engineering tactics.
3. **Suspicious Link Analyzer (`/detect/url`)** — Perform **safe static heuristic checks** (never fetches or visits the URL!) combined with Gemini AI explanation for lookalike domains, IP-literal hosts, risky TLDs, credential traps, and obfuscation.
4. **Safety Advisor (`/advisor`)** — Describe what happened (e.g., "I clicked a bank link" or "I shared an OTP") and receive an ordered, calm, practical action checklist.
5. **Protected Scan History (`/history`)** — Signed-in users automatically save analyses to Supabase PostgreSQL protected by strict **Row Level Security (RLS)**, with filtering and deletion.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS, React Router, Lucide Icons, Zod, `@supabase/supabase-js` |
| **Backend** | Node.js (ESM), Express, Helmet, CORS, `express-rate-limit`, Zod, `@google/genai`, `@supabase/supabase-js` |
| **AI** | Google Gemini API via official `@google/genai` SDK (backend only) |
| **Database & Auth** | Supabase PostgreSQL + Supabase Auth + RLS |
| **Deployment** | Vercel (frontend) & Render (backend) |

---

## Project Structure

```text
PhishBuster/
├── .gitignore
├── README.md
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── server/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── config/          (env.js, gemini.js, supabase.js)
│       ├── middleware/      (auth.js, rateLimiter.js, errorHandler.js)
│       ├── schemas/         (analysisSchemas.js)
│       ├── services/        (geminiService.js, urlHeuristics.js)
│       └── routes/          (health.js, analyze.js, advisor.js, history.js)
└── client/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── lib/             (supabase.js, api.js)
        ├── context/         (AuthContext.jsx)
        ├── components/      (Navbar, Footer, RiskBadge, AnalysisResultCard, LoadingScanner, ProtectedRoute)
        └── pages/           (LandingPage, Dashboard, MessageDetector, EmailDetector, LinkAnalyzer, SafetyAdvisor, AuthPage, HistoryPage)
```

---

## Local Setup

### 1. Prerequisites
- **Node.js 18+** (Node 20+ recommended)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)
- A **Supabase project** from [supabase.com](https://supabase.com)

### 2. Configure Supabase Database
1. Create a new project in Supabase.
2. Open the **SQL Editor** and run the contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Copy your **Project URL** and **anon public key** from **Settings → API**.

### 3. Configure & Run Backend (`server/`)
```bash
cd server
cp .env.example .env
# Edit .env and set GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY
npm install
npm run dev
```
The API runs on `http://localhost:5000`. Verify with:
```bash
curl http://localhost:5000/api/health
```

### 4. Configure & Run Frontend (`client/`)
```bash
cd client
cp .env.example .env
# Edit .env and set VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

---

## Security Highlights
- **No SSRF:** The URL Analyzer uses purely static parsing and heuristic scoring — the backend **never** fetches or connects to submitted URLs.
- **Backend-only AI Key:** `GEMINI_API_KEY` stays strictly on the server and is never bundled in the frontend.
- **Prompt Injection Defense:** User-submitted text is wrapped in clear delimiters and treated strictly as untrusted data for analysis.
- **Supabase RLS:** Users can only `SELECT`, `INSERT`, and `DELETE` their own rows in `public.analyses` via JWT-authenticated, user-scoped clients.
- **Input Validation & Rate Limiting:** All request bodies and AI outputs are validated with Zod; Helmet, CORS allowlisting, body size limits, and `express-rate-limit` protect every endpoint.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Service & configuration health check |
| `POST` | `/api/analyze/message` | Optional* | Analyze SMS/WhatsApp/DM text |
| `POST` | `/api/analyze/email` | Optional* | Analyze email sender, subject & body |
| `POST` | `/api/analyze/url` | Optional* | Static heuristic + AI URL analysis |
| `POST` | `/api/advisor/recommend` | Optional* | Next-step safety recommendations |
| `GET` | `/api/history` | Required | List authenticated user's saved scans |
| `DELETE` | `/api/history/:id` | Required | Delete one saved scan owned by user |

\*When a valid `Authorization: Bearer <supabase_jwt>` header is included, the result is automatically saved to the user's Supabase history.

---

## Deployment

### Backend → Render
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `PORT`, `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL), `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`

### Frontend → Vercel
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** `VITE_API_URL` (your Render URL), `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Note: Add SPA rewrite (`/* -> /index.html`) if deploying with custom routing rules.

---

## Disclaimer
PhishBuster is an AI-assisted educational and awareness tool. Its risk assessments are advisory and not a guarantee of safety. When in doubt, verify directly through official apps, websites, or phone numbers.
# PHISHBUSTER
# PHISHBUSTER
# PHISHBUSTER
