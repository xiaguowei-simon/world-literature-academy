import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

test('dist/index.html exists and uses relative asset paths for GitHub Pages subpath safety', () => {
  const indexPath = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(indexPath), 'dist/index.html must exist after build');
  const html = fs.readFileSync(indexPath, 'utf8');
  assert.ok(html.includes('viewport-fit=cover'), 'iPhone safe-area viewport-fit=cover meta required');
  assert.ok(!html.includes('src="/assets/'), 'must not contain root-absolute /assets/ script src');
  assert.ok(!html.includes('href="/assets/'), 'must not contain root-absolute /assets/ link href');
});

test('PWA manifest and service worker are generated and valid', () => {
  const manifestPath = path.join(distDir, 'manifest.webmanifest');
  const swPath = path.join(distDir, 'sw.js');
  assert.ok(fs.existsSync(manifestPath), 'dist/manifest.webmanifest must exist');
  assert.ok(fs.existsSync(swPath), 'dist/sw.js must exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
});
