# url.space - website

Frontend part of url.space.

## Local development

Prerequisites:

- Node.js

1. `cp .env.example .env` and fill in the values
2. `npm install`
3. `npm run dev`

## Commands

- `npm run dev` — start the dev server
- `npm run check` — run all checks, including CSS lint
- `npm test` — run tests
- `npm run cf-typegen` — regenerate Cloudflare types after editing `wrangler.json`
- `npm run deploy` — build and deploy to Cloudflare Workers

## License

Fair source under [FSL-1.1-ALv2](LICENSE.md). Each release becomes Apache-2.0 after two years.
