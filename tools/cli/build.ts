// Builds the ivorie CLI package into dist/cli: bundled registry, compiled JS, schema, rename map.
// Usage: node tools/cli/build.ts
import { execSync } from 'node:child_process';
import { chmodSync, copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { build as bundle } from 'esbuild';
import { build } from '../registry/build.ts';

const OUT = 'dist/cli';

rmSync(OUT, { recursive: true, force: true });
build(`${OUT}/registry`);
execSync('npx tsc -p projects/cli/tsconfig.json', { stdio: 'inherit' });

// The MCP server with its SDK in one file, so the package has no dependencies. It stays next to registry/,
// which registry.ts finds from import.meta.url.
const { metafile } = await bundle({
  entryPoints: ['projects/cli/src/mcp.ts'],
  outfile: `${OUT}/mcp.js`,
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  metafile: true,
  logLevel: 'error',
});
// The packages in the bundle, plus those the SDK already bundles (its files mark them with #region).
const pkgName = (path: string) => /.*node_modules\/((?:@[^/]+\/)?[^/\s]+)/.exec(path)?.[1];
const inputs = Object.keys(metafile.inputs).filter((f) => f.includes('node_modules/'));
const regions = inputs.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/^\/\/#region (.*node_modules\/.*)$/gm)].map((m) => m[1]));
const packages = [...new Set([...inputs, ...regions].map(pkgName))].filter((p): p is string => !!p).sort();
const licenses = packages.map((p) => {
  const dir = `node_modules/${p}`;
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`cli: ${p} is bundled but has no license file`);
  const { version } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  return `## ${p} ${version}\n\n${readFileSync(`${dir}/${file}`, 'utf8').trim()}\n`;
});
writeFileSync(`${OUT}/THIRD-PARTY-LICENSES.txt`, `mcp.js bundles these packages.\n\n${licenses.join('\n')}`);

copyFileSync('projects/cli/package.json', `${OUT}/package.json`);
copyFileSync('projects/cli/README.md', `${OUT}/README.md`);
copyFileSync('LICENSE', `${OUT}/LICENSE`);
cpSync('projects/cli/schema', `${OUT}/schema`, { recursive: true });
// `ivorie create` writes these; specs stay in the repo.
for (const name of readdirSync('templates')) {
  cpSync(`templates/${name}/src`, `${OUT}/templates/${name}/src`, { recursive: true, filter: (f) => !f.endsWith('.spec.ts') });
}
mkdirSync(`${OUT}/migrate`, { recursive: true });
copyFileSync('tools/rename/rename-map.json', `${OUT}/migrate/rename-map.json`);
if (process.platform !== 'win32') chmodSync(`${OUT}/index.js`, 0o755);
console.log(`cli: built ${OUT}`);
