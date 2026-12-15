import type { Type } from '@angular/core';

/** guide → component → charts (the chart gallery pages). */
export type DocSection = 'guide' | 'component' | 'charts';
export type DocSegment =
  | { kind: 'html'; html: string }
  | { kind: 'demo'; name: string }
  | { kind: 'install'; slug: string; entry: string };
export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
export interface DocDemoSource {
  /** Shiki HTML. */
  code: string;
  /** File source, for the copy button. */
  raw: string;
}
export interface DocPage {
  slug: string;
  title: string;
  description: string;
  section: DocSection;
  /** '@inlaylab/ivorie/tabs' for components, null for guides. */
  entry: string | null;
  /** The page's first `import { … } from '<entry>';` line, copied from the header. Null for guides. */
  importLine: string | null;
  segments: DocSegment[];
  toc: TocItem[];
  /** Only the demos used on this page. */
  demos: Record<string, DocDemoSource>;
}
export interface PageEntry {
  slug: string;
  title: string;
  description: string;
  section: DocSection;
  order: number;
  /** A placeholder page: the nav shows a "Soon" badge. */
  soon?: boolean;
  /** A guide in "Get started" (frontmatter `group: start`); other guides list under "Guides". */
  group?: 'start';
  load: () => Promise<DocPage>;
}
export type DemoLoader = () => Promise<Type<unknown>>;

/** One block from projects/blocks (generated/blocks.ts). */
export interface BlockEntry {
  name: string;
  title: string;
  description: string;
  /** meta.category: the `?category=` of /blocks. */
  category: string;
  /** The category's label, from GROUPS in tools/docs/build.ts. */
  group: string;
  /** meta.tags: extra words for the search of /blocks. */
  tags: string[];
  load: () => Promise<Type<unknown>>;
  files: () => Promise<{ path: string; code: string; html: string }[]>;
}
