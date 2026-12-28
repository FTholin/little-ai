// Fails when the first load is too heavy. The 3D replay, loaded on demand,
// will get its own limit once it exists.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMIT_KB = 150;
const folder = new URL('../apps/game/dist/assets/', import.meta.url);
const total = readdirSync(folder)
  .filter((name) => /\.(js|css)$/.test(name))
  .reduce((sum, name) => sum + gzipSync(readFileSync(new URL(name, folder))).length, 0);
const kb = total / 1024;

console.log(`Compressed size: ${kb.toFixed(1)} KB (limit ${LIMIT_KB} KB)`);
if (kb > LIMIT_KB) process.exit(1);
