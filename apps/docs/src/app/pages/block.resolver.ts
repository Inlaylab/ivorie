import { RESPONSE_INIT, inject } from '@angular/core';
import type { ResolveFn } from '@angular/router';

/** The block's tab title. An unknown name answers 404, as an unknown docs page does. */
export const blockTitle: ResolveFn<string> = async (route) => {
  // Injected before the await: the injection context ends there.
  const responseInit = inject(RESPONSE_INIT, { optional: true });
  // Lazy, so the block list stays out of the first load.
  const { BLOCKS } = await import('../../generated/blocks');
  const block = BLOCKS.find((b) => b.name === route.paramMap.get('name'));
  if (block) return `${block.title} block · Ivorie`;
  if (responseInit) responseInit.status = 404;
  return 'Not found · Ivorie';
};
