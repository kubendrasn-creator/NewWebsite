// scripts/placeholders.mjs
// Lists every owner placeholder still in src/content (plan §4), grouped by file.
//   node scripts/placeholders.mjs            → report (always exits 0)
//   node scripts/placeholders.mjs --strict   → exits 1 if any remain
// The same scan runs as a launch gate inside astro.config.mjs when PUBLIC_PREVIEW=false.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'content');
const MARKER = /\[NEEDS INPUT:\s*([^\]]+)\]|\[(0+[^\]\s]*)\]/g;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) return walk(full);
    // README.md is the editing guide: its placeholder examples are not content.
    return /\.(ya?ml|md)$/.test(d.name) && d.name !== 'README.md' ? [full] : [];
  });
}

export function findPlaceholders() {
  const results = [];
  for (const file of walk(CONTENT_DIR)) {
    const lines = fs.readFileSync(file, 'utf-8').split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.trimStart().startsWith('#')) return; // YAML comments document the convention
      for (const m of line.matchAll(MARKER)) {
        results.push({
          file: path.relative(ROOT, file).replaceAll('\\', '/'),
          line: i + 1,
          hint: m[1] ? m[1].trim() : `number ${m[0]}`,
        });
      }
    });
  }
  return results;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const found = findPlaceholders();
  const byFile = Map.groupBy(found, (p) => p.file);
  console.log(`\nOwner placeholders remaining: ${found.length}\n`);
  for (const [file, items] of byFile) {
    console.log(`${file}  (${items.length})`);
    for (const it of items) console.log(`  L${String(it.line).padEnd(4)} ${it.hint}`);
  }
  if (process.argv.includes('--strict') && found.length) process.exit(1);
}
