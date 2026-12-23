// Lists every input, output and model of every entry, grouped by member name, so naming drift shows.
// Usage: node tools/structure/api-audit.ts
import { listEntries } from '../registry/items.ts';

export interface Member {
  entry: string;
  cls: string;
  kind: 'input' | 'model' | 'output';
  /** The public name: the alias when there is one. */
  name: string;
  /** The declaration line, trimmed. */
  decl: string;
}

const CLASS = /^(?:export )?(?:abstract )?class (\w+)/;
const MEMBER = /^\s*(?:override )?(?:readonly )?(\w+) = (input|model|output)\b/;

export function members(entry: string, source: string): Member[] {
  let cls = '';
  return source.split('\n').flatMap((line) => {
    cls = CLASS.exec(line)?.[1] ?? cls;
    const m = MEMBER.exec(line);
    if (!m) return [];
    const alias = /alias: ['"]([^'"]+)['"]/.exec(line)?.[1];
    return [{ entry, cls, kind: m[2] as Member['kind'], name: alias ?? m[1], decl: line.trim() }];
  });
}

if (import.meta.main) {
  const all = listEntries().flatMap((e) => e.files.filter((f) => f.name.endsWith('.ts')).flatMap((f) => members(e.name, f.content)));
  const byName = Map.groupBy(all, (m) => m.name);
  for (const name of [...byName.keys()].sort()) {
    console.log(`\n${name}`);
    for (const m of byName.get(name)!) console.log(`  ${m.cls} [${m.kind}] ${m.decl.replace(/^readonly /, '').slice(0, 130)}`);
  }
  console.log(`\n${all.length} members, ${byName.size} names`);
}
