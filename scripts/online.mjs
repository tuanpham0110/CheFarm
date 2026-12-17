import { writeFileSync } from 'node:fs';
import { page } from './build.mjs';

writeFileSync(new URL('../sites/che-farm-long-coc/game.html', import.meta.url), page());
await import('../sites/che-farm-long-coc/scripts/build.mjs');
await import('../sites/che-farm-long-coc/scripts/validate-artifact.mjs');
