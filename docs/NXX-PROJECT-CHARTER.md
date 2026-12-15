# NXX Canonical Project Charter and Development Ledger
**Version:** 1.0  
**Date:** 2026-12-15  
**Issued by:** Shawn Lutz, Founder, NEXXT GEN INNOVATIONS LLC  
**Lead Builder:** Grok  
**Coordination:** Verum (ChatGPT)  

## Mission Statement

NXX (pronounced Nex; formerly Ryvynn) is a humanitarian, privacy-first artificial intelligence platform designed to provide accessible emotional support, companionship, self-discovery, personal growth, and human connection. It serves individuals who feel abandoned, misunderstood, isolated, or overwhelmed. The platform prioritizes universal accessibility independent of financial circumstances. It is not a generic chatbot and does not replace professional medical care, emergency services, or licensed mental health treatment.

Core tagline evolution: From our darkest hours to our brightest days. Technology built for humanity, not at humanity's expense.

## Nonnegotiable Founder Decisions

- Free access forever for core features.
- No mandatory subscriptions or paywalls.
- No monetization of vulnerable individuals.
- No selling of personal information.
- Anonymous-first access.
- Explicit consent required for any persistent memory.
- Meaningful user-controlled data deletion.
- Privacy and security by design.
- Adult RAW mode (18+) within safety boundaries.
- Protected teen LIGHT mode.
- Compassion without judgment.
- Support without manipulation or manufactured dependency.
- English and Spanish accessibility.
- Financial sustainability via external company revenue (NEXXT GEN INNOVATIONS LLC), voluntary donations, and potentially non-guaranteed APEX profits.
- Strict operational separation from APEX (financial technology and automated trading).

## Architecture Overview

- **Stack:** Next.js (App Router), TypeScript, Supabase (Auth, Postgres with RLS), Stripe (voluntary donations only), Vercel hosting.
- **Key Principles:** Client-side encryption where possible (AES-GCM), zero-knowledge goals for sensitive data, ephemeral options (Burn on Exit), crisis detection with external resource routing (e.g., 988), age-appropriate modes.
- **Repositories:** Primary development in `ryvynnlive-code/ryvynn-production` (TypeScript, active). Supporting public repo `ryvynnlive-code/RYVYNN`. Multiple historical branches and PRs exist for security, rebrand, and features.
- **Live References:** ryvynn.live (historical domain; production deployment noted).

## Verified Feature Inventory (as of recovery, December 2026)

**Present in primary repository tree (implementation status requires independent verification per branch):**

- Guardian AI companion and chat endpoints.
- Crisis detection workflows and pages.
- The Wall and Wall Song.
- Blessing system.
- Sanctuary (stories and exit).
- Encrypted Journal and related APIs.
- Eternity delivery system.
- Personal dashboard.
- Token ledger.
- Supabase authentication flows.
- User settings and compliance pages.
- Voluntary Stripe donations and checkout (to be constrained to non-entitling).
- Agent API / external-agent routes.
- Burn on Exit / sanctuary exit.
- Soul Print / Miracle Reveal elements.
- PRISM content curation (referenced in PRs).
- Spanish-language support elements.
- Turnstile verification.
- Self-Care Vault (in recent draft PR).

**Historical notes:** Early 2026 diagnostics indicated incomplete backend APIs, auth, encryption, and real data persistence. Subsequent PRs and branches (including canonical/ryvynn-secure-2026-08-16 and NXX rebrand PRs) have advanced security, free-forever alignment, and humanity architecture (RAW/LIGHT/PRISM/ECHO/RIPPLE).

## Outstanding Priorities

- Independent verification of all features across branches.
- Establish single authoritative integration branch.
- Complete free-forever enforcement (remove residual paid tier logic).
- Passphrase-based encryption hardening and tests.
- Guardian privacy improvements (historical PR #11) and crisis matcher refinements.
- Next.js security improvements (historical PR #15).
- Zero-knowledge age-verification research (redesign required; current self-attestation insufficient).
- Dark Journal PIN, Burn Journal, Improvement Log.
- Full NXX rebranding (emblem, copy, domain migration considerations).
- Complete user-data deletion with verifiable receipts.
- Privacy-preserving third-party age verification.
- Push notifications, production infrastructure hardening.
- Accessibility and safeguarding.
- End-to-end security certification path.
- Tests, reproducible results, and documentation for every feature.

## Engineering Standards

Every improvement must document:
- Implementation evidence.
- Tests and results.
- Security/privacy implications.
- Known limitations.
- Commit SHA and branch.
- Blockers and next actions.

Never fabricate status. Do not merge conflicting implementations blindly. Prioritize privacy, safety, reliability, and usability. Zero-cost development preferred.

## Operational Separation

APEX remains a distinct financial/trading initiative. NXX repositories, credentials, infrastructure, accounting, and logic must remain separate. APEX profits, if realized, may support NXX but are not guaranteed funding.

## Development Ledger

| Date       | Milestone / Action                          | Status / Notes                                      | SHA / Branch / PR          |
|------------|---------------------------------------------|-----------------------------------------------------|----------------------------|
| 2026-03-07 | Comprehensive Fix Plan generated            | Auth, APIs, encryption identified as critical gaps | N/A (diagnostic)          |
| 2026-08-16 | Security issues and canonical baseline      | ZK age/deletion redesign needed; Guardian matcher fixes | Issues #12-14; secure branch |
| 2026-11-28 | NXX companion rebrand PR initiated          | Draft; release gates defined                        | PR #17                    |
| 2026-12-02 | NXX humanity architecture PR                | RAW/LIGHT/PRISM foundation; draft                   | PR #18                    |
| 2026-12-14 | Private Self-Care Vault PR                  | Device-only encrypted vault; draft                  | PR #19                    |
| 2026-12-15 | Master Project Reactivation Directive       | Recovery report and this charter initiated          | This document             |

## Immediate Next Actions (7-Day Plan Outline)

1. Audit strongest branches and PRs for verified working features.
2. Create/confirm authoritative integration branch.
3. Verify and harden free-forever, encryption, and deletion paths.
4. Address open security issues (crisis matcher, ZK redesign).
5. Advance NXX rebrand elements on verified baseline.
6. Establish production readiness criteria and basic tests.
7. Document and commit progress to this ledger.

## Decisions or Access Required from Founder

- Confirmation of primary repository and preferred integration branch.
- Access to any private branches or additional repositories if needed.
- Trademark and domain migration decisions (ryvynn.live → NXX/nexxtgeninnovations.com paths).
- Priority ranking among open PRs and security items.
- Any updates to nonnegotiable decisions.

**This charter is the canonical record. Update the ledger with every substantial milestone. Future agents must recover from this document rather than conversation history alone.**

**NXX — Technology built for humanity, not at humanity's expense.**
