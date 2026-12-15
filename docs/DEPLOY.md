# Deploy

How the docs site is hosted and how both packages reach npm.

## Docs: static host (default)

1. Build: `npm run docs:build`.
   - For a site under a sub-path (a GitHub Pages project site), run the steps by hand. `npm run docs:build -- <args>` passes the args to `postbuild.ts`, not to `ng`:
     `node tools/docs/build.ts && npx ng build docs --base-href /<repo>/ && node tools/docs/postbuild.ts`
2. Check: `node tools/docs/postbuild.ts --verify`.
3. Upload `dist/docs/browser` to any static host. Unknown paths get `404.html`. The links in `llms.txt` and `docs/<page>.md`, and the share image in `apps/docs/src/index.html`, hold the full address: change `SITE` in `tools/docs/plain.ts` and that image when the domain changes.

## Docs: GitHub Pages (live)

`.github/workflows/docs.yml` builds with `--base-href /ivorie/` and deploys on every push to `main`. The site can go live before npm has the release; copied commands pin the CLI minor (for example `npx ivorie@2.0`). A command for a minor that npm does not have yet fails, so merge and publish on the same day.
- One-time: repo Settings → Pages → Source = **GitHub Actions**.
- URL: `https://inlaylab.github.io/ivorie/`.
- Custom domain later: add it in Settings → Pages, add a CNAME DNS record, change `--base-href` to `/`.

`/all` is server-only: the SSR smoke test uses it, and a static host does not serve it.

## Docs: Node host (optional)

```bash
PORT=4000 NG_ALLOWED_HOSTS=docs.example.com node dist/docs/server/server.mjs
```
- Angular SSR rejects requests whose `Host` is not allowed (HTTP 400).
- `angular.json` allows only `localhost` (`security.allowedHosts`).
- Add your domain with `NG_ALLOWED_HOSTS` (comma-separated) or in `security.allowedHosts`.

## npm: publish

Publishing is public and cannot be undone. Ask before every publish.

No prereleases: every publish goes to `latest`. Before it, test the release with `npm run smoke:pack` and a fresh `ng new` app that installs the packed tarballs. Merge the release PR on the day you publish, so the site (deployed from `main`) and npm match. After 2.0.0, 1.x fixes publish from `release/1.x`.

### Release workflow (default)

1. Versions: `npx changeset version`. Both packages share one version.
2. Merge to `main`. CI green.
3. GitHub → Actions → **Release** → Run workflow on `main`. It runs `npm run check`, then publishes `./dist/ui` and `./dist/cli` with provenance.
4. Tag `vX.Y.Z` on `main` and push the tag.
5. GitHub → Releases → Draft a new release from the tag. Paste the notes and attach the release image.

### Trusted Publisher (once per package)

npmjs.com → package → Settings → Trusted Publisher → GitHub Actions: repo `Inlaylab/ivorie`, workflow `release.yml`. Done for both packages. `release.yml` signs in with OIDC and uses no token.

### Manual fallback

`npm run publish:all` runs `npm run check`, then publishes both packages from your machine. It asks for your 2FA code. No provenance.

### If only one package published

Never publish the same version twice. Publish only the missing one, from the repo root: `npm publish ./dist/cli --access public` (or `./dist/ui`).
