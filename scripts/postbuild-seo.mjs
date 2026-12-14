#!/usr/bin/env node
/**
 * Updates dist/sitemap.xml, dist/robots.txt, and dist/index.html canonical links
 * using SITE_URL (or VITE_SITE_URL) when set at build time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const siteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || '')
  .trim()
  .replace(/\/+$/, '');

if (!siteUrl || !fs.existsSync(distDir)) {
  process.exit(0);
}

const sitemapPath = path.join(distDir, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  fs.writeFileSync(
    sitemapPath,
    xml.replace(/<loc>(\/[^<]*)<\/loc>/g, `<loc>${siteUrl}$1</loc>`),
    'utf8'
  );
}

const robotsPath = path.join(distDir, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const txt = fs.readFileSync(robotsPath, 'utf8');
  fs.writeFileSync(
    robotsPath,
    txt.replace(/Sitemap:\s*\/sitemap\.xml/i, `Sitemap: ${siteUrl}/sitemap.xml`),
    'utf8'
  );
}

const indexPath = path.join(distDir, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  fs.writeFileSync(
    indexPath,
    html.replace(
      '<link rel="canonical" href="/" />',
      `<link rel="canonical" href="${siteUrl}/" />`
    ),
    'utf8'
  );
}
