# ScamSathi

> **Spot the manipulation. Stop the scam.**  
> An AI-powered scam detection and intervention assistant focused on the **HOOK stage** of modern Indian and digital scams.

---

## Problem Statement

Modern scams in India rarely look like obvious spam. Fraudsters impersonate police, CBI, TRAI, customs, banks, or even family members across SMS, WhatsApp, email, voice/video calls, and lookalike links. Their goal in the first 60 seconds—the **Hook stage**—is to trigger fear, urgency, greed, or isolation before a victim pauses to verify. Once panicked victims stay on the line, install remote-access tools, or share OTPs, financial loss happens rapidly.

Existing security tools react too late or overwhelm stressed, non-technical users with technical jargon.

---

## Solution

**ScamSathi** intervenes during the Hook stage by translating suspicious messages, call transcripts, and URLs into calm, plain-language clarity in seconds:

- Exposes psychological manipulation tactics and highlights the **exact dangerous phrases** inside the text.
- Surfaces a **zero-scroll Emergency Action Panel** for high-risk contacts (`STOP. DO NOT TRANSFER MONEY.`, OTP/app/verification safeguards, and direct **1930** / **cybercrime.gov.in** links).
- Provides an interactive **AI Safety Assistant** built for elderly users, first-time smartphone users, and anyone under active pressure.
- Distinguishes **suspected manipulation** from **confirmed fraud** and accurately passes legitimate bank alerts and ordinary personal chats at `LOW` risk.

---

## Key Features

1. **Multi-Channel Scam Analysis Workspace**
   - Supports **SMS**, **WhatsApp**, **Email**, **Call Transcripts**, and **Suspicious URLs**.
   - Client-side and server-side input validation and sanitization (strips invisible zero-width obfuscation and control characters; treats submitted text strictly as untrusted data).
2. **Visual Risk Indicator (`0–100` & `LOW | MEDIUM | HIGH | CRITICAL`)**
   - Clear score bar, plain-English verdict, and explicit distinction between automated hook suspicion and confirmed fraud.
3. **Interactive Sentence & Phrase Highlighting**
   - Highlights suspicious phrases inline inside the user's pasted text and explains **why each phrase is dangerous** (e.g., manufactured countdowns, secrecy orders, lookalike domains).
4. **Zero-Scroll Emergency Action Panel**
   - Automatically appears above the fold on `HIGH` and `CRITICAL` results with immediate directives:
     - `STOP. DO NOT TRANSFER MONEY.`
     - `Never share OTPs or passwords.`
     - `Do not install unknown applications.`
     - `Verify independently before responding.`
   - Direct links to **1930** (National Cybercrime Helpline) and **https://cybercrime.gov.in**.
5. **AI Safety Assistant**
   - One-tap calm answers to:
     - *Why is this message suspicious?*
     - *What should I do now?*
     - *How can I verify whether this is genuine?*
     - *What if I already transferred money?*
   - Supports custom follow-up questions without ever generating fake bank/police phone numbers or requesting credentials.
6. **Demonstration Library & Safe Controls**
   - Includes **Digital Arrest**, **Fake Bank KYC**, **Courier Scam**, **Fake Job Offer**, **Investment Fraud**, **Family Emergency Impersonation**, **TRAI SIM Cutoff**, **Fake CBI/RBI Call**, plus **3 legitimate/safe messages** (bank alert, rail confirmation, ordinary personal WhatsApp chat).
7. **Safety Resources & 15-Second Call Check**
   - Official Indian cyber reporting directory (`1930`, `cybercrime.gov.in`, `sancharsaathi.gov.in`), interactive live-call pressure check, and common scam playbooks.

---

## Architecture

```
Browser (React + Vite + Tailwind)
  │
  ├── POST /api/analyze   ──▶ Input Sanitizer + Prompt Isolation ──▶ Google Gemini API
  ├── POST /api/assistant ──▶ Safety Rules + Grounded Context    ──▶ Google Gemini API
  └── GET  /api/health    ──▶ Server & Gemini Readiness Check
  │
  └── Transparent Local Fallback Engine (src/engine/analyzer.ts & assistant.ts)
      Active automatically if GEMINI_API_KEY is absent or upstream AI is unreachable.
```

- **Security Boundaries:** `GEMINI_API_KEY` is read strictly on the server (`server/` for Node/local, `api/` for Vercel Serverless Functions) and is never bundled into `dist/`. User inputs are wrapped inside `<UNTRUSTED_SUBMISSION_DATA>` delimiters and validated against a strict JSON schema (`risk_score`, `risk_level`, `verdict`, `summary`, `detected_tactics`, `evidence`, `red_flags`, `recommended_actions`, `verification_steps`).

---

## Technology Stack

- **Frontend:** React 19, TypeScript (strict mode), Vite, Tailwind CSS v4, Lucide Icons, Onest Variable & JetBrains Mono fonts
- **Backend / Serverless API:** Node.js 24 native HTTP server (`server/`) & Vercel Web-Standard Serverless Functions (`api/`)
- **AI Provider:** Google Gemini API (`gemini-3.5-flash-lite` via REST `generateContent` with structured JSON output)
- **Testing:** Vitest (unit, sanitization, schema normalization, HTTP server, and Vercel handler integration tests)

---

## Setup Instructions

### 1. Prerequisites
- Node.js `>= 20` (tested on `v24.16.0`)
- A Google Gemini API key from Google AI Studio

### 2. Local Development

```bash
git clone https://github.com/AM-iSMAIL/quad-ai-hackathon.git
cd quad-ai-hackathon
npm install
cp .env.example .env
```

Edit `.env` and set your server-side key:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=8787
```

Run both the API server (`:8787`) and Vite frontend (`:5173`) concurrently:

```bash
npm run dev
```

Or run the production build locally:

```bash
npm run build
npm start
```

### 3. Running Tests & Checks

```bash
npm run typecheck
npm test
npm run build
```

### 4. Vercel Deployment

1. Import the GitHub repository into Vercel (or run `vercel --prod` via Vercel CLI).
2. Add the environment variable in Vercel Project Settings → Environment Variables:
   - **`GEMINI_API_KEY`** *(Required for live Gemini AI analysis and assistant)* — your Google Gemini API key.
   - **`GEMINI_MODEL`** *(Optional)* — defaults to `gemini-3.5-flash-lite`.
3. Never prefix `GEMINI_API_KEY` with `VITE_`. Keep it server-only.

---

## Screenshots

### Desktop Workspace (`1440×900`)
![ScamSathi Desktop Workspace](docs/screenshots/1440x900.png)

### Mobile Responsive View (`390×844`)
![ScamSathi Mobile View](docs/screenshots/390x844.png)

### Full Application Overview
![ScamSathi Full Page](docs/screenshots/full/1440x900-full.png)

---

## Future Improvements

- **Multilingual Vernacular Support:** Native Hindi, Tamil, Telugu, Bengali, and Marathi hook detection and voice-readout guidance for elderly users.
- **Audio & Screenshot OCR Upload:** Allow users to upload call recordings or WhatsApp screenshots directly for transcription and visual deepfake/forgery cues.
- **Verified Institution Directory Integration:** Cross-check SMS sender headers (DLT entity IDs) and official `.gov.in` / RBI bank directories in real time.
- **One-Tap Family Alert:** Let panicked users send a calm pre-formatted summary to a trusted emergency contact before taking financial action.
