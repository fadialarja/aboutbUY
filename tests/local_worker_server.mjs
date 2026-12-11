import http from 'node:http';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// Minimal valid 1x1 PNG (colored square) for product image responses
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAACXBIWXMAAAsTAAALEwEAmpwYAAAA' +
  'bklEQVR4nO3PQQ0AIAwEQcL/o9kDBgRJm7O7ZmZ39g4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' +
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGDTAQAA//8DAPsA' +
  'AAABJRU5ErkJggg==',
  'base64'
);

const cacheStore = new Map();
globalThis.caches = {
  default: {
    async match(req) {
      const key = typeof req === 'string' ? req : req.url;
      const hit = cacheStore.get(key);
      return hit ? hit.clone() : undefined;
    },
    async put(req, res) {
      const key = typeof req === 'string' ? req : req.url;
      cacheStore.set(key, res.clone());
    },
    async delete(req) {
      const key = typeof req === 'string' ? req : req.url;
      return cacheStore.delete(key);
    }
  }
};

function makeDoc({ id, t, d, uid, email, authorName, f }) {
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

const FIXTURE_DOCS = [
  makeDoc({
    id: 'prodA0001', t: 'produkt', d: 1765000006000, uid: 'uSeller1', email: 'seller1@private.test', authorName: 'Lukas',
    f: {
      name: 'Siebträger Espressomaschine', preis: '249,00', kategorie: 'Kaffee & Getränke', zustand: 'Neu', status: 'Verfügbar',
      lieferzeit: '2 Tage', ort: 'Berlin', plz: '10115', strasse: 'Geheimstr. 1', kontakt: 'private1@test.de',
      beschreibung: 'Hochwertige Espressomaschine mit Milchdüse.',
      media: [{ url: '/media/uSeller1/imgA0001', type: 'image/png', name: 'espresso.png' }]
    }
  }),
  makeDoc({
    id: 'prodA0002', t: 'produkt', d: 1765000005000, uid: 'uSeller2', email: 'seller2@private.test', authorName: 'Mia',
    f: {
      name: 'USB-C Schnellladekabel 100W', preis: '14,90', kategorie: 'Kabel & Elektronik', zustand: 'Neu', status: 'Verfügbar',
      lieferzeit: '1 Tag', ort: 'Hamburg', plz: '20095', kontakt: 'private2@test.de',
      beschreibung: 'Geflochtenes 2m Kabel für Laptop und Smartphone.',
      media: [{ url: '/media/uSeller2/imgA0002', type: 'image/png', name: 'cable.png' }]
    }
  }),
  makeDoc({
    id: 'prodA0003', t: 'produkt', d: 1765000004000, uid: 'uSeller1', email: 'seller1@private.test', authorName: 'Lukas',
    f: {
      name: 'Bluetooth Kopfhörer ANC', preis: '89,00', kategorie: 'Kabel & Elektronik', zustand: 'Sehr gut', status: 'Verfügbar',
      lieferzeit: '3 Tage', ort: 'München', plz: '80331', kontakt: 'private1@test.de',
      beschreibung: 'Aktive Geräuschunterdrückung, 40h Akku.',
      media: [{ url: '/media/uSeller1/imgA0003', type: 'image/png', name: 'headphones.png' }]
    }
  }),
  makeDoc({
    id: 'prodA0004', t: 'produkt', d: 1765000003000, uid: 'uSeller3', email: 'seller3@private.test', authorName: 'Jonas',
    f: {
      name: 'Bürostuhl Ergonomisch', preis: '179,00', kategorie: 'Büro & Papier', zustand: 'Gut', status: 'Verfügbar',
      lieferzeit: '2 Tage', ort: 'Köln', plz: '50667', kontakt: 'private3@test.de',
      beschreibung: 'Atmungsaktive Netzlehne und Lordosenstütze.',
      media: [{ url: '/media/uSeller3/imgA0004', type: 'image/png', name: 'chair.png' }]
    }
  }),
  makeDoc({
    id: 'firmaB001', t: 'firma', d: 1765000002500, uid: 'uFirm1', email: 'firm1@private.test', authorName: 'TechWerk',
    f: { name: 'TechWerk Berlin GmbH', branche: 'Computer & IT', kategorie: 'Computer', ort: 'Berlin', plz: '10115', beschreibung: 'IT-Beratung und Reparatur.' }
  }),
  makeDoc({
    id: 'firmaB002', t: 'firma', d: 1765000002000, uid: 'uFirm2', email: 'firm2@private.test', authorName: 'KaffeeHaus',
    f: { name: 'Rösterei Nord', branche: 'Kaffee', kategorie: 'Lebensmittel', ort: 'Hamburg', plz: '20095', beschreibung: 'Frisch geröstete Bohnen.' }
  }),
  makeDoc({
    id: 'newsC0001', t: 'news', d: 1765000001500, uid: 'uNews1', email: 'news@private.test', authorName: 'Redaktion',
    f: { titel: 'Neuer Wochenmarkt eröffnet', kategorie: 'Lokal', ort: 'Berlin', text: 'Jeden Samstag ab 8 Uhr.' }
  }),
  makeDoc({
    id: 'blogD0001', t: 'blog', d: 1765000001000, uid: 'uBlog1', email: 'blog@private.test', authorName: 'Sarah',
    f: { titel: 'Tipps für nachhaltiges Einkaufen', kategorie: 'Tipps', text: 'Regional kaufen spart CO2.' }
  }),
  makeDoc({
    id: 'erfaE0001', t: 'erfahrung', d: 1765000000800, uid: 'uErf1', email: 'erf@private.test', authorName: 'Tom',
    f: { firma: 'TechWerk Berlin GmbH', bewertung: '5', text: 'Super schneller Service!' }
  }),
  makeDoc({
    id: 'warnF0001', t: 'warnung', d: 1765000000500, uid: 'uWarn1', email: 'warn@private.test', authorName: 'Nina',
    f: { betreff: 'Vorsicht vor Fake-Shop', firma: 'FakeShop123', schweregrad: 'Hoch', beschreibung: 'Liefert keine Ware.' }
  })
];

// Mock KV store with reviews, cutout labels, and media files
const kvStore = new Map();
kvStore.set('rv/a/prodA0001', JSON.stringify({ avg: 4.8, n: 12 }));
kvStore.set('rv/a/prodA0002', JSON.stringify({ avg: 4.5, n: 7 }));
kvStore.set('rv/a/prodA0003', JSON.stringify({ avg: 4.9, n: 23 }));
kvStore.set('rv/a/prodA0004', JSON.stringify({ avg: 4.2, n: 4 }));

kvStore.set('cutlbl/prodA0001', JSON.stringify({ label: 'Espressomaschine', titleFixed: 'Siebträger Espressomaschine', titleSrc: 'Siebträger Espressomaschine' }));
kvStore.set('cutlbl/prodA0002', JSON.stringify({ label: 'USB-C Kabel', titleFixed: 'USB-C Schnellladekabel 100W', titleSrc: 'USB-C Schnellladekabel 100W' }));

for (const [uid, id] of [['uSeller1', 'imgA0001'], ['uSeller2', 'imgA0002'], ['uSeller1', 'imgA0003'], ['uSeller3', 'imgA0004']]) {
  kvStore.set(`m/${uid}/${id}`, JSON.stringify({ n: `${id}.png`, type: 'image/png', size: PNG_BYTES.length, cs: 8 * 1024 * 1024, d: 1765000000000 }));
  kvStore.set(`c/${uid}/${id}/0`, PNG_BYTES);
  kvStore.set(`cut/m/${uid}/${id}`, JSON.stringify({ n: `${id}.png`, type: 'image/png', size: PNG_BYTES.length, cs: 8 * 1024 * 1024, d: 1765000000000 }));
  kvStore.set(`cut/c/${uid}/${id}/0`, PNG_BYTES);
}

const env = {
  MEDIA: {
    async get(k, opts) {
      const v = kvStore.get(k);
      if (v == null) return null;
      if (opts && opts.type === 'json') return typeof v === 'string' ? JSON.parse(v) : v;
      if (opts && opts.type === 'arrayBuffer') {
        return Buffer.isBuffer(v) ? v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength) : Buffer.from(String(v)).buffer;
      }
      return v;
    },
    async put(k, v) { kvStore.set(k, v); }
  }
};

