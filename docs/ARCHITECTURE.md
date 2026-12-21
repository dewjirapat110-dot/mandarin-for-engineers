# Static client

src/main.tsx renders the hash-driven application shell and screen functions. src/labels.ts contains navigation locales. The core module provides the database, scheduler, import checks and aggregates. Data parsing and pronunciation overrides live in src/data.ts. Audio, recorder lifetime and consent-gated recognition are isolated in audio.tsx and recognition.tsx. The Tutor interface is an extension point only.

The app reads history once at startup, appends individual events and recomputes derived results in memory. Long histories would benefit from memoized aggregates and pagination. Avoid simultaneous edits in multiple tabs. Profile writes replace one record. Backups replace both tables in a transaction.

Build output includes a scope-relative manifest, icons and a content-versioned worker. offline.mjs enumerates production files and caches them at install. Only same-scope requests are handled. Do not host unrelated applications sharing the mfe- cache prefix on the same origin. No learning records are written to static assets.

