// One codebase for every LDF site. LDF_CONTENT points at an LDF's content folder (its own repo in
// production): data/site.json for the text, public/ for the logo, uploads and the admin panel.
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

// Locally `npm run dev -- --mode fossi-fh` picks content/fossi-fh; production sets LDF_CONTENT.
const mode = process.argv[process.argv.indexOf('--mode') + 1];
const local = process.argv.includes('--mode') && mode ? mode : 'fossi-ft';
const content = path.resolve(process.env.LDF_CONTENT || `./content/${local}`);

// Only the chosen theme enters the build, so themes never pull in each other's global styles.
const theme = JSON.parse(fs.readFileSync(path.join(content, 'data/site.json'), 'utf8')).theme;
const themeFile = fileURLToPath(new URL(`./src/themes/${theme}/Page.astro`, import.meta.url));
if (!fs.existsSync(themeFile)) throw new Error(`Unknown theme "${theme}" in ${content}/data/site.json`);

export default defineConfig({
  site: process.env.LDF_SITE || undefined,
  publicDir: path.join(content, 'public'),
  server: { port: 4330, host: true },
  devToolbar: { enabled: false },
  vite: { resolve: { alias: { '@content': content, '@theme': themeFile } } },
});
