# NXX — Owner-approved product direction (2026-12-01)
From our darkest hours to our brightest days.

## Non-negotiables
Free core access forever; no ads, paywalls, data sales, fake users, invented impact or coerced reciprocity. Profanity and negative feelings alone are not moderation violations. Private expression is distinct from publication. No claims of perfect anonymity, zero storage, clinical accuracy or deletion guarantees without evidence.

## Product modules
- GUARDIAN: guest-first AI support, crisis resources available independently of AI, transparent provider processing, no diagnosis.
- RAW: adults with server-verified privacy-preserving age assurance may read approved adult confessions; preserve original words. No public instructions for self-harm, threats, personal identifiers or exploitation. Active crisis receives support and is held from publication/viral promotion.
- LIGHT: segregated teen feed. No adult raw responses in HTML, API, caches, previews, notifications or search. Only reviewed age-appropriate adaptations; no cross-age direct messages. Under-age thresholds and jurisdictional requirements require review; unknown age defaults to private support and no gated feed.
- PRISM: separate original and derivative records; explicit per-version consent, author approval, moderator approval, AI disclosure, version-bound review and withdrawal. Never imply an AI adaptation is a verbatim quote. Exclude unsuitable stories rather than merely changing profanity.
- ECHO: retrieve genuine opt-in survivor contributions by lived experience; disclose that experiences are not treatment recommendations; provenance, consent and withdrawal enforced. No fabricated testimonials.
- RIPPLE: optional confirmed acts of kindness, private impact receipts and privacy-preserving aggregates. No token rewards, pressure, leaderboards, sensitive links or inflated counts. Do not claim lives saved.
- SANCTUARY: local-first private writing; encrypted optional persistence; key independent of server-known IDs. Explicit AI processing consent. Deletion receipt scoped to actual systems and retention.
- ETERNITY: explicit-consent legacy storage; disable delivery promises until secure recipient and release mechanisms exist.
- UNFILTERED: separately consented, reviewed adult story cards; non-sensitive public previews only, age check for raw text; revocation invalidates caches and share URLs as far as controllable. No distress-based ranking.

## Engineering sequence (no production promotion before gates)
0. Confirm canonical codebase with existing builder and preserve existing users; secret history scan and rotation, dependency remediation, verified session ownership, external-agent least privilege.
1. Unify crisis handling and persistent resource fallback; remove nonconsensual geolocation and fabricated presence; independently evaluate multilingual safety. Resolve real auth, RLS, encryption and deletion on synthetic accounts; disable payment and reconcile existing billing.
2. Implement trusted age assertion issuer, expiry/revocation and audience-specific server routes. Deny on missing/unknown assertions, never trust a browser field. Prevent raw leakage via all routes, HTML, caching and search.
3. Add consent/versioned moderation state machine and PRISM author review; test report, appeal, withdrawal, and safe publication. Existing lib/nxx/publication-policy.mjs is an unwired policy kernel, not age verification or a moderation engine.
4. Implement ECHO retrieval over reviewed opted-in records; use attributed source IDs; no model-invented survivor quotes.
5. Add RIPPLE append-only confirmed events with privacy-preserving aggregation and dedupe; no legacy token incentives.
6. Integrate SANCTUARY, ETERNITY and GUARDIAN; cap provider spend and retain local crisis fallback. Validate domains/auth callbacks and rollback.
7. Limited moderated beta only after qualified safety/privacy review, abuse testing, accessibility, localization, legal review and staffed incident escalation. No public growth campaign before these gates pass.

## Required evidence
Record exact release SHA, CI/build/typecheck, unit and integration tests, two-user isolation, age bypass and replay tests, consent/version/revocation tests, crisis false-negative/false-positive evaluation, raw leakage tests, real synthetic end-to-end journeys, accessibility and incident drill. Publish actual limitations. Do not use real sensitive user records in tests. No migrations or production changes from this scaffold.
