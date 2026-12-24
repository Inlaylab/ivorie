# Release and deploy

How both packages reach npm, and how the docs site reaches https://ivorie.inlaylab.dev.

A merge to `main` runs CI only. The **Release** workflow publishes to npm, then deploys the site, so the site never shows a version that npm does not have.

## Release a version

Publishing is public and cannot be undone. Ask before every publish. There are no prereleases: every publish goes to `latest`.

1. Run the [checks](#check-before-the-pr) on the release branch.
2. `npx changeset version` bumps both packages to one version. Set the release date in [CHANGELOG.md](../CHANGELOG.md).
3. Merge the release PR. Wait for green CI on `main`: it also runs `smoke:cli` in fresh apps on Linux.
4. GitHub → Actions → **Release** → Run workflow on `main`. It runs `npm run check`, publishes `./dist/ui` and `./dist/cli` with provenance, then runs the Docs workflow.
5. Check `npm view @inlaylab/ivorie version`, `npm view ivorie version`, and the version on the [changelog page](https://ivorie.inlaylab.dev/changelog/).
6. Tag `vX.Y.Z` on `main` and push the tag.
7. GitHub → Releases → Draft a new release from the tag. Paste the notes and attach the release image.

Fixes for 1.7.x publish from `release/1.x`, for three months after 2.0.0.

### Check before the PR

These are the commands CI runs.

| CI job | Local command | Needs |
|---|---|---|
| CI / check | `npm run check` | Chrome |
| CI / pack | `npm run smoke:pack` | Chrome |
| CI / cli-e2e (`main` only) | `npm run smoke:cli` | Network |
| Docs / build | `npm run docs:build -- --verify`, then `npx ng build <template> --base-href /demo/<template>/` for each template | |

Only GitHub can run the npm sign-in, the publish, the Pages deploy, and each job on Linux.

### Trusted Publisher (once per package)

npmjs.com → package → Settings → Trusted Publisher → GitHub Actions: repo `Inlaylab/ivorie`, workflow `release.yml`. Done for both packages. `release.yml` signs in with OIDC and uses no token.

### If something fails

- **Only one package published:** never publish the same version twice. Publish the missing one from the repo root: `npm publish ./dist/cli --access public` (or `./dist/ui`).
- **npm has the version, but the site did not deploy:** run the Docs workflow by hand on `main`.
- **The workflow cannot publish:** `npm run publish:all` runs `npm run check`, then publishes both packages from your machine. It asks for your 2FA code. No provenance.

## Docs site

GitHub Pages serves the static build. To deploy a docs fix between releases: GitHub → Actions → **Docs** → Run workflow on `main`. This puts everything on `main` live, so do it only when `main` has no unreleased features. Copied commands pin the CLI minor (for example `npx ivorie@2.0`), and a minor that npm does not have fails.

`npm run docs:build` writes the site to `dist/docs/browser`. After the Angular build, `tools/docs/postbuild.ts` adds:

- `404.html` for unknown paths.
- A canonical link on every page, `sitemap.xml`, `robots.txt`, schema.org data and a link to each docs page's Markdown copy. Previews and template demos are left out. Details: [DISCOVERY](DISCOVERY.md).
- The title and text of a shared link.

With `--verify` it also checks that every page is there. `/all` is server-only: the SSR smoke uses it, and a static host does not serve it.

### Domain

| Service | Job | Setting |
|---|---|---|
| Hostinger | Registers `inlaylab.dev` | Name servers point to Cloudflare |
| Cloudflare | DNS | `CNAME`, name `ivorie`, target `inlaylab.github.io`, **DNS only** |
| GitHub Pages | Hosts the site and its certificate | Settings → Pages: source GitHub Actions, custom domain `ivorie.inlaylab.dev`, Enforce HTTPS |

- Keep the Cloudflare proxy off. With it on, GitHub may fail to issue or renew the certificate.
- `inlaylab.github.io/ivorie` redirects to the domain, so old links work. Packages up to 1.7.0 link there.
- Search engines: the sitemap is `https://ivorie.inlaylab.dev/sitemap.xml`. Submit it once in [Google Search Console](https://search.google.com/search-console) and Bing Webmaster Tools. Steps: [DISCOVERY](DISCOVERY.md).

To move to another domain, search the repo for `ivorie.inlaylab.dev`. The address is in `SITE` (`tools/docs/plain.ts` and `apps/docs/src/app/app.routes.ts`), the share image in `apps/docs/src/index.html`, `SCHEMA_URL` and the `AGENTS.md` text in `projects/cli/src/`, the schema, the READMEs and the docs pages. Published packages keep the address they were built with, so keep the old domain redirecting.

### Node host (optional)

```bash
PORT=4000 NG_ALLOWED_HOSTS=docs.example.com node dist/docs/server/server.mjs
```

Angular SSR answers HTTP 400 when the `Host` is not allowed. `angular.json` allows only `localhost` (`security.allowedHosts`). Add your domain there or in `NG_ALLOWED_HOSTS` (comma-separated).
