import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import worker from '../workers/about-buy-web/worker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('index.html stays under 30 KB uncompressed, contains no full dictionaries, and retains critical boot logic', () => {
  const htmlPath = path.join(ROOT, 'index.html');
  const htmlBuf = fs.readFileSync(htmlPath);
  const html = htmlBuf.toString('utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'manifest.json'), 'utf8'));

  assert.ok(
    htmlBuf.byteLength <= 30 * 1024,
    `index.html exceeds 30 KB limit: ${htmlBuf.byteLength} B`,
  );
  assert.ok(!/no-store/i.test(html), 'index.html must not reference no-store');

  // Ensure no inline language dictionaries are embedded in index.html
  assert.ok(!html.includes('const I18N={'), 'index.html must not embed inline I18N dictionary');
  assert.ok(!html.includes('AB_STUDIO_I18N'), 'index.html must not embed AB_STUDIO_I18N');
  assert.ok(!html.includes('ABVS_I18N'), 'index.html must not embed ABVS_I18N');

  // Verify only the single 293 B critical pre-paint <style> remains inline
  const styleBlocks = [...html.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)];
  assert.equal(styleBlocks.length, 1, `Expected exactly 1 inline <style> block, found ${styleBlocks.length}`);
  assert.equal(Buffer.byteLength(styleBlocks[0][0], 'utf8'), 293, 'Critical pre-paint <style> must remain 293 B');

  // Verify retained boot logic & external hashed bundles
  assert.ok(html.includes('window.__AB_I18N_MANIFEST='), 'index.html must inline static locale manifest');
  assert.ok(html.includes("classList.add('i18n-wait')"), 'index.html must retain i18n-wait boot logic');
  assert.ok(html.includes('2500'), 'index.html must retain 2500 ms i18n-wait failsafe timeout');
  assert.ok(html.includes('window.__abFit='), 'index.html must retain window.__abFit');
  assert.ok(html.includes(`<link rel="stylesheet" href="${manifest.css.path}">`), 'index.html must link hashed CSS');
  assert.ok(html.includes(`<script defer src="${manifest.js.path}"></script>`), 'index.html must load hashed JS');

  // Verify app.<hash>.js parses cleanly as a classic browser script
  const appJs = fs.readFileSync(path.join(ROOT, manifest.js.path.replace(/^\//, '')), 'utf8');
  assert.doesNotThrow(() => new vm.Script(appJs, { filename: manifest.js.path }));
});

test('Cloudflare Worker sends revalidate + strong ETag + 304 for HTML and immutable headers for /assets/*', async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'manifest.json'), 'utf8'));

  // 1. GET /
  const res = await worker.fetch(new Request('https://about-buy.com/'), {});
  assert.equal(res.status, 200);
  const cc = res.headers.get('cache-control');
  const etag = res.headers.get('etag');
  assert.equal(cc, 'public, max-age=0, must-revalidate');
  assert.ok(!/no-store/i.test(cc), 'HTML response must not send no-store');
  assert.equal(res.headers.get('pragma'), null, 'HTML response must not send pragma: no-cache');
  assert.equal(res.headers.get('expires'), null, 'HTML response must not send expires: 0');
  assert.ok(etag && etag.startsWith('"') && etag.endsWith('"') && !etag.startsWith('W/'), `Expected strong ETag, got ${etag}`);
  const body = await res.text();
  assert.ok(Buffer.byteLength(body, 'utf8') <= 30 * 1024, 'Worker HTML body must be <= 30 KB');

  // 2. Conditional GET / with If-None-Match -> 304 Not Modified with 0 B body
  const res304 = await worker.fetch(
    new Request('https://about-buy.com/', { headers: { 'if-none-match': etag } }),
    {},
  );
  assert.equal(res304.status, 304);
  assert.equal(res304.headers.get('etag'), etag);
  assert.equal(res304.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
  assert.equal((await res304.arrayBuffer()).byteLength, 0);

  // 3. Hashed CSS, JS, and all 22 locale JSON files
  const assetPaths = [
    [manifest.css.path, 'text/css; charset=utf-8'],
    [manifest.js.path, 'application/javascript; charset=utf-8'],
    ...Object.values(manifest.i18n).map((p) => [p, 'application/json; charset=utf-8']),
  ];

  for (const [assetPath, expectedType] of assetPaths) {
    const aRes = await worker.fetch(new Request(`https://about-buy.com${assetPath}`), {});
    assert.equal(aRes.status, 200, `Expected 200 for ${assetPath}`);
    assert.equal(aRes.headers.get('content-type'), expectedType);
    assert.equal(aRes.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    const aEtag = aRes.headers.get('etag');
    assert.ok(aEtag && aEtag.startsWith('"') && !aEtag.startsWith('W/'), `Expected strong ETag for ${assetPath}`);

    const a304 = await worker.fetch(
      new Request(`https://about-buy.com${assetPath}`, { headers: { 'if-none-match': aEtag } }),
      {},
    );
    assert.equal(a304.status, 304, `Expected 304 for conditional ${assetPath}`);
  }
});

test('_headers file defines matching Cloudflare caching rules', () => {
  const headersFile = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  assert.ok(headersFile.includes('Cache-Control: public, max-age=0, must-revalidate'));
  assert.ok(headersFile.includes('Cache-Control: public, max-age=31536000, immutable'));
  assert.ok(!/no-store/i.test(headersFile));
});
