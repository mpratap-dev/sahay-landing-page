# ZAHAYY landing page

A responsive static landing page using the supplied ZAHAYY logo and real screenshots from the current app.

## Run locally

```sh
npm install
npm run dev
```

## Deploy

Push to `main` (GitHub Actions → GitHub Pages) or run `npm run deploy`.

`/feed/:id` is the share-link fallback: if Zahayy is not installed, it sends people to the Play Store listing (`com.shaw.sahayy`). Android App Links verification reads `/.well-known/assetlinks.json`. After changing that file, confirm it is public JSON at `https://zahayy.com/.well-known/assetlinks.json` with no redirect.

`/delete-account` is the Play Console account-deletion URL (`https://zahayy.com/delete-account`). Copy `.env.example` to `.env.development` for local `npm run dev`. GitHub Pages builds inject `NEXT_PUBLIC_API_URL` (or legacy `VITE_API_URL`) from an Actions **variable** (not a secret). The deploy workflow defaults to `https://api.zahayy.com` if unset. The API must allow `https://zahayy.com` in `CORS_ORIGINS`.

The Vite plugin copies `index.html` into `privacy-policy/` and `delete-account/` so GitHub Pages returns HTTP 200 for those Play Console URLs. Add new static routes to `GITHUB_PAGES_STATIC_ROUTES` in `vite.config.js`.

If Play App Signing is enabled, add the Play Console **App signing key** SHA-256 to `public/.well-known/assetlinks.json` as colon-separated uppercase hex (`AA:BB:...`) in addition to the EAS upload fingerprint.
