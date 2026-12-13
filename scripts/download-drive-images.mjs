#!/usr/bin/env node
/**
 * Downloads every Google Drive image listed in `src/data/driveImages.ts`
 * into `public/images/<name>-<width>.webp` at responsive widths [480, 800, 1200, 1600].
 *
 * Usage:
 *   node scripts/download-drive-images.mjs
 *
 * Requirements for WebP transcoding:
 *   - `ffmpeg` or `cwebp` on PATH (or Node `sharp` installed globally/via npx).
 *   - Once downloaded, set `DRIVE_ALT_BASE = '/images'` in `src/data/driveImages.ts`
 *     and run `npm run build` to serve self-hosted images instead of Google Drive.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'driveImages.ts');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'images');
const WIDTHS = [480, 800, 1200, 1600];

async function hasBinary(cmd) {
  try {
    await execFileAsync(cmd, ['-version']);
    return true;
  } catch {
    return false;
  }
}

async function parseManifestEntries() {
  const source = await fs.readFile(MANIFEST_PATH, 'utf8');
  const matches = [...source.matchAll(/\{\s*id:\s*'([^']+)'\s*,\s*fileName:\s*'([^']+)'\s*\}/g)];
  const unique = new Map();
  for (const m of matches) {
    const id = m[1];
    const fileName = m[2];
    if (!unique.has(id)) {
      unique.set(id, fileName.replace(/\.[^.]+$/, ''));
    }
  }
  return [...unique.entries()].map(([id, slug]) => ({ id, slug }));
}

async function fetchDriveImageBuffer(id, width) {
  const candidates = [
    `https://lh3.googleusercontent.com/d/${id}=w${width}`,
    `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`,
    `https://drive.google.com/uc?export=view&id=${id}`,
  ];

  for (const url of candidates) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.startsWith('image/')) {
        return Buffer.from(await res.arrayBuffer());
      }
    } catch {
      // Try next fallback endpoint
    }
  }
  throw new Error(`Failed to fetch Drive image ${id} at w=${width}`);
}

async function main() {
  const entries = await parseManifestEntries();
  if (entries.length === 0) {
    console.error('No Drive entries found in', MANIFEST_PATH);
    process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  const useCwebp = await hasBinary('cwebp');
  const useFfmpeg = !useCwebp && (await hasBinary('ffmpeg'));

  if (!useCwebp && !useFfmpeg) {
    console.error(
      'Error: Neither `cwebp` nor `ffmpeg` was found on PATH to encode WebP images.\n' +
        'Install `ffmpeg` or `webp` (cwebp), then re-run: node scripts/download-drive-images.mjs'
    );
    process.exit(1);
  }

  console.log(`Downloading ${entries.length} manifest images across widths [${WIDTHS.join(', ')}]...`);
  let downloaded = 0;

  for (const { id, slug } of entries) {
    for (const width of WIDTHS) {
      const tempPath = path.join(OUT_DIR, `${slug}-${width}.tmp`);
      const outPath = path.join(OUT_DIR, `${slug}-${width}.webp`);
      try {
        const buffer = await fetchDriveImageBuffer(id, width);
        await fs.writeFile(tempPath, buffer);

        if (useCwebp) {
          await execFileAsync('cwebp', ['-q', '84', tempPath, '-o', outPath]);
        } else {
          await execFileAsync('ffmpeg', [
            '-y',
            '-i',
            tempPath,
            '-c:v',
            'libwebp',
            '-quality',
            '84',
            outPath,
          ]);
        }

        await fs.unlink(tempPath);
        downloaded += 1;
        console.log(`Saved ${path.relative(ROOT_DIR, outPath)}`);
      } catch (err) {
        await fs.unlink(tempPath).catch(() => {});
        console.error(`Failed ${slug} (w=${width}):`, err instanceof Error ? err.message : err);
      }
    }
  }

  console.log(
    `\nCompleted: ${downloaded}/${entries.length * WIDTHS.length} WebP variants written to public/images/.\n` +
      `Next step: Set DRIVE_ALT_BASE = '/images' in src/data/driveImages.ts and rebuild.`
  );
}

main();
