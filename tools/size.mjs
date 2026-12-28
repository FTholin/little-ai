// Fails when the first load or the 3D replay, loaded on demand, is too heavy.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMITS_KB = { 'First load': 150, 'On demand': 170 };
const dist = new URL('../apps/game/dist/', import.meta.url);
// The page names every file it needs from the start.
const page = readFileSync(new URL('index.html', dist), 'utf8');
const sizes = { 'First load': 0, 'On demand': 0 };

for (const name of readdirSync(new URL('assets/', dist))) {
  if (!/\.(js|css)$/.test(name)) continue;
  const size = gzipSync(readFileSync(new URL(`assets/${name}`, dist))).length / 1024;
  sizes[page.includes(name) ? 'First load' : 'On demand'] += size;
}

for (const [part, limit] of Object.entries(LIMITS_KB)) {
  console.log(`${part}, compressed: ${sizes[part].toFixed(1)} KB (limit ${limit} KB)`);
  if (sizes[part] > limit) process.exitCode = 1;
}
