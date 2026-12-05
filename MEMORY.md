# ScamSathi — Project Memory

## Project Overview & Mission
**ScamSathi** (*Spot the manipulation. Stop the scam.*) is an AI-powered cybersecurity and scam prevention web application focused specifically on the **HOOK stage** of modern scams (initial SMS, WhatsApp, email, call transcript, or suspicious URL contact). It helps stressed, non-technical users identify psychological manipulation tactics, impersonation cues, and domain traps in real time before escalation or financial extraction occurs.

## Tech Stack & Versions
- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), minimalist white & dark navy palette with blue accents
- **Icons:** `lucide-react`
- **Typography:** Self-hosted `@fontsource-variable/onest` (UI/display) + `@fontsource/jetbrains-mono` (URL/technical indicator telemetry)
- **Testing:** Vitest (unit tests for Hook-stage forensic analyzer)

## Architecture & Core Decisions
- **Server-Side Gemini API Pipeline (`server/`):** Native Node 24 HTTP server (`server/app.ts`, `server/index.ts`) exposing `GET /api/health` and `POST /api/analyze` with strict input validation & sanitization (`server/sanitize.ts`), `x-goog-api-key` env-var authentication (`GEMINI_API_KEY` in `.env`, never bundled into frontend), prompt-injection `<UNTRUSTED_SUBMISSION_DATA>` isolation, structured JSON schema enforcement (`server/gemini.ts`), and credential-advice safety filtering.
- **Frontend Integration & Safe Fallback (`src/engine/provider.ts`, `src/engine/analyzer.ts`):** `analyzeWithPipeline` sends requests to `/api/analyze` via Vite proxy (`/api` -> `127.0.0.1:8787`) and maps Gemini's structured JSON (`risk_score`, `risk_level`, `verdict`, `summary`, `detected_tactics`, `evidence`, `red_flags`, `recommended_actions`, `verification_steps`) into inline highlighted evidence + URL forensics. Falls back transparently to local Hook screening (`analyzeHookInput`) if the server is offline or `GEMINI_API_KEY` is unconfigured.
- **UX & Accessibility:** Designed for users under acute stress—immediate workspace above the fold, clear 5-channel selector, realistic sample library (including a benign control alert), inline highlighted evidence, calm action steps, and India-specific emergency reporting resources (`1930`, `cybercrime.gov.in`, Sanchar Saathi / Chakshu).

## Progress & Roadmap
- [x] Project initialized with TypeScript strict mode, Tailwind CSS v4, and Vite config
- [x] Implement Hook-stage forensic engine (`src/engine/`) and sample datasets (`src/data/`)
- [x] Build modular responsive UI sections (Navbar, Hero, Workspace, Results, How It Works, Safety Resources, Footer)
- [x] Verify with `tsc`, `vitest`, production `vite build`, `impeccable detect`, and desktop/mobile `first-viewport` captures
- [x] Implement server-side Google Gemini API endpoint (`server/`), input sanitization, structured JSON contract, and frontend integration
- [x] Transform into intervention assistant: zero-scroll Emergency Action Panel (`STOP. DO NOT TRANSFER MONEY`, OTP/app/verify rules, `1930`/`cybercrime.gov.in`), interactive AI Safety Assistant (`/api/assistant` + local fallback), 12-scenario Demonstration Library (6 scam categories + 4 safe controls), and suspected-vs-confirmed clarity
- [x] Unslop full UI redesign: ink-on-desk palette (`#f5f7fa` / `#ffffff` / `#0b1528`), balanced 2-col verification desk + Live Hook Specimen, full-width 4-col Demonstration Library (`All 12` / `Scams 8` / `Safe 4`), hairline kill-chain & emergency reporting desk, deployed at `https://scamsathi-three.vercel.app` using `gemini-3.5-flash-lite` and pushed to `AM-iSMAIL/quad-ai-hackathon`
