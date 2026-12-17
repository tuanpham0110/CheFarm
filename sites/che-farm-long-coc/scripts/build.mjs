import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
mkdirSync('dist/server', { recursive: true });
cpSync('.openai/hosting.json', 'dist/.openai/hosting.json');
cpSync('drizzle', 'dist/drizzle', { recursive: true });
const html = readFileSync('game.html', 'utf8').replace(
  '<html lang="vi">',
  '<html lang="vi" data-village>',
);
if (!html.includes('data-village>')) throw Error('Missing village flag');
const worker =
  readFileSync('worker/social.js', 'utf8') + '\n' + readFileSync('worker/index.js', 'utf8');
writeFileSync('dist/server/index.js', 'const game = ' + JSON.stringify(html) + ';\n' + worker);
