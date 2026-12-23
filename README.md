# NxX — Privacy-First AI Mental Wellness Sanctuary

**NxX** (by NEXXT GEN INNOVATIONS LLC) is a complete, production-ready mental wellness application designed for trauma, crisis, addiction support, and daily emotional regulation. Core principles: no tracking, ephemeral options, judgment-free, and end-to-end privacy for personal data.

> From darkest hours to brightest days.

**Live domain:** https://ryvynn.live  
**Legal entity:** NEXXT GEN INNOVATIONS LLC

## Features

### Core Systems
- **Crisis Detection & Guardian Protocol** — Always free. Multi-tier detection with refined pronoun handling.
- **AI Guardian** — Multi-model support (Groq, Gemini, Claude) with client-side model preference. Conversation-scoped.
- **Private Voice Journal** — One-button speech-to-text with TTS confirmation before encrypted save.
- **Eternity Vault** — Time-locked messages for future self or designated recipients (date, death, bloodline triggers).
- **Burn Journal** — Separate passcode that permanently deletes all content.
- **Improvement Log** — Authenticated, encrypted progress tracking.
- **Community Connect** — Ephemeral anonymous presence messages (45-min expiry).
- **Soul Tokens** — Optional economy for advanced features (crisis always free).

### Private Device-Only Vaults (Client-Side AES-256-GCM + PBKDF2)
All of the following store ciphertext **only** in the user's localStorage. The passphrase never leaves the device. No server transmission of plaintext.

- Safety Plan (Stanley-Brown style)
- Daily Check-in / Mood Anchor
- Notes Vault
- Recovery Vault (day counter, coping, urge log)
- Gratitude & Wins
- Triggers & Patterns
- Progress Insights (derived locally)
- Meditation & Mindfulness
- Emotion Regulation Toolkit (DBT-inspired)
- Values & Purpose
- Boundaries & Needs
- Self-Compassion
- Sleep & Rest
- Support Network
- Self-Care
- Goals & Intentions
- Habits & Routines
- Thought Records (CBT)
- Strengths Inventory
- Coping Skills
- Body Sensations & Interoception
- Relapse Prevention
- Forgiveness & Release
- Exposure Hierarchy
- Anger & Impulse Control
- Grief & Loss
- Identity & Self-Concept
- Self-Talk & Inner Dialogue
- Body Image & Self-Perception
- Relationships & Attachment
- Trauma Processing & Healing
- Narrative & Story Rewriting
- Hope & Resilience
- Unsent Letters
- Problem-Solving & Decision
- Evening Review
- Capacity & Energy
- Window of Tolerance
- Parts Work & Inner Family (IFS-inspired)
- ACT Vault
- Behavioral Experiments
- Core Beliefs & Schemas
- Schema Modes
- Behavioral Chain Analysis (DBT)
- Healthy Adult Strengthening
- Resourcing & Safe Place
- Weekly Review
- Morning Intention
- Worry Containment
- Radical Acceptance
- Opposite Action
- Interpersonal Effectiveness (DEAR MAN / GIVE / FAST)
- Distress Tolerance
- Wise Mind
- Check the Facts
- ABC Model
- Validation Practice
- Self-Soothing & Five Senses
- Loving-Kindness (Metta)
- Body Scan
- RAIN Practice
- Mindful Breathing
- Progressive Muscle Relaxation
- Visualization & Guided Imagery
- Crisis Aftercare
- Embodied Practices & Movement
- Therapy Session Notes
- Quick Anchors
- Urge Surfing
- Self-Monitoring
- Emotions & Feelings Granularity
- Cognitive Defusion
- Shame Resilience
- Inner Child Dialogue
- Inner Critic Dialogue
- Shadow Work
- Dreams & Symbols
- Past Self Dialogue
- Future Self Dialogue
- Intuition & Inner Wisdom
- Self-Trust & Inner Authority

### Additional
- Grounding Toolkit (ephemeral, no storage)
- Dashboard sanctuary hub with privacy assurance
- Full account data deletion (authenticated)
- Stripe checkout bound to verified session
- Multi-language support via i18n
- Persona, age tier, and geolocation contexts
- Strong security headers (CSP, no-referrer, etc.)

## Tech Stack
- **Frontend/Backend:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS
- **Database/Auth:** Supabase (Postgres + Auth)
- **Payments:** Stripe
- **Email:** Resend
- **AI:** Groq, Google Gemini, Anthropic Claude (with fallbacks)
- **Encryption:** Web Crypto API (AES-GCM + PBKDF2) — client-side only for private vaults

## Security & Privacy Architecture
- Client-supplied `userId` is ignored; all authenticated endpoints require a verified Supabase JWT.
- Private vaults never send plaintext or keys to the server.
- Crisis features are always free and public.
- No tracking cookies or analytics by design.
- Content Security Policy, strict referrer policy, and cache-control headers enforced.
- Full account purge endpoint for data deletion compliance.

## Local Development

1. Clone the repository.
2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Fill in the required values (see `.env.example` for the full list).
4. Install dependencies:
   ```bash
   npm install
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000).

### Database Setup
Apply the SQL migrations in order (from the repository root):
- `supabase_schema.sql`
- `supabase_migration_v2.sql`
- `supabase_connect_messages.sql`
- Any additional table creation scripts for improvement logs, etc.

Create the required tables in your Supabase project and enable Row Level Security as appropriate. Authenticated routes bind to the session user.

## Production Deployment

### Recommended: Vercel + Supabase + Stripe

1. **Supabase**
   - Create a project.
   - Run all SQL schema/migration files.
   - Note the Project URL and anon/service role keys.
   - Configure Auth providers as needed (email, etc.).

2. **Stripe**
   - Create products and prices for Solo, Family, Therapist, Enterprise, and Lifetime plans.
   - Set up a webhook endpoint pointing to `/api/webhooks/stripe` (or the configured path).
   - Add the webhook signing secret.

3. **Vercel**
   - Import the GitHub repository.
   - Add all environment variables from `.env.example`.
   - Set `NEXT_PUBLIC_BASE_URL` to your production domain.
   - Deploy.

4. **Domain & Email**
   - Point your domain (ryvynn.live) to Vercel.
   - Configure Resend for transactional emails (sign-up, notifications).

5. **Post-Deploy**
   - Test authentication flows.
   - Verify crisis detection and Guardian responses.
   - Confirm private vault encryption/decryption with a passphrase.
   - Test Stripe checkout and webhooks.
   - Validate account deletion purges all user data.

## Scripts
```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
```

## Branch & Feature History
This codebase represents the complete stacked feature set developed through December 2026, including full security binding (auth, encryption key derivation, crisis detector fixes), NxX rebrand, and the extensive private vault collection. The current branch contains the latest Self-Trust & Inner Authority Vault.

## Support & Contact
For production support, legal, or partnership inquiries, use the in-app contact and support pages.

---

**NxX** — You're not alone right now.  
Privacy by design. Support without surveillance.
