# about-buy.com Codebase

Full-stack codebase for **about-buy.com**, fetched from Cloudflare Workers (`fc7e2b8f4a53f0e3008cf7274696fa01`) and live public routes.

## Structure

- `workers/about-buy-web/worker.js` — Main Cloudflare Worker (v232, custom domains `about-buy.com` & `www.about-buy.com`):
  - Serves the inline frontend HTML (`const HTML`) and legal pages (`/agb`, `/datenschutz`, `/erstattung`, `/widerruf`)
  - Backend API routes (`/api/ai/*`, `/api/media/*`, `/api/avatar/*`, `/api/profile/photo`, `/api/checkout/*`, `/api/delivery/uber/*`, `/api/listing/pickup`, `/api/notify/*`, `/api/ort/normalize`, `/api/reviews`, `/api/search/semantic`)
  - Scheduled cron handler (`0 */6 * * *`)
  - Bindings: Workers AI (`AI`), Email (`EMAIL`), KV Namespace (`MEDIA` -> `about-buy-media`), and secret bindings for Gemini, Stripe, Uber Direct, and notifications (see `workers/about-buy-web/settings.json`)
- `workers/about-buy-static/index.js` — Static routes Cloudflare Worker (v3) serving `robots.txt`, `sitemap.xml`, and root favicons/icons (see `workers/about-buy-static/settings.json`)
- `index.html`, `agb/`, `datenschutz/`, `erstattung/`, `widerruf/`, `brand/`, `robots.txt`, `sitemap.xml` — Readable extracted frontend snapshot served by the Workers
- `scripts/stitch-upload.sh` — Repeatable script to upload the codebase to Stitch Loop (`stitch upload code .`)

## Stitch Loop Upload

```bash
./scripts/stitch-upload.sh            # Upload current codebase
./scripts/stitch-upload.sh --dry-run  # Preview archive size & files
./scripts/stitch-upload.sh --fetch    # Refresh live public pages and upload
```
