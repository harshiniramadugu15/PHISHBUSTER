# PhishBuster

**Titanium Security · AI-Powered Cybersecurity Command Center** (`Detect. Analyze. Protect.`) — helps everyday users spot phishing SMS/WhatsApp messages, fraudulent emails, suspicious links, and get practical next-step safety advice, with **optional screenshot OCR + multimodal analysis** powered by **Google Gemini**, **Three.js**, **React**, **Express**, and **Supabase**.

---

## Features

1. **Cinematic 3D Intro & Titanium Security UI** — Interactive Three.js background, 3D golden shield with padlock opening intro (`?intro=1` to replay; plays once per session with **Skip Intro** & `prefers-reduced-motion` support), holographic hero shield, and **Threat Radar** plotting real saved scan telemetry.
2. **SMS & Chat Message Detector (`/detect/message`)** — Analyze SMS, WhatsApp, Telegram, or DM messages for urgency cues, fake job offers, OTP/bank scams, and impersonation. Supports **up to 3 optional screenshots**.
3. **Email Phishing Detector (`/detect/email`)** — Inspect sender address, display name spoofing, subject line, and body content for phishing markers and social engineering tactics. Supports **up to 3 optional screenshots**.
4. **Link Safety Checker (`/detect/url`)** — Perform **safe static heuristic checks** (never fetches or visits URLs!) combined with Gemini AI explanation for lookalike domains, IP-literal hosts, risky TLDs, credential traps, and obfuscation. Supports **up to 2 optional screenshots**.
5. **Guided Scam Response Adviser (`/advisor`)** — Describe what happened (e.g., "I clicked a bank link" or "I shared an OTP") and receive an ordered, calm, practical action checklist. Supports **up to 3 optional screenshots**.
6. **Universal Screenshot Attachment (OCR + Visual Analysis)** — Integrated inside all 4 scanners (text-only, screenshot-only, or combined mode):
   - Drag-and-drop & Browse Files (`PNG`, `JPG`, `JPEG`, `WEBP`, max `5 MB` each, `15 MB` total).
   - Validated in memory via MIME type + **binary magic-byte signatures** (never written to disk or permanently stored).
   - **Tesseract.js OCR** extracts visible text & static URLs, then **Gemini multimodal vision** cross-checks typed input against screenshot evidence, distinguishing `Confirmed`, `Warning Sign`, and `Uncertain` findings.
7. **Protected Scan History (`/history`)** — Signed-in users automatically save analyses to Supabase PostgreSQL protected by strict **Row Level Security (RLS)**, with filtering and deletion.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS, Three.js, React Router, Lucide Icons, Zod, `@supabase/supabase-js` |
| **Backend** | Node.js (ESM), Express, Helmet, CORS, `express-rate-limit`, Multer (memory storage), Tesseract.js (OCR), Zod, `@google/genai`, `@supabase/supabase-js` |
| **AI** | Google Gemini API via official `@google/genai` SDK (backend only; default `gemini-3.5-flash-lite`) |
| **Database & Auth** | Supabase PostgreSQL + Supabase Auth + RLS |
| **Deployment** | Vercel (frontend) & Render (backend) |

---

## Project Structure

```text
PHISHBUSTER/
├── .gitignore
├── README.md
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── server/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── config/          (env.js, gemini.js, supabase.js)
│       ├── middleware/      (auth.js, rateLimiter.js, upload.js, errorHandler.js)
│       ├── schemas/         (analysisSchemas.js)
│       ├── services/        (geminiService.js, screenshotService.js, urlHeuristics.js)
│       └── routes/          (health.js, analyze.js, advisor.js, history.js)
└── client/
    ├── package.json
    ├── package-lock.json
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
        ├── components/      (CinematicIntro3D, CyberBackground3D, HeroShield3D, ThreatRadar, ScreenshotAttachment, AnalysisResultCard, Navbar, Footer, RiskBadge, LoadingScanner, ProtectedRoute)
        └── pages/           (LandingPage, Dashboard, MessageDetector, EmailDetector, LinkAnalyzer, SafetyAdvisor, AuthPage, HistoryPage)
```

---

## Local Setup

### 1. Prerequisites
- **Node.js 18+** (Node 20+ recommended)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)
- A **Supabase project** from [supabase.com](https://supabase.com)

### 2. Configure Supabase Database
1. Create or open a project in Supabase.
2. Open the **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Copy your **Project URL** and **Publishable key** (`sb_publishable_...`, recommended) from **Settings → API Keys** (legacy `anon` key is also supported as a fallback).
4. Add `http://localhost:5173/auth` under **Authentication → URL Configuration → Redirect URLs**.

### 3. Configure & Run Backend (`server/`)
```bash
cd server
cp .env.example .env
# Edit .env and set GEMINI_API_KEY, GEMINI_MODEL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY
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
# Edit .env and set VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

---

## Security Highlights
- **No SSRF:** The URL Analyzer and OCR URL extractor use purely static parsing and heuristic scoring — the backend **never** fetches or connects to submitted or extracted URLs.
- **In-Memory Screenshot Handling:** Uploaded screenshots are verified by magic bytes, capped at `5 MB` each / `15 MB` total, processed strictly in RAM, and never written to disk or permanently stored.
- **Backend-only AI Key:** `GEMINI_API_KEY` stays strictly on the server and is never bundled in the frontend.
- **Prompt Injection Defense:** Both user text (`<untrusted_input>`) and OCR output (`<untrusted_screenshot_ocr>`) are isolated and treated strictly as untrusted data.
- **Supabase RLS:** Users can only `SELECT`, `INSERT`, and `DELETE` their own rows in `public.analyses` via JWT-authenticated, user-scoped clients with `CHECK` size constraints.
- **Input Validation & Rate Limiting:** All requests and AI outputs are validated with Zod; Helmet, CORS allowlisting, body size limits, and `express-rate-limit` protect every endpoint.

---

## API Endpoints

| Method | Endpoint | Auth | Content Types | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | — | Service & configuration health check |
| `POST` | `/api/analyze/message` | Optional* | `JSON` / `multipart/form-data` | Analyze SMS/WhatsApp/DM text (+ up to 3 screenshots) |
| `POST` | `/api/analyze/email` | Optional* | `JSON` / `multipart/form-data` | Analyze email sender, subject & body (+ up to 3 screenshots) |
| `POST` | `/api/analyze/url` | Optional* | `JSON` / `multipart/form-data` | Static heuristic + AI URL analysis (+ up to 2 screenshots) |
| `POST` | `/api/advisor/recommend` | Optional* | `JSON` / `multipart/form-data` | Next-step safety recommendations (+ up to 3 screenshots) |
| `GET` | `/api/history` | Required | — | List authenticated user's saved scans |
| `DELETE` | `/api/history/:id` | Required | — | Delete one saved scan owned by user |

\*When a valid `Authorization: Bearer <supabase_jwt>` header is included, the result (and safe OCR metadata — never raw images) is automatically saved to the user's Supabase history.

---

## Deployment

### Backend → Render
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `PORT`, `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL), `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`

### Frontend → Vercel
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** `VITE_API_URL` (your Render URL), `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
- Note: Add SPA rewrite (`/* -> /index.html`) if deploying with custom routing rules.

---

## Disclaimer
PhishBuster is an AI-assisted educational and awareness tool. Its risk assessments are advisory and not a guarantee of safety — screenshots do not guarantee certainty. When in doubt, verify directly through official apps, websites, or phone numbers.
