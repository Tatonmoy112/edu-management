# Edu-Management System

A school management frontend covering academics, admissions, attendance, finance, staff, institutional operations, and connected teacher, student, and parent portals.

## Run locally

Requires Node.js 20.9 or later and npm.

```sh
cd edu_management
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.

## Project structure

- `edu_management/` — Next.js application, source, tests, and application documentation.
- `docs/edu_info.md` — functional feature brief.

The local `s1/` UI reference project is excluded from this repository.

## Validation and production build

Run from `edu_management/`:

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm start
```

The application runs entirely in the browser with local records and simulated external integrations. It does not require a backend or service credentials. Browser data persists locally; **Administration → Restore initial data** restores the initial workspace.

See the [application README](edu_management/README.md), [feature coverage](edu_management/docs/COVERAGE.md), and [client presentation walkthrough](edu_management/docs/CLIENT_DEMO.md) for details.
