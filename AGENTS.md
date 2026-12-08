# Architecture

- Runtime data uses bundled JSON collections with IndexedDB persistence through `src/lib/localDb.ts`; the app must not require a SQL backend because it runs offline.
- Standalone delivery uses `vite-plugin-singlefile` and hash-based navigation so the generated HTML works when opened directly from disk.
