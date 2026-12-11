# Ivan & Nadine · 2026 Wrapped

Run `npm install` and `npm run dev` to open the story locally. Use `npm run dev -- --host` to try it from a phone on the same Wi-Fi network.

Add your photos using the [photo naming guide](public/photos/README.md). Change the opening and closing notes in [the story definition](src/story.ts). The **Text Ivan** recipient is configured there. To override it, copy `.env.example` to `.env.local`, enter the new number in international format, and restart the dev server. Vite includes the recipient number in the deployed site.

Run `npm run build` for the static site in `dist/`, or `npm run build -- --base=/wrapped/` to serve it from `/wrapped/`. Rebuild and redeploy after adding photos to a hosted copy.

The soundtrack is [“Forget Me Not” by Kistol](https://opengameart.org/content/forget-me-not), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The included MP3 is a quieter encode of the looped version. The transition whoosh is synthesized, with a WAV fallback for browsers without Web Audio.

## Netlify

The [live site](https://ivan-nadine-2026-wrapped.netlify.app/) uses a manual deploy. To update it, run `npm run build` and upload the new `dist/` folder in the existing Netlify project's **Deploys** tab.

For automatic deploys, give the Netlify GitHub app access to this repository, link the repository from the existing Netlify project, and choose `main` as the production branch. Netlify reads the build command, publish folder, and Node version from [`netlify.toml`](netlify.toml).
