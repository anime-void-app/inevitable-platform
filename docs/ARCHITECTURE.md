# INEVITABLE — Architecture 0.5.0

## 1. Release scope

Release 0.5.0 turns the Command Center from a tab-only mock-up into a usable browser-local research workspace. It does not claim to be a deployed international institution, a secure evidence platform, or a live intelligence service.

## 2. Runtime

- Hosting: GitHub Pages, static content from `site/`.
- Frontend: semantic HTML, CSS, and vanilla JavaScript.
- No build pipeline or server runtime is required.
- Storage: IndexedDB database `inevitable-workspace`, object store `workspace`, key `current`.
- Fallback: localStorage key `inevitable.workspace.v1` when IndexedDB is unavailable.

## 3. Frontend modules

| Module | Responsibility |
|---|---|
| `site/index.html` | Public landing page and platform description |
| `site/command-center.html` | Workspace shell, navigation, forms, and views |
| `site/assets/store.js` | Versioned local data store, CRUD, backup import/export, local change log |
| `site/assets/command-center.js` | UI orchestration, validation, search, rendering, graph generation |
| `site/assets/command-center.css` | Responsive visual system |
| `site/assets/app.js` | Public landing-page behavior |

The store is intentionally separated from view logic. A future server adapter should preserve the store contract while moving persistence and authorization to a trusted backend.

## 4. Data model

Schema version: `1`.

- `cases[]`: title, research question, status, timestamps, ID.
- `sources[]`: title, public HTTPS URL, notes, optional case link, manual review status, timestamps, ID.
- `tasks[]`: title, description, optional case link, due date, status, timestamps, ID.
- `monitors[]`: topic, note, manual review cadence, status, timestamps, ID. No scheduled collection is performed.
- `audit[]`: local create/update/delete/import/reset events, capped at 300 entries.

The knowledge graph is a view derived from cases, sources, and tasks. A source or task is connected to a case only when the user explicitly assigns that relationship.

## 5. Data lifecycle

1. The Command Center initializes the local store.
2. Records are created or changed through validated forms.
3. The store persists the complete workspace and emits a change event.
4. Views, counters, and the graph re-render from the current state.
5. The user can export a JSON backup or import a compatible backup.
6. Import replaces the current local workspace after an explicit confirmation.

## 6. Security boundaries

This release does not provide authentication, authorization, encryption at rest, server-side audit, protected whistleblower channels, chain of custody, or multi-user access control.

Browser-local persistence is not an appropriate repository for sensitive case material. The interface must continue to warn users not to enter confidential information, credentials, protected-source identities, or sensitive personal data.

A production backend must be designed separately with, at minimum:

- identity provider, MFA, session lifecycle, and role/attribute-based authorization;
- tenant and case-level access boundaries;
- encrypted transport and storage with managed keys;
- immutable server-side audit and evidence provenance;
- backups, tested restoration, retention, and deletion policies;
- rate limiting, monitoring, incident response, and vulnerability management;
- human approval for publication, disclosure, contact with third parties, and other consequential actions.

## 7. Deployment

GitHub Actions validates JavaScript syntax and local asset references, then publishes only `site/` to GitHub Pages. The Pages site is a public static frontend. No secrets or credentials belong in this repository or frontend code.

## 8. Next architectural boundary

The next major release should introduce a backend API and identity layer before any confidential, multi-user, or cross-device workflow is enabled. The browser-local store should remain clearly labelled as a prototype mode until that boundary exists.

[executed on device: SMK_DOMTIGO (26f0a9db-473e-4880-a51e-7e644784bc07)]