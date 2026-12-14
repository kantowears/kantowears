# Third-Party SDK & Dependency Audit — KANTO LUXURY WEARS

Audit Date: 2026-12-14

## Production Dependencies (`package.json`)
| Package | Purpose | Execution Context | Data / Privacy Posture |
| :--- | :--- | :--- | :--- |
| `next` (`16.5.1`), `react`, `react-dom` | Framework & UI rendering | Server + Client | Core app runtime. `next/font/google` self-hosts fonts at build time (no runtime Google CDN tracking). |
| `@prisma/client` (`^6.19.3`) | PostgreSQL ORM | Server-only | Stores products, categories, banners, store config, and checkout orders. |
| `@supabase/supabase-js` (`^2.120.0`) | Media storage upload (`src/lib/supabase.ts`) | Server-only (`getSupabaseAdmin` / `getSupabaseAnon` with `persistSession: false`) | Used for admin media uploads; no client-side session tracking or analytics. |
| `bcryptjs` (`^3.0.3`), `jose` (`^6.3.1`) | Admin password hashing & JWT sessions | Server-only (`src/lib/auth.ts`) | Issues HTTP-only `kanto_admin_session` cookie on `/admin` only. |
| `lucide-react` (`^1.91.0`) | Static SVG icons | Client/Server | No network calls or telemetry. |
| Resend REST API (`src/lib/email.ts`) | Transactional order confirmation emails | Server-only | Sends order confirmation to `customerEmail` only when `RESEND_API_KEY` is configured. |

## Client-Side Storage & Tracking Check
- **Analytics / Ad Pixels / Session Replay:** None installed.
- **Browser Storage Used:**
  - `kanto_wears_bag_v1` (`localStorage`) — Strictly necessary shopping bag persistence.
  - `kanto_cookie_consent_v1` (`localStorage`) — Strictly necessary consent record.
  - `kanto_pwa_install_dismissed` (`localStorage`) — Optional UI preference.
  - `kanto_admin_session` (`HTTP-only Cookie`) — Admin authentication only.
