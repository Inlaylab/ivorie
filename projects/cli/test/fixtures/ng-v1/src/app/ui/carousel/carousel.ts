// An excerpt of the 1.x carousel: only the gutter lines matter here.
export const contentClass = (horizontal: boolean) => cn('flex', horizontal ? '-ml-4' : '-mt-4 h-full flex-col');
export const itemClass = (horizontal: boolean) => cn('block basis-full snap-start', horizontal ? 'pl-4' : 'pt-4');
