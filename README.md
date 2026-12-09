# CareerPilot – Web Client

CareerPilot is an AI-assisted recruitment and career platform that brings companies and job seekers together. Job seekers analyse their resume, see how well they fit a position and prepare for interviews. Companies publish jobs, score applicants against the requirements and get candidates suggested from their talent pool. The AI never makes the decision. It presents every assessment with its reasoning, so a person can decide.

Live: **https://careerpilot.com.tr**

This repository contains the **React web client**. The API and the local AI service live in a separate repository: [career-pilot](https://github.com/emirlls/career-pilot).

![Overview](docs/screenshots/overview.png)

## Screens

| Landing page | User guide |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![User guide](docs/screenshots/user-guide.png) |
| **Match report** | **Interview practice** |
| ![Match report](docs/screenshots/match-report.png) | ![Interview practice](docs/screenshots/interview-practice.png) |

![Company pipeline with AI scores](docs/screenshots/company-pipeline.png)

## What the client covers

- **Job seekers:** profile, resume upload and reviewed AI analysis, saved and published jobs, fit reports, the application board, the career assistant, interview practice and notes.
- **Companies:** jobs, the candidate pool, posting pipelines with AI scores, suggested candidates, evidence-based search and team members with roles.
- **Platform admin:** companies, users, jobs and candidates across tenants.
- **Account:** sign-up with e-mail confirmation, password reset, consents and personal data deletion.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (React 19 SPA)"]
        PAGES["Pages and components<br/>src/features/*"]
        QUERY["TanStack Query<br/>cache · mutations · invalidation"]
        HTTP["axios client<br/>token and refresh interceptors"]
        AUTH["Session<br/>OpenIddict tokens · cross-tab refresh lock"]
        LIVE["Live connection<br/>SSE parser · reconnect"]
    end
    API["CareerPilot API<br/>api.careerpilot.com.tr"]
    PAGES --> QUERY --> HTTP -->|REST| API
    HTTP --> AUTH -->|/connect/token| API
    API -->|Server-Sent Events| LIVE -->|invalidate queries| QUERY
```

- **Feature-based folders:** each feature (`applications`, `jobs`, `resumes`, `talent` …) keeps its `api.ts`, `queries.ts`, `types.ts`, `model/` (pure logic with tests), `components/` and `pages/` together.
- **Server state only in TanStack Query:** every mutation invalidates the queries it affects and shows a localized success message through its `meta`.
- **Authentication:** OpenIddict password and refresh-token grants. Rotated refresh tokens are redeemed once, even with several tabs open, thanks to a Web Locks lock.
- **Live updates:** an SSE stream reports finished AI work, such as a resume analysis or a fit score. The client invalidates only the affected queries, so the screen updates without a reload.
- **Permissions:** routes and actions are guarded by the user's ABP permissions (`<Can permission=…>`, route guards), and the API enforces the same permissions.
- **Forms:** React Hook Form with Zod schemas. API validation and business errors are mapped to localized messages.

```
src/
  app/        router and guards, layouts, providers (QueryClient), live-update wiring
  features/   one folder per feature: api, queries, types, model, components, pages
  shared/     HTTP client, auth session, live connection, domain enums and permissions,
              i18n (TR/EN), hooks, utilities and the UI kit (Button, Dialog, Menu, ScoreDial …)
```

## Tech stack

| Area | Technologies |
|---|---|
| Core | React 19, TypeScript, Vite |
| Data and routing | TanStack Query, axios, React Router |
| Forms | React Hook Form, Zod |
| UI | Tailwind CSS 4 (light and dark themes), Radix UI primitives, lucide-react |
| Localization | i18next (Turkish and English) |
| Quality | Vitest, ESLint, Prettier |

## Getting started

Requirements: Node.js 22.22 or later and a running CareerPilot API (default `http://localhost:5080`).

```powershell
copy .env.example .env.local
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm run dev` | development server |
| `npm run build` | type check and production build into `dist/` |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Vitest tests |

Settings (`.env.local`): `VITE_API_BASE_URL`, `VITE_OAUTH_CLIENT_ID`, `VITE_OAUTH_SCOPE`.

## Deployment

The client is built as static files and served by nginx behind Cloudflare. It is published with `deploy/deploy.sh web` from the [career-pilot](https://github.com/emirlls/career-pilot) repository.
