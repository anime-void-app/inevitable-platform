# INEVITABLE

**Global Research & Public Interest Platform**

INEVITABLE is a public-interest research platform foundation built around evidence-led work, human rights, institutional accountability, transparent methodology, and independent review.

## Current release: 0.5.0

The public website and Command Center are published through GitHub Pages.

- Public website: `site/index.html`
- Command Center: `site/command-center.html`
- Design system: Space Grotesk, Inter, IBM Plex Mono; Obsidian Crimson palette
- Frontend: plain HTML, CSS, and JavaScript; no build step required

## Working Command Center features

The Command Center now provides a persistent, browser-local workspace:

- Research cases: create, edit, filter by status, and delete.
- Tasks and deadlines: create tasks, link them to cases, set due dates, and update status.
- Source register: save public HTTPS references, link them to cases, and record a manual review status.
- Global Watch: maintain a list of manual review rules. This is not a live monitoring service.
- Knowledge graph: build a visual relationship map from locally stored cases, sources, and tasks.
- Workspace search: search across locally stored cases, sources, tasks, and watch rules.
- Local activity history: record changes made through the interface.
- Backup and portability: export and import the workspace as JSON.
- Storage: IndexedDB with a localStorage fallback.

## Data and privacy boundary

The current release is a **single-browser frontend workspace**, not a hosted investigative system.

- Records persist in the current browser profile on the current device.
- Data is not synchronized to another device or another user's account.
- Browser-local data is not encrypted by this application and must not be treated as secure evidence storage.
- Do not enter passwords, confidential information, sensitive personal data, protected-source identities, or investigative evidence.
- Import replaces the current local workspace. Export a backup before importing or clearing data.
- The activity history is a local application log, not a tamper-proof audit trail.

## Not yet implemented

- Server API, database, user accounts, MFA, RBAC/ABAC, and session management.
- Encrypted evidence storage, key management, chain of custody, and immutable audit.
- Live external-source integrations, scheduled monitoring, and notifications.
- AI models, autonomous agents, and automated legal or factual conclusions.
- Multi-user collaboration, synchronization, and regional infrastructure.

These features require a separately deployed backend, security architecture, legal review, and explicit service credentials. GitHub Pages alone cannot provide them.

## Project structure

- `site/index.html` — public website.
- `site/command-center.html` — Command Center interface.
- `site/assets/store.js` — versioned browser-local storage layer.
- `site/assets/command-center.js` — workspace behavior, records, search, graph, backup, and audit display.
- `site/assets/command-center.css` — Command Center design system.
- `.github/workflows/deploy.yml` — validation and deployment of the `site/` directory.
- `docs/ARCHITECTURE.md` — current architecture and boundaries.
- `docs/ROADMAP.md` — implementation stages.

## Local preview

Open `site/index.html` for the public site or `site/command-center.html` for the workspace.

## Principles

- Truth
- Justice
- Humanity
- Accountability
- Human responsibility for consequential decisions

## License

All rights reserved unless a separate license is added.

[executed on device: SMK_DOMTIGO (26f0a9db-473e-4880-a51e-7e644784bc07)]