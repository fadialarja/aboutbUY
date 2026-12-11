import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function makeCacheMock() {
  const store = new Map();
  return {
    store,
    async match(req) {
      const key = typeof req === 'string' ? req : req.url;
      const entry = store.get(key);
      return entry ? entry.clone() : undefined;
    },
    async put(req, res) {
      const key = typeof req === 'string' ? req : req.url;
      store.set(key, res.clone());
    },
    async delete(req) {
      const key = typeof req === 'string' ? req : req.url;
      return store.delete(key);
    }
  };
}

function makeFirestoreDoc({ id, t, d, uid, email, authorName, f }) {
  return {
    name: `projects/zeta-dock-512508-b2/databases/(default)/documents/entries/${id}`,
    fields: {
      id: { stringValue: id },
      t: { stringValue: t },
      d: { integerValue: String(d) },
      uid: { stringValue: uid },
      email: { stringValue: email },
      authorName: { stringValue: authorName },
      fJson: { stringValue: JSON.stringify(f) }
    }
  };
}

function makeEnv() {
  const kv = new Map();
  return {
    MEDIA: {
      async get(k, opts) {
        const v = kv.get(k);
        if (v == null) return null;
        if (opts && opts.type === 'json') return JSON.parse(v);
        return v;
      },
      async put(k, v) {
        kv.set(k, typeof v === 'string' ? v : JSON.stringify(v));
      }
    }
  };
}

const workerMod = await import(path.join(repoRoot, 'workers/about-buy-web/worker.js'));
const worker = workerMod.default;

test('index.html and worker.js inline HTML are synchronized', async () => {
  const indexHtml = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
  const res = await worker.fetch(new Request('https://about-buy.com/'), makeEnv(), { waitUntil() {} });
  assert.equal(res.status, 200);
  const servedHtml = await res.text();
  assert.equal(servedHtml, indexHtml);
  assert.match(indexHtml, /<link rel="preload" href="\/api\/catalog\/initial" as="fetch" crossorigin>/);
  assert.match(indexHtml, /window\.__abInitCatalogPromise\s*=/);
});

