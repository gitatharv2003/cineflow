# CineFlow

CineFlow is a movie discovery app for Indian and international cinema. React and Vite serve the UI. The player embeds YouTube trailers. CineFlow does not upload or host feature films.

## Public demo on Vercel

The [public site](https://cineflow-green-psi.vercel.app/) uses the 42 bundled titles. Vercel runs `npm run build:demo` and serves `dist`. Rewrites in `vercel.json` let visitors refresh public movie, collection and library URLs. The demo needs no API, database or credentials. External artwork and YouTube trailers still require a network connection.

Watchlist and History are saved in this browser's local storage on the current site. Clearing site data removes them. If storage is blocked, changes last for the current tab session. Login and admin tools are available in the local full app.

To preview the public build locally, run `npm ci`, `npm run build:demo` and `npm run preview`. Run `npm run test:demo` to check the demo without MongoDB.

## Local setup

Use Node.js 24, npm and a running MongoDB instance on `127.0.0.1:27017`. For verification and reset emails, install Mailpit on your PATH or place its Windows executable in `.local/mailpit/mailpit.exe`.

```sh
npm ci
npm run dev:full
```

Open [CineFlow](http://localhost:5173/) using the localhost hostname. The UI proxies `/api` to port 5000. The default database is `cineflow`. The first local start seeds an empty catalog with 42 sample titles, including Ramayana Part 1 and five Avengers films.

- [Admin console](http://localhost:5173/admin) uses the same sign-in form as the rest of the site. On a local development database without an active admin, the API creates one and saves the generated credentials in `.local/admin.txt`. Keep this file private.
- [Mailpit](http://127.0.0.1:8025/) receives development mail sent to SMTP port 1025. For a different SMTP server, set the SMTP variables and run the client and API separately.
- [API reference](http://localhost:5173/api/docs/) and [health check](http://localhost:5173/api/health) are available through Vite. The API uses the `/api/v1` prefix, HTTP-only session cookies and the `X-CineFlow: 1` header for writes.

## Configuration

Defaults work without an environment file. To customize settings, copy `.env.example` to `.env` without overwriting an existing file. Restart the API after editing it. Keep private keys on the server.

- Set `GOOGLE_CLIENT_ID` to a web client ID configured for the app origin to enable Google sign-in. Email and password sign-in work independently.
- Set `LOCAL_ADMIN=false` to skip automatic administrator creation. Set `DEMO_CATALOG=false` to skip automatic sample seeding. Neither option deletes existing records.
- Live catalog access requires both `TMDB_COMMERCIAL_APPROVED=true` and a valid `TMDB_READ_TOKEN`. Enable it only after obtaining the appropriate access. Live mode adds TMDB search, official trailer metadata, and India watch options where available. The single local API process checks for a due sync at startup and every minute, with 12 hours between runs. Admins can trigger a sync and review its log in API Sync.
- Local sample ratings are illustrative. The sample catalog has no live OTT listings. Artwork and trailer availability depend on the source. See [Credits](http://localhost:5173/credits) for attribution.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite alone. When the API is down the UI can preview the sample catalog. |
| `npm run dev:server` | Run the API and its sync scheduler. |
| `npm run migrate` | Update legacy records and move saved movies to watchlists. The API also runs this at startup. |
| `npm run seed` | Add missing demo titles and refresh automatic sample collections with live access off. Manually managed rows are preserved. |
| `npm test` | Run demo tests and integration tests against a separate temporary local MongoDB database. Email, Google and TMDB calls use test doubles. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Build the full API-backed frontend in `dist`. |

## UI

Shared glass effects, shadows, color tokens and accessibility preferences live in `src/index.css`. Page styles are in `src/App.css`, responsive rules in `src/responsive.css` and the dashboard theme in `src/components/admin.css`. Browsers without backdrop blur and users who request reduced transparency get opaque controls.
