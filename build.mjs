import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
await rm(resolve(root, 'dist'), { recursive:true, force:true });
await mkdir(resolve(root, 'dist'));
await cp(resolve(root, 'index.html'), resolve(root, 'dist/index.html'));
await cp(resolve(root, 'src'), resolve(root, 'dist/src'), { recursive:true });
console.log('Built dist/');
