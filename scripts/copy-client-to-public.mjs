import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const publicDir = path.join(root, 'public');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('Vite build did not produce dist/index.html');
}

// Merge the client build into public/ without deleting the repository's
// existing logo, provider icons, and other public files. This runs before
// esbuild writes dist/server.mjs, so the server bundle is never published.
fs.mkdirSync(publicDir, {recursive: true});
fs.cpSync(distDir, publicDir, {recursive: true, force: true});