test('GET /api/catalog/initial filters to produkt, masks email, strips private fields, and caches at edge', async () => {
  const cache = makeCacheMock();
  globalThis.caches = { default: cache };

  let runQueryCalls = 0;
  let lastQueryBody = null;
  const origFetch = globalThis.fetch;

  const sampleDocs = [
    makeFirestoreDoc({
      id: 'prod001',
      t: 'produkt',
      d: 1700000002000,
      uid: 'seller1',
      email: 'private-seller1@example.com',
      authorName: 'Max',
      f: {
        name: 'Espressomaschine Pro',
        preis: '199,99',
        kategorie: 'Kaffee & Getränke',
        zustand: 'Neu',
        status: 'Verfügbar',
        ort: 'Berlin',
        plz: '10115',
        strasse: 'Musterstr. 12',
        kontakt: 'secret-phone-0170-123456',
        telefon: '+49 170 123456',
        beschreibung: 'Top Zustand',
        media: [{ url: '/media/seller1/img00001', type: 'image/png', name: 'pic.png' }]
      }
    }),
    makeFirestoreDoc({
      id: 'prod002',
      t: 'produkt',
      d: 1700000005000,
      uid: 'seller2',
      email: 'private-seller2@example.com',
      authorName: 'Anna',
      f: {
        name: 'USB-C Kabel 2m',
        preis: '12,50',
        kategorie: 'Kabel & Elektronik',
        status: 'Verfügbar',
        ort: 'München',
        kontakt: 'anna-private@example.com'
      }
    }),
    // Even if Firestore somehow returned a non-product doc, worker must exclude it
    makeFirestoreDoc({
      id: 'firma001',
      t: 'firma',
      d: 1700000009000,
      uid: 'seller3',
      email: 'corp@example.com',
      authorName: 'Corp',
      f: { name: 'Muster GmbH', branche: 'IT' }
    })
  ];

  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes(':runQuery')) {
      runQueryCalls++;
      lastQueryBody = JSON.parse(init.body);
      // Simulate Firestore honoring where t == produkt and select mask
      const allowedFields = new Set(lastQueryBody.structuredQuery.select.fields.map(x => x.fieldPath));
      const matched = sampleDocs
        .filter(doc => doc.fields.t.stringValue === lastQueryBody.structuredQuery.where.fieldFilter.value.stringValue)
        .map(doc => {
          const masked = {};
          for (const [k, v] of Object.entries(doc.fields)) {
            if (allowedFields.has(k)) masked[k] = v;
          }
          return { document: { name: doc.name, fields: masked } };
        });
      return new Response(JSON.stringify(matched), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new Error('Unexpected fetch: ' + url);
  };

  try {
    const waitPromises = [];
    const ctx = { waitUntil(p) { waitPromises.push(p); } };

    // 1st request: cache miss -> hits Firestore runQuery
    const res1 = await worker.fetch(new Request('https://about-buy.com/api/catalog/initial'), makeEnv(), ctx);
    await Promise.all(waitPromises);

    assert.equal(res1.status, 200);
    assert.equal(res1.headers.get('cache-control'), 'public, max-age=30, stale-while-revalidate=300');
    assert.equal(res1.headers.get('vary'), 'Accept-Encoding');
    assert.equal(runQueryCalls, 1);

    // Verify server-side filter & field mask
    assert.equal(lastQueryBody.structuredQuery.where.fieldFilter.field.fieldPath, 't');
    assert.equal(lastQueryBody.structuredQuery.where.fieldFilter.value.stringValue, 'produkt');
    const selected = lastQueryBody.structuredQuery.select.fields.map(f => f.fieldPath);
    assert.ok(!selected.includes('email'), 'Firestore field mask must omit email');

    const body1 = await res1.json();
    assert.equal(body1.ok, true);
    assert.equal(body1.entries.length, 2);
    assert.equal(body1.entries[0].id, 'prod002', 'Entries sorted newest first by d');
    assert.equal(body1.entries[1].id, 'prod001');

    for (const entry of body1.entries) {
      assert.equal(entry.t, 'produkt');
      assert.equal('email' in entry, false, 'Top-level email must not be exposed');
      assert.equal('kontakt' in entry.f, false, 'Private seller kontakt must not be exposed');
      assert.equal('strasse' in entry.f, false, 'Street address must not be exposed');
      assert.equal('telefon' in entry.f, false, 'Private phone must not be exposed');
    }

    // 2nd request: edge cache hit -> does NOT hit Firestore again
    const res2 = await worker.fetch(new Request('https://about-buy.com/api/catalog/initial'), makeEnv(), ctx);
    assert.equal(res2.status, 200);
    assert.equal(runQueryCalls, 1, 'Second request must be served from edge cache');
    const body2 = await res2.json();
    assert.equal(body2.entries.length, 2);

    // HEAD request works with same Cache-Control
    const resHead = await worker.fetch(new Request('https://about-buy.com/api/catalog/initial', { method: 'HEAD' }), makeEnv(), ctx);
    assert.equal(resHead.status, 200);
    assert.equal(resHead.headers.get('cache-control'), 'public, max-age=30, stale-while-revalidate=300');
    assert.equal(await resHead.text(), '');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('POST /api/catalog/revalidate requires auth and updates cached /api/catalog/initial after product edit', async () => {
  const cache = makeCacheMock();
  globalThis.caches = { default: cache };

  let productTitle = 'Original Coffee Grinder';
  const origFetch = globalThis.fetch;

  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('accounts:lookup')) {
      const b = JSON.parse(init.body);
      if (b.idToken === 'valid-test-token') {
        return new Response(JSON.stringify({
          users: [{ localId: 'seller1', emailVerified: true, email: 'seller1@example.com' }]
        }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'invalid' }), { status: 400 });
    }
    if (url.includes(':runQuery')) {
      const doc = makeFirestoreDoc({
        id: 'prodEdit1',
        t: 'produkt',
        d: 1700000010000,
        uid: 'seller1',
        email: 'seller1@example.com',
        authorName: 'Max',
        f: { name: productTitle, preis: '49,00', status: 'Verfügbar' }
      });
      return new Response(JSON.stringify([{ document: doc }]), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new Error('Unexpected fetch: ' + url);
  };

  try {
    const waitPromises = [];
    const ctx = { waitUntil(p) { waitPromises.push(p); } };

    // Populate edge cache
    const res1 = await worker.fetch(new Request('https://about-buy.com/api/catalog/initial'), makeEnv(), ctx);
    await Promise.all(waitPromises);
    assert.equal((await res1.json()).entries[0].f.name, 'Original Coffee Grinder');

    // Unauthenticated revalidate -> 401
    const unauth = await worker.fetch(new Request('https://about-buy.com/api/catalog/revalidate', { method: 'POST' }), makeEnv(), ctx);
    assert.equal(unauth.status, 401);

    // Simulate product edit in Firestore
    productTitle = 'Updated Coffee Grinder v2';

    // Authenticated revalidate -> purges & re-warms edge cache
    const rev = await worker.fetch(new Request('https://about-buy.com/api/catalog/revalidate', {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-test-token' }
    }), makeEnv(), ctx);
    await Promise.all(waitPromises);
    assert.equal(rev.status, 200);
    const revBody = await rev.json();
    assert.equal(revBody.ok, true);
    assert.equal(revBody.revalidated, true);
    assert.equal(revBody.count, 1);

    // Subsequent GET /api/catalog/initial serves updated product immediately
    const res2 = await worker.fetch(new Request('https://about-buy.com/api/catalog/initial'), makeEnv(), ctx);
    assert.equal(res2.status, 200);
    assert.equal((await res2.json()).entries[0].f.name, 'Updated Coffee Grinder v2');
  } finally {
    globalThis.fetch = origFetch;
  }
});
