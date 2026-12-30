# [danoaky.dev](https://www.danoaky.dev)

Portfolio website and resume creation.

## Developing

1. Install bun
2. Install dependencies

```bash
bun i
```

3. Run the development server

```bash
bun dev
```

## Building

To create a production version of your app:

```bash
bun build
```

You can preview the production build with `bun preview`.

## Deploying

Merging to main will trigger a deployment to Cloudflare Workers which pushes the latest changes in main to [danoaky.dev](https://danoaky.dev).

## Web Analytics

Cloudflare Web Analytics beacon is added in `src/routes/+layout.svelte` for production builds only, when `PUBLIC_CF_BEACON_TOKEN` is set. Unset means no script.

The site is prerendered, so the token is read at **build time** (`$env/static/public`). Set it where the build runs:

- Cloudflare dashboard: Workers & Pages > `danoaky-dot-dev` > Settings > Build > **Build variables and secrets** > add `PUBLIC_CF_BEACON_TOKEN` (not the runtime "Variables & Secrets"). Then trigger a new build (push to main or retry build).
- Encrypted env: `.env.dev` is committed, encrypted with [dotenvx](https://dotenvx.com). Private key lives in `pass` (`api_keys/personal/danoaky_dev/dotenvx_private_key_dev`).
  - `bun env:keys pull` writes `.env.keys` from pass (needed once per checkout)
  - `bun env:load dev` decrypts `.env.dev` into `.env`
  - `bun env:edit dev` decrypts, opens `$EDITOR`, re-encrypts
  - `bun env:keys push` stores a new private key in pass after first-time `dotenvx encrypt`
  - The Cloudflare build reads its own build variable, not `.env.dev`.
- Local prod build: `PUBLIC_CF_BEACON_TOKEN=<token> bun run build` (see `.env.example`).

Token: Cloudflare dashboard > Analytics & Logs > Web Analytics > Manage site > the `token` in the `data-cf-beacon` snippet.

### Tracked events

Cloudflare Web Analytics ignores query strings and has no custom event API, so tracked values are sent as page paths through the beacon's History API hook:

- **Resume source**: resume exports link to danoaky.dev with `?source=resume-pdf` (PDF) or `?source=resume-docx` (DOCX). On landing, the site reports `/from/resume-pdf` or `/from/resume-docx` (with any page path appended, e.g. `/from/resume-pdf/projects`) and strips the param so the clean URL shows.
- **Resume downloads**: clicks on `resume*.pdf` / `resume*.docx` report `/downloads/<file name without extension>` (e.g. `/downloads/resume-pdf`).
- **Outbound clicks**: clicks on external links report `/outbound/<host>` (e.g. `/outbound/github.com`, `/outbound/linkedin.com`); `mailto:` links report `/outbound/email`.

These are virtual paths only: the browser URL is restored straight away.

No CSP is configured in this repo (no `_headers`, no `kit.csp`). If one is added, allow `script-src https://static.cloudflareinsights.com/beacon.min.js` and `connect-src https://cloudflareinsights.com`.

## Generating Resume

Two versions are produced, following career coach feedback:

- **ai** (default) leads with production AI work. Written to `static/resume.{pdf,docx}`.
- **app** leads with web and mobile app work. Written to `static/resume-app.{pdf,docx}`.

- **PDF** — Playwright captures the `/resume` route (dev-only; not available in production). Requires the dev server. Pick a version with `/resume?variant=ai` or `/resume?variant=app`.
- **Word** — Built from the same TypeScript content via the `docx` package. No dev server needed.
- Copy lives in `src/lib/assets/resume-content.ts`. Search for `TODO(daniel)` to find facts still missing.

```bash
# PDF + Word for both versions. Start `bun dev` first for the PDF.
bun create-resume

# One version only
bun create-resume -v app

# Word only (no Playwright / no dev server)
bun create-resume -f docx

# PDF only, watch for changes
bun create-resume -f pdf -w
```

Omit `-w` for a one-shot run. Dated copies are also written to `$TMPDIR` as `DJB_Resume_YYYY-MM-DD.{pdf,docx}`.

## Inspiration

Inspired by the style of [Brittany Chiang's portfolio website](https://brittanychiang.com).
