# Ivan & Nadine · 2026 Wrapped

Run `npm install` and `npm run dev` to open the story locally. Use `npm run dev -- --host` to try it from a phone on the same Wi-Fi network.

Add your photos using the [photo naming guide](public/photos/README.md). Change the opening and closing notes in [the story definition](src/story.ts). The **Text Ivan** recipient is configured there. To override it, copy `.env.example` to `.env.local`, enter the new number in international format, and restart the dev server. Vite includes the recipient number in the deployed site.

Run `npm run build` for the static site in `dist/`, or `npm run build -- --base=/wrapped/` to serve it from `/wrapped/`. Rebuild and redeploy after adding photos to a hosted copy.

## Netlify

Import the GitHub repository and choose `main` as the production branch. Netlify reads the build command, publish folder, and Node version from [`netlify.toml`](netlify.toml). Commit photos under `public/photos/` and push to `main` to publish them with the next deploy.
