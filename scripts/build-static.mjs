import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const STATIC_FILES = [
  'index.html',
  'teachers.html',
  'stories.html',
  'gallery.html',
  'questions.html',
  'admin.html',
  'styles.css',
  'admin.css',
  'app.js',
  'subpages.js',
  'motion.js',
  'cms-client.js',
  'popup-widget.js',
  'timetable-export.js',
  'admin.js',
  'robots.txt',
  'sitemap.xml'
];

const STATIC_DIRS = ['images', 'data'];

const SEED_KEYS = ['home', 'teachers', 'stories', 'gallery', 'questions', 'schedule', 'popup', 'settings'];

async function copyRecursive(src, dest) {
  const stat = await fs.stat(src);
  if (stat.isDirectory()) {
    await fs.mkdir(dest, { recursive: true });
    const entries = await fs.readdir(src);
    for (const entry of entries) {
      await copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(src, dest);
  }
}

async function generateFunctionSeeds() {
  const seeds = {};
  for (const key of SEED_KEYS) {
    const filePath = path.join(rootDir, 'data', `${key}.json`);
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      seeds[key] = JSON.parse(raw);
    } catch {
      seeds[key] = {};
    }
  }
  const outPath = path.join(rootDir, 'netlify', 'lib', 'seed-data.mjs');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  const content = `// Auto-generated at build time from /data/*.json for instant zero-config Blobs seeding\nexport const INITIAL_SEEDS = ${JSON.stringify(seeds, null, 2)};\n`;
  await fs.writeFile(outPath, content, 'utf8');
}

async function main() {
  await generateFunctionSeeds();

  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });

  for (const file of STATIC_FILES) {
    const src = path.join(rootDir, file);
    try {
      await fs.access(src);
      await fs.copyFile(src, path.join(distDir, file));
    } catch {
      // Skip optional files if not created yet
    }
  }

  for (const dir of STATIC_DIRS) {
    const src = path.join(rootDir, dir);
    try {
      await fs.access(src);
      await copyRecursive(src, path.join(distDir, dir));
    } catch {
      // Ignore missing dir
    }
  }

  console.log('[DARAM CMS 1.0] Static publish directory ./dist built cleanly.');
}

await main().catch((err) => {
  console.error(err);
  process.exit(1);
});
