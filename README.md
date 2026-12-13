# SchemeSaathi

**Tagline:** Government support, made easier.

SchemeSaathi is a citizen-first government scheme discovery, eligibility gap analysis, document checklist, and preparation platform built for Telangana and India.

> **Transparency Disclaimer:** SchemeSaathi is an independent citizen-assistance prototype and **not** an official government website. Final eligibility and application approvals are determined solely by the concerned government department. Always submit applications directly on official `.gov.in` / `.nic.in` portals.

## Key Features
1. **Authentication & Protected Workspace**: Real Firebase Authentication (Email/Password registration, login, Remember Me persistence, Password Reset, and Google Sign-In) protecting private user dashboards, saved schemes, and checklists.
2. **Home Dashboard & Life Situation Navigator**: Personalized dashboard with recently viewed schemes, saved schemes summary, document checklist progress, all 9 quick support categories, and multilingual natural-language situation parsing (English, Hindi, Telugu) with relevant follow-up questions.
3. **Multi-Category Scheme Discovery**: 14 official Telangana State and Central Government schemes spanning Education, Housing, Healthcare, Agriculture, Employment, Women and Child Welfare, Pension and Senior Citizens, Disability Assistance, and Financial Assistance.
4. **Adaptive Eligibility Gap Analyzer**: Asks only questions relevant to the chosen scheme and separates Matched Conditions, Unmet Conditions, Missing Information, and Rules Requiring Official Confirmation.
5. **Personalised Scheme Document Checklists**: Every scheme carries its own verified document checklist explaining why each document is required, with persistent collection checkboxes and `X/Y completed` progress.
6. **My Scheme Journey**: Six-stage user-managed tracker (`Exploring`, `Checking Eligibility`, `Collecting Documents`, `Ready to Apply`, `Application Submitted`, `Completed`), saved eligibility snapshots, next recommended action, and personal notes.
7. **AI Citizen Assistant**: Server-side Gemini API proxy (`/api/assistant`) retrieving relevant records from the unified scheme database across all 9 categories, supporting English, Hindi, and Telugu, with clickable scheme detail links and a grounded fallback if AI is offline.

## Setup & Environment Variables
1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (never expose API keys in frontend code).
2. Firebase configuration lives in `firebase-applet-config.json`. Ensure **Email/Password** and **Google** sign-in methods are enabled in Firebase Console → Authentication → Sign-in method.
3. Install dependencies and start the app:
```bash
npm install
npm run dev
```
4. Type-check and build for production:
```bash
npm run lint
npm run build
npm start
```
