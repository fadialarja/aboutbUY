#!/usr/bin/env node
/**
 * Local preview & benchmark HTTP server that delegates requests to
 * workers/about-buy-web/worker.js and applies gzip/br/zstd compression
 * matching Cloudflare edge behavior.
 */
import http from 'node:http';
import zlib from 'node:zlib';
import worker from '../workers/about-buy-web/worker.js';

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';

function compressBody(buf, acceptEncoding) {
  const ae = String(acceptEncoding || '').toLowerCase();
  if (ae.includes('zstd') && typeof zlib.zstdCompressSync === 'function') {
    return { body: zlib.zstdCompressSync(buf), encoding: 'zstd' };
  }
  if (ae.includes('br')) {
    return { body: zlib.brotliCompressSync(buf), encoding: 'br' };
  }
  if (ae.includes('gzip')) {
    return { body: zlib.gzipSync(buf), encoding: 'gzip' };
  }
  return { body: buf, encoding: null };
}

function isCompressible(contentType) {
  return /^(text\/|application\/(javascript|json))/i.test(String(contentType || ''));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = `http://${req.headers.host || `${HOST}:${PORT}`}${req.url || '/'}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v === undefined) continue;
      if (Array.isArray(v)) headers.set(k, v.join(', '));
      else headers.set(k, v);
    }
    const method = req.method || 'GET';
    const hasBody = method !== 'GET' && method !== 'HEAD';
    let bodyBuf;
    if (hasBody) {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      bodyBuf = Buffer.concat(chunks);
    }
    const request = new Request(url, { method, headers, body: bodyBuf });
    const response = await worker.fetch(request, {});

    const outHeaders = {};
    for (const [k, v] of response.headers.entries()) {
      outHeaders[k] = v;
    }

    if (response.status === 304 || method === 'HEAD') {
      res.writeHead(response.status, outHeaders);
      res.end();
      return;
    }

    const raw = Buffer.from(await response.arrayBuffer());
    if (raw.length > 0 && isCompressible(outHeaders['content-type'])) {
      const { body, encoding } = compressBody(raw, req.headers['accept-encoding']);
      if (encoding) {
        outHeaders['content-encoding'] = encoding;
      }
      outHeaders['content-length'] = String(body.length);
      res.writeHead(response.status, outHeaders);
      res.end(body);
    } else {
      outHeaders['content-length'] = String(raw.length);
      res.writeHead(response.status, outHeaders);
      res.end(raw);
    }
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(String(err && err.stack ? err.stack : err));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`about-buy local server listening on http://${HOST}:${PORT}`);
});
