import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TEMPLATES } from '../../projects/cli/src/commands/create.ts';
import { build } from '../registry/build.ts';
import { lookFile, templateLook } from './look.ts';

test('the templates show the look `ivorie create` writes (run tools/templates/look.ts)', async () => {
  const registry = mkdtempSync(join(tmpdir(), 'ivorie-look-'));
  build(registry);
  for (const name of Object.keys(TEMPLATES)) {
    assert.equal(readFileSync(lookFile(name), 'utf8').replaceAll('\r\n', '\n'), await templateLook(name, registry), name);
  }
  rmSync(registry, { recursive: true, force: true });
});
