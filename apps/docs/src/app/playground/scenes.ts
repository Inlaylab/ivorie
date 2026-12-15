// The playground scene. Plain data: the server routes import it to prerender the preview.
// The Wall holds every component worth previewing; the Showcase picks its main parts for the Home hero.
export type Scene = 'wall' | 'showcase';

export const SCENES: { value: Scene; label: string }[] = [
  { value: 'wall', label: 'Wall' },
  { value: 'showcase', label: 'Showcase' },
];
