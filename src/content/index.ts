import type { Scenario } from '../core/types.js';

/** Every written scene. A new file in scenarios/ is picked up by itself: there is no list to edit. */
export const scenarios: Scenario[] = Object.values(
  import.meta.glob<Scenario>('./scenarios/*.ts', { eager: true, import: 'default' }),
);
