# ThenFrame

[Backlog](docs/PRODUCT_BACKLOG.md) | [Daily Log](docs/daily-log.md) | [Sprint 1](docs/sprint-1/README.md) | [Sprint 2](docs/sprint-2/README.md) | [Sprint 3](docs/sprint-3/README.md) | [Sprint 4](docs/sprint-4/README.md)

Wedding photography portfolio, booking and gallery management PWA for a partner studio.

**Live site:** https://then-frame-app-forge.vercel.app

Browse the [documentation index](docs/README.md) for sprint plans, daily logs,
test reports, user reviews and progress tracking. Product requirements are in the
[product backlog](docs/PRODUCT_BACKLOG.md) and each sprint's user stories.
Task statuses are managed on the [GitHub Projects Kanban](https://github.com/users/phangsx25/projects/1).
Hourly burndown synchronization runs in GitHub Actions; see
[activation and credential setup](docs/BURNDOWN_SYNC.md).

## Stack

- Frontend: React, Vite, Tailwind CSS
- PWA: vite-plugin-pwa; shared ThenFrame wordmark icons for desktop, Android and Apple devices
- Backend, database, Auth and Storage: Supabase (home page photos load from the studio's Cloudflare R2)
- Hosting: Vercel
- Testing: Vitest and manual testing
- AI: Gemini API for the FAQ assistant, called from a Supabase Edge Function
- Runtime: Node.js 24 or newer (24 LTS recommended) and npm
- Repository, collaboration and Kanban: GitHub

## Local setup

```sh
git clone https://github.com/phangsx25/ThenFrame_AppForge.git
cd ThenFrame_AppForge
npm ci
```

Copy `.env.example` to `.env.local` and fill the Supabase URL and publishable key
provided privately by the project owner. On PowerShell:

```powershell
Copy-Item .env.example .env.local
npm run dev
```

Only the URL and publishable key belong in browser configuration. Never commit
passwords, secret/service-role keys or `.env.local`. Restart Vite after env changes.
Use the agreed existing Supabase project; do not recreate or clear its tables.

## Features on the live site

| Sprint | Stories |
| --- | --- |
| 1 | Studio admin login (US02), gallery upload and management (US03), public portfolio browsing (US04). Customer registration (US01) was retired: there are no customer accounts. |
| 2 | Booking enquiry form with WhatsApp (US05), enquiry, booking and payment tracking (US06), Malay wedding heritage guide (US07) and its admin editor (US08). |
| 3 | AI FAQ assistant in English and Malay (US09), customer reviews (US10), one-use feedback links and review moderation (US11), Most Loved collections (US12). |

**Sprint 4, in progress on the `sprint-4` branch and not yet live:** booking
confirmation and reminders (US13), English / BM toggle (US14), saved enquiry
drafts (US15), sharing albums with family (US16) and a monthly studio report (US17).
See [Sprint 4](docs/sprint-4/README.md).

## Portfolio classification

Collections use event types: Akad / Nikah, Reception, Akad & Reception, Engagement, Pre/Post Wedding, Others. Admin and visitor screens use the same Event type terminology. The existing database `style` column stores this value for compatibility; no columns or existing collection values are removed. Legacy custom values remain editable until the owner reclassifies them. Portfolio uploads remain photographs only, with the existing 8 MB limit.

## Admin login

Only studio admins log in, with a username and password. The `username-login`
Supabase Edge Function resolves the username and verifies the password through
Auth, and limits attempts to 10 per username per 15 minutes. Its platform JWT
check is disabled because it runs before login; the password check happens inside
the function. Keep elevated keys in Edge Function environment variables only.

## Development checks

```sh
npm run lint
npm test
npm run build
npm audit --omit=dev
```

Vitest uses mocked Supabase responses and does not prove live permissions. Manual
browser checks cover device layout, real Auth flows, navigation and PWA behavior.
GitHub Actions runs install, lint, Vitest, build and the production dependency audit.
Backend inspection and optional live fixtures are described in [SECURITY.md](docs/SECURITY.md).
Current status and development history are in [VERIFICATION.md](docs/VERIFICATION.md).

## Hosting and collaboration

Vercel builds with `npm run build` and serves `dist`. Production URL:
https://then-frame-app-forge.vercel.app. Confirm the actual deployment status in
Vercel; a source push alone does not establish deployment success.

Set the two browser env variables in each intended Vercel environment. Supabase
must allow the trusted site's `/?auth=confirmed` and `/?auth=password` callbacks.
The app uses hash routes. PWA icons and static shell precaching remain; Supabase
responses and private images are not configured for runtime caching. Auth and
gallery operations require internet. Install/offline/update behavior needs manual
checks on HTTPS.

Use focused branches and PRs, keep main stable, and have another member review.
Git branches do not isolate the shared database;
coordinate schema changes and keep migrations version controlled.