// Mock upstream Firestore & Firebase Auth for worker.js
globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input.url;
  if (url.includes(':runQuery')) {
    const body = JSON.parse(init.body);
    const allowed = new Set(body.structuredQuery.select.fields.map(x => x.fieldPath));
    const matched = FIXTURE_DOCS
      .filter(doc => doc.fields.t.stringValue === body.structuredQuery.where.fieldFilter.value.stringValue)
      .map(doc => {
        const fields = {};
        for (const [k, v] of Object.entries(doc.fields)) {
          if (allowed.has(k)) fields[k] = v;
        }
        return { document: { name: doc.name, fields } };
      });
    return new Response(JSON.stringify(matched), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  if (url.includes('accounts:lookup')) {
    return new Response(JSON.stringify({
      users: [{ localId: 'uSeller1', emailVerified: true, email: 'seller1@private.test', displayName: 'Lukas' }]
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  return new Response(JSON.stringify({ error: 'not mocked: ' + url }), { status: 404 });
};

const workerMod = await import(path.join(repoRoot, 'workers/about-buy-web/worker.js'));
const worker = workerMod.default;

const PORT = parseInt(process.env.PORT || '8787', 10);

const server = http.createServer(async (req, res) => {
  try {
    const fullUrl = `http://127.0.0.1:${PORT}${req.url}`;
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v != null) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
    }
    const webReq = new Request(fullUrl, {
      method: req.method,
      headers,
      body: (req.method === 'GET' || req.method === 'HEAD') ? undefined : body
    });
    const waitPromises = [];
    const ctx = { waitUntil(p) { waitPromises.push(p); } };
    const webRes = await worker.fetch(webReq, env, ctx);
    await Promise.all(waitPromises);

    const outHeaders = {};
    webRes.headers.forEach((v, k) => { outHeaders[k] = v; });

    const buf = req.method === 'HEAD' ? Buffer.alloc(0) : Buffer.from(await webRes.arrayBuffer());
    const ae = String(req.headers['accept-encoding'] || '');
    const ct = String(outHeaders['content-type'] || '');
    if (req.method !== 'HEAD' && buf.length > 256 && (ct.includes('json') || ct.includes('text/html')) && ae.includes('gzip')) {
      const gz = zlib.gzipSync(buf);
      outHeaders['content-encoding'] = 'gzip';
      outHeaders['content-length'] = String(gz.length);
      res.writeHead(webRes.status, outHeaders);
      res.end(gz);
    } else {
      outHeaders['content-length'] = String(buf.length);
      res.writeHead(webRes.status, outHeaders);
      res.end(buf);
    }
  } catch (err) {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: String(err) }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`READY http://127.0.0.1:${PORT}`);
});
