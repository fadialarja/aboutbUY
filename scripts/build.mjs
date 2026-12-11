#!/usr/bin/env node
/**
 * Build pipeline for about-buy.com:
 * Splits src/index.html into:
 *  - Thin HTML shell (index.html) with critical pre-paint style, boot script,
 *    locale manifest + early preload, __abFit, and external hashed assets.
 *  - Content-hashed stylesheet (assets/app.<hash>.css)
 *  - Content-hashed application script (assets/app.<hash>.js)
 *  - 22 content-hashed per-locale JSON dictionaries (assets/i18n/<lang>.<hash>.json)
 *  - Asset manifest (assets/manifest.json)
 *  - Cloudflare Worker asset module (workers/about-buy-web/assets.generated.js)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_HTML = path.join(ROOT, 'src', 'index.html');
const OUT_HTML = path.join(ROOT, 'index.html');
const ASSETS_DIR = path.join(ROOT, 'assets');
const I18N_DIR = path.join(ASSETS_DIR, 'i18n');
const WORKER_ASSETS = path.join(ROOT, 'workers', 'about-buy-web', 'assets.generated.js');

const WELCOME_KEYS = [
  'Willkommen bei about-buy.com',
  'Bitte wähle deine Sprache. Darin schicken wir dir z. B. die Bestätigungs-Mail für dein Konto. Du kannst sie später jederzeit über 🌐 ändern.',
  'Weiter mit {0} →',
  'Abbrechen ✕',
  'Impressum',
  'Willkommen – Sprache wählen',
  'Mail auf Indonesisch',
];

function contentHash(buf, len = 8) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, len);
}

function strongEtag(buf) {
  return '"' + crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16) + '"';
}

function mustIndexOf(haystack, needle, label) {
  const idx = haystack.indexOf(needle);
  if (idx < 0) {
    throw new Error(`Build anchor not found: ${label}`);
  }
  return idx;
}

function replaceExact(src, target, replacement, label) {
  const idx = src.indexOf(target);
  if (idx < 0) {
    throw new Error(`Exact replacement target not found: ${label}`);
  }
  if (src.indexOf(target, idx + 1) >= 0) {
    throw new Error(`Exact replacement target is not unique: ${label}`);
  }
  return src.slice(0, idx) + replacement + src.slice(idx + target.length);
}

function extractBetween(src, startMarker, endMarker, includeEnd, label) {
  const start = mustIndexOf(src, startMarker, `${label} (start)`);
  const endSearchFrom = start + startMarker.length;
  const end = src.indexOf(endMarker, endSearchFrom);
  if (end < 0) {
    throw new Error(`Build anchor not found: ${label} (end)`);
  }
  const stop = includeEnd ? end + endMarker.length : end;
  return { start, end: stop, text: src.slice(start, stop) };
}

export function extractDictionariesFromSource(html) {
  const mainScriptMarker = '\n<script>\nconst $=s=>document.querySelector(s);';
  const scriptStartIdx = mustIndexOf(html, mainScriptMarker, 'main script start');
  const scriptBodyStart = scriptStartIdx + '\n<script>\n'.length;
  const scriptEndIdx = mustIndexOf(html, '\n</script></body></html>', 'main script end');
  const js = html.slice(scriptBodyStart, scriptEndIdx);

  // Locate all 8 inline translation sources in exact execution order:
  // 1 & 2. I18N declaration + main patch IIFEs (up to const RTL_LANGS)
  const b12 = extractBetween(
    js,
    'const I18N={',
    "\nconst RTL_LANGS=['ar','ur','fa'];",
    false,
    'I18N + main patch IIFEs',
  );

  // 3. PWT password-toggle translations
  const b3 = extractBetween(
    js,
    '  const PWT={',
    "I18N[k]['Passwort verbergen']=PWT[k][1]}",
    true,
    'PWT patch',
  );

  // 4. Reviews patch IIFE
  const b4 = extractBetween(
    js,
    '(()=>{try{const K=["Bewertungen",',
    "I18N[l][k]=T[l][i]})}}catch(_){}})();",
    true,
    'reviews patch',
  );

  // 5. AB_STUDIO_I18N + merge IIFE
  const b5 = extractBetween(
    js,
    'var AB_STUDIO_I18N={',
    "I18N[L][k]=AB_STUDIO_I18N[L][k]}}}catch(_){}})();",
    true,
    'AB_STUDIO_I18N',
  );

  // 6. Studio background patch IIFE
  const b6 = extractBetween(
    js,
    '(function(){try{const T={en:["Background is being separated…"',
    "I18N[l][k]=T[l][i]})}}catch(_){}})();",
    true,
    'studio background patch',
  );

  // 7. Studio chat patch IIFE
  const b7 = extractBetween(
    js,
    '(function(){try{const T={\n en:["Turn read-aloud on"',
    "I18N[l][k]=T[l][i]})}}catch(_){}})();",
    true,
    'studio chat patch',
  );

  // 8. ABVS_I18N + abVsRegisterI18n
  const b8 = extractBetween(
    js,
    '  const ABVS_I18N = {',
    '  function abVsRegisterI18n(){',
    false,
    'ABVS_I18N object',
  );
  const b8Fn = extractBetween(
    js,
    '  function abVsRegisterI18n(){',
    '    }catch(_){}\n  }',
    true,
    'abVsRegisterI18n function',
  );

  const evalSource = [
    b12.text.replace(/^const I18N=/, 'var I18N='),
    '(function(){' + b3.text + '})();',
    b4.text,
    b5.text,
    b6.text,
    b7.text,
    '(function(){' + b8.text + '\n' + b8Fn.text + '\nabVsRegisterI18n();})();',
  ].join('\n');

  const sandbox = {};
  vm.runInNewContext(evalSource, sandbox, { timeout: 5000 });
  if (!sandbox.I18N || typeof sandbox.I18N !== 'object') {
    throw new Error('Failed to evaluate merged I18N dictionaries');
  }

  return {
    dictionaries: sandbox.I18N,
    blocks: { b12, b3, b4, b5, b6, b7, b8, b8Fn },
    js,
    scriptStartIdx,
    scriptEndIdx,
  };
}

function buildCompactWelcomeCode(dictionaries) {
  const langs = Object.keys(dictionaries);
  const data = {};
  for (const l of langs) {
    data[l] = WELCOME_KEYS.map((k) => (k in dictionaries[l] ? dictionaries[l][k] : ''));
  }
  return [
    `const WELCOME_KEYS=${JSON.stringify(WELCOME_KEYS)};`,
    `const WELCOME_DATA=${JSON.stringify(data)};`,
    `const WELCOME_I18N={};`,
    `for(const _wl in WELCOME_DATA){const _m={};WELCOME_KEYS.forEach((_k,_i)=>{if(WELCOME_DATA[_wl][_i])_m[_k]=WELCOME_DATA[_wl][_i]});WELCOME_I18N[_wl]=_m;}`,
  ].join('\n');
}

export function build() {
  const srcHtml = fs.readFileSync(SRC_HTML, 'utf8');

  // 1. Split head and body
  const headEndIdx = mustIndexOf(srcHtml, '</head><body>', 'head/body boundary');
  const headPart = srcHtml.slice(0, headEndIdx);
  const afterHead = srcHtml.slice(headEndIdx + '</head><body>'.length);

  // Extract all <style> blocks in <head>; keep #1 (critical pre-paint 293 B), move #2..#7 to CSS bundle
  const styleRe = /<style([^>]*)>([\s\S]*?)<\/style>/g;
  const styles = [];
  let m;
  while ((m = styleRe.exec(headPart)) !== null) {
    styles.push({ full: m[0], attrs: m[1], css: m[2], index: m.index });
  }
  if (styles.length !== 7) {
    throw new Error(`Expected 7 inline <style> blocks in <head>, found ${styles.length}`);
  }
  if (!styles[0].css.includes('html.i18n-wait body{visibility:hidden}')) {
    throw new Error('First <style> block is not the expected critical pre-paint style');
  }

  const extractedCss = styles
    .slice(1)
    .map((s) => s.css.trim())
    .join('\n\n') + '\n';
  const cssHash = contentHash(Buffer.from(extractedCss, 'utf8'));
  const cssRelPath = `/assets/app.${cssHash}.css`;

  // Remove extracted <style> blocks (#2..#7) from headPart
  let thinHead = headPart;
  for (let i = styles.length - 1; i >= 1; i--) {
    const st = styles[i];
    thinHead = thinHead.slice(0, st.index) + thinHead.slice(st.index + st.full.length);
  }
  // Clean up any leftover blank lines right before </head>
  thinHead = thinHead.replace(/\n{2,}/g, '\n').trimEnd();
  // Strip verbose comment and indentation from inline __abFit script while preserving exact behavior
  thinHead = thinHead.replace(/\/\* Handy-Desktop-Modus:[^*]*\*\/\n?/, '');
  thinHead = thinHead.replace(/\n[ \t]+/g, '\n');

  // 2. Extract and merge all 8 i18n sources into 22 per-locale JSON files
  const { dictionaries, blocks, js, scriptStartIdx } = extractDictionariesFromSource(srcHtml);
  const langCodes = Object.keys(dictionaries);
  const i18nFiles = {}; // dc -> { relPath, json, hash, etag }
  const i18nManifest = {}; // dc -> '/assets/i18n/<dc>.<hash>.json'

  for (const dc of langCodes) {
    const json = JSON.stringify(dictionaries[dc]);
    const buf = Buffer.from(json, 'utf8');
    const hash = contentHash(buf);
    const relPath = `/assets/i18n/${dc}.${hash}.json`;
    i18nFiles[dc] = { relPath, json, hash, etag: strongEtag(buf), bytes: buf.byteLength };
    i18nManifest[dc] = relPath;
  }

  // 3. Transform application JS:
  // Remove the 8 inline i18n blocks (splice from end to start so offsets stay valid)
  const welcomeCode = buildCompactWelcomeCode(dictionaries);
  const replacements = [
    {
      start: blocks.b12.start,
      end: blocks.b12.end,
      text: `const I18N=window.I18N={};\nconst I18N_PENDING={};\n${welcomeCode}`,
    },
    {
      start: blocks.b3.start,
      end: blocks.b3.end,
      text: '',
    },
    {
      start: blocks.b4.start,
      end: blocks.b4.end,
      text: '',
    },
    {
      start: blocks.b5.start,
      end: blocks.b5.end,
      text: '',
    },
    {
      start: blocks.b6.start,
      end: blocks.b6.end,
      text: '',
    },
    {
      start: blocks.b7.start,
      end: blocks.b7.end,
      text: '',
    },
    {
      start: blocks.b8.start,
      end: blocks.b8Fn.end,
      text: '  function abVsRegisterI18n(){}',
    },
  ].sort((a, b) => b.start - a.start);

  let appJs = js;
  for (const r of replacements) {
    appJs = appJs.slice(0, r.start) + r.text + appJs.slice(r.end);
  }

  // Replace applyLang(code) with async-safe lazy loader
  const oldApplyLang = `function applyLang(code){
  const dc=dictCode(code||'de');uiLang=I18N[dc]?dc:'de';
  uiDict=uiLang==='de'?null:I18N[uiLang];uiPats=uiDict?buildPats(uiDict):[];
  const h=document.documentElement;h.lang=code||'de';h.dir=RTL_LANGS.includes(uiLang)?'rtl':'ltr';
  document.title=tr('Shop & Marktplatz')+' – about-buy.com';
  h.style.setProperty('--droptxt',JSON.stringify(tr('Bild oder Video hier ablegen')));h.style.setProperty('--abseen-label',JSON.stringify(tr('Angesehen')));
  trTree(document.body);trWelcomeTiles();refreshLangLine&&refreshLangLine();
  if(!trObs){trObs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trEl(m.target);else m.addedNodes.forEach(trTree)}});
    trObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTRS})}
  h.classList.remove('i18n-wait');
}`;

  const newApplyLang = `let _abLangSeq=0;
function _abLoadLocale(dc){
  if(!dc||dc==='de')return Promise.resolve(null);
  if(I18N[dc])return Promise.resolve(I18N[dc]);
  if(I18N_PENDING[dc])return I18N_PENDING[dc];
  const pre=window.__AB_I18N_PRELOAD;
  if(pre&&pre.dc===dc&&pre.promise){
    const p=pre.promise.then(d=>{
      if(d&&typeof d==='object')I18N[dc]=d;
      delete I18N_PENDING[dc];
      return I18N[dc]||null;
    },()=>{delete I18N_PENDING[dc];return null});
    I18N_PENDING[dc]=p;
    return p;
  }
  const mf=window.__AB_I18N_MANIFEST||{};
  const url=mf[dc];
  if(!url)return Promise.resolve(null);
  const ctrl=typeof AbortController==='function'?new AbortController():null;
  const tid=ctrl?setTimeout(()=>{try{ctrl.abort()}catch(_){}},2400):null;
  const p=fetch(url,{credentials:'same-origin',signal:ctrl?ctrl.signal:undefined})
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(tid)clearTimeout(tid);if(d&&typeof d==='object')I18N[dc]=d;delete I18N_PENDING[dc];return I18N[dc]||null})
    .catch(()=>{if(tid)clearTimeout(tid);delete I18N_PENDING[dc];return null});
  I18N_PENDING[dc]=p;
  return p;
}
function _abCommitLang(rawCode,dc){
  uiLang=(dc&&dc!=='de'&&I18N[dc])?dc:'de';
  uiDict=uiLang==='de'?null:I18N[uiLang];uiPats=uiDict?buildPats(uiDict):[];
  const h=document.documentElement;h.lang=uiLang==='de'?'de':(rawCode||'de');h.dir=RTL_LANGS.includes(uiLang)?'rtl':'ltr';
  document.title=tr('Shop & Marktplatz')+' – about-buy.com';
  h.style.setProperty('--droptxt',JSON.stringify(tr('Bild oder Video hier ablegen')));h.style.setProperty('--abseen-label',JSON.stringify(tr('Angesehen')));
  trTree(document.body);trWelcomeTiles();refreshLangLine&&refreshLangLine();
  if(!trObs){trObs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trEl(m.target);else m.addedNodes.forEach(trTree)}});
    trObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTRS})}
  h.classList.remove('i18n-wait');
  return uiLang;
}
function applyLang(code){
  const seq=++_abLangSeq;
  const raw=code||'de';
  const dc=dictCode(raw);
  const mf=window.__AB_I18N_MANIFEST||{};
  if(dc==='de'||I18N[dc]||!mf[dc]){
    return _abCommitLang(raw,dc);
  }
  return _abLoadLocale(dc).then(()=>{
    if(seq!==_abLangSeq)return uiLang;
    return _abCommitLang(raw,dc);
  });
}`;

  appJs = replaceExact(appJs, oldApplyLang, newApplyLang, 'applyLang');

  // Update wtr() in _showWelcome0 to use WELCOME_I18N fallback
  const oldWtr = `  const wtr=(c,t)=>{if(dictCode(c)==='de')return t;const d=I18N[dictCode(c)];if(d&&(t in d))return d[t];const en=I18N&&I18N.en;return en&&(t in en)?en[t]:t};`;
  const newWtr = `  const wtr=(c,t)=>{const dc=dictCode(c);if(dc==='de')return t;const d=I18N[dc]||WELCOME_I18N[dc];if(d&&(t in d))return d[t];const en=(I18N&&I18N.en)||(WELCOME_I18N&&WELCOME_I18N.en);return en&&(t in en)?en[t]:t};`;
  appJs = replaceExact(appJs, oldWtr, newWtr, 'wtr in _showWelcome0');

  // Make close() in _showWelcome0 re-render auth bar if applyLang resolves async
  const oldCloseApply = `document.documentElement.classList.remove('wl-gate');applyLang(mailLocale());renderAuthBar();if(save){try{render()}catch(_){}}`;
  const newCloseApply = `document.documentElement.classList.remove('wl-gate');const _alr=applyLang(mailLocale());renderAuthBar();if(save){try{render()}catch(_){}}if(_alr&&typeof _alr.then==='function')_alr.then(()=>{try{renderAuthBar()}catch(_){}})`;
  appJs = replaceExact(appJs, oldCloseApply, newCloseApply, 'close applyLang in _showWelcome0');

  // Update the 3 downstream applyLang wrappers to be async-safe and chain initial boot promise
  const oldWrap1 = `  const _al=applyLang;applyLang=function(){const r=_al.apply(this,arguments);if(curUser&&uiLang)nfSyncSoon();return r};`;
  const newWrap1 = `  const _al=applyLang;applyLang=function(){const r=_al.apply(this,arguments);const done=()=>{if(curUser&&uiLang)nfSyncSoon()};if(r&&typeof r.then==='function')return r.then(v=>{done();return v});done();return r};`;
  appJs = replaceExact(appJs, oldWrap1, newWrap1, 'applyLang wrapper 1 (nfSyncSoon)');

  const oldInitApply = `if(curUser)setTimeout(abIpCheck,600);\napplyLang(mailLocale());`;
  const newInitApply = `if(curUser)setTimeout(abIpCheck,600);\nwindow.__abInitLangP=applyLang(mailLocale());`;
  appJs = replaceExact(appJs, oldInitApply, newInitApply, 'initial boot applyLang');

  const oldWrap2 = `;(function(){const _al=applyLang;applyLang=function(){const r=_al.apply(this,arguments);try{abDaysRefresh()}catch(e){}return r}})();`;
  const newWrap2 = `;(function(){const _al=applyLang;const done=()=>{try{abDaysRefresh()}catch(e){}};applyLang=function(){const r=_al.apply(this,arguments);if(r&&typeof r.then==='function')return r.then(v=>{done();return v});done();return r};if(window.__abInitLangP&&typeof window.__abInitLangP.then==='function')window.__abInitLangP.then(done)})();`;
  appJs = replaceExact(appJs, oldWrap2, newWrap2, 'applyLang wrapper 2 (abDaysRefresh)');

  const oldWrap3 = `    if(typeof applyLang==='function' && !applyLang._abvs3){
      const _al = applyLang;
      const wrapped = function(){
        const r = _al.apply(this, arguments);
        try{ abVsRegisterI18n(); paintAll(); }catch(_){}
        return r;
      };
      wrapped._abvs3 = true;
      applyLang = wrapped;
    }`;
  const newWrap3 = `    if(typeof applyLang==='function' && !applyLang._abvs3){
      const _al = applyLang;
      const done = function(){ try{ paintAll(); }catch(_){} };
      const wrapped = function(){
        const r = _al.apply(this, arguments);
        if(r && typeof r.then==='function') return r.then(function(v){ done(); return v; });
        done();
        return r;
      };
      wrapped._abvs3 = true;
      applyLang = wrapped;
      if(window.__abInitLangP && typeof window.__abInitLangP.then==='function') window.__abInitLangP.then(done);
    }`;
  appJs = replaceExact(appJs, oldWrap3, newWrap3, 'applyLang wrapper 3 (abVs3)');

  const jsBuf = Buffer.from(appJs, 'utf8');
  const jsHash = contentHash(jsBuf);
  const jsRelPath = `/assets/app.${jsHash}.js`;

  // 4. Inject static i18n manifest + early preload into the head boot script
  const manifestScript = `<script>window.__AB_I18N_MANIFEST=${JSON.stringify(i18nManifest)};</script>`;
  const oldI18nWaitSnippet = `if(_l&&_l!=='de'){_h.classList.add('i18n-wait');setTimeout(function(){_h.classList.remove('i18n-wait')},2500)}`;
  const newI18nWaitSnippet =
    `if(_l&&_l!=='de'){_h.classList.add('i18n-wait');setTimeout(function(){_h.classList.remove('i18n-wait')},2500);` +
    `var _dc=({'zh-CN':'zh','pt-BR':'pt'})[_l]||_l,_u=window.__AB_I18N_MANIFEST&&window.__AB_I18N_MANIFEST[_dc];` +
    `if(_u){var _pl=document.createElement('link');_pl.rel='preload';_pl.as='fetch';_pl.href=_u;_pl.crossOrigin='anonymous';document.head.appendChild(_pl);` +
    `window.__AB_I18N_PRELOAD={dc:_dc,promise:fetch(_u,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}}}`;

  thinHead = replaceExact(thinHead, '<script>var _h=document.documentElement;', `${manifestScript}<script>var _h=document.documentElement;`, 'manifest injection');
  thinHead = replaceExact(thinHead, oldI18nWaitSnippet, newI18nWaitSnippet, 'early i18n preload injection');

  // Add stylesheet link and deferred app script to <head>
  const assetLinks = `\n<link rel="stylesheet" href="${cssRelPath}">\n<script defer src="${jsRelPath}"></script>`;

  // Extract body markup (between </head><body> and the main <script>)
  const bodyMarkupEnd = scriptStartIdx - (headEndIdx + '</head><body>'.length);
  const bodyMarkup = afterHead.slice(0, bodyMarkupEnd);

  const thinHtml = `${thinHead}${assetLinks}\n</head><body>${bodyMarkup}\n</body></html>\n`;
  const htmlBuf = Buffer.from(thinHtml, 'utf8');
  const htmlEtag = strongEtag(htmlBuf);

  // 5. Write outputs (cleaning previous hashed artifacts first)
  fs.mkdirSync(I18N_DIR, { recursive: true });
  for (const f of fs.readdirSync(ASSETS_DIR)) {
    if (/^app\.[a-f0-9]+\.(css|js)$/.test(f)) {
      fs.unlinkSync(path.join(ASSETS_DIR, f));
    }
  }
  for (const f of fs.readdirSync(I18N_DIR)) {
    if (/\.json$/.test(f)) {
      fs.unlinkSync(path.join(I18N_DIR, f));
    }
  }

  fs.writeFileSync(OUT_HTML, htmlBuf);
  fs.writeFileSync(path.join(ASSETS_DIR, `app.${cssHash}.css`), extractedCss, 'utf8');
  fs.writeFileSync(path.join(ASSETS_DIR, `app.${jsHash}.js`), jsBuf);

  for (const dc of langCodes) {
    const info = i18nFiles[dc];
    fs.writeFileSync(path.join(I18N_DIR, `${dc}.${info.hash}.json`), info.json, 'utf8');
  }

  const manifest = {
    html: {
      path: '/index.html',
      bytes: htmlBuf.byteLength,
      etag: htmlEtag,
    },
    css: {
      path: cssRelPath,
      hash: cssHash,
      bytes: Buffer.byteLength(extractedCss, 'utf8'),
      etag: strongEtag(Buffer.from(extractedCss, 'utf8')),
    },
    js: {
      path: jsRelPath,
      hash: jsHash,
      bytes: jsBuf.byteLength,
      etag: strongEtag(jsBuf),
    },
    i18n: i18nManifest,
    i18nMeta: Object.fromEntries(
      langCodes.map((dc) => [dc, { path: i18nFiles[dc].relPath, hash: i18nFiles[dc].hash, bytes: i18nFiles[dc].bytes, etag: i18nFiles[dc].etag }]),
    ),
  };
  fs.writeFileSync(path.join(ASSETS_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  // 6. Generate Cloudflare Worker asset module (workers/about-buy-web/assets.generated.js)
  const workerAssetsObj = {
    [cssRelPath]: {
      contentType: 'text/css; charset=utf-8',
      etag: manifest.css.etag,
      body: extractedCss,
    },
    [jsRelPath]: {
      contentType: 'application/javascript; charset=utf-8',
      etag: manifest.js.etag,
      body: appJs,
    },
  };
  for (const dc of langCodes) {
    const info = i18nFiles[dc];
    workerAssetsObj[info.relPath] = {
      contentType: 'application/json; charset=utf-8',
      etag: info.etag,
      body: info.json,
    };
  }

  const workerModule = [
    '// Auto-generated by scripts/build.mjs — do not edit manually.',
    `export const HTML = ${JSON.stringify(thinHtml)};`,
    `export const HTML_ETAG = ${JSON.stringify(htmlEtag)};`,
    `export const ASSETS = ${JSON.stringify(workerAssetsObj)};`,
    '',
  ].join('\n');
  fs.mkdirSync(path.dirname(WORKER_ASSETS), { recursive: true });
  fs.writeFileSync(WORKER_ASSETS, workerModule, 'utf8');

  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = build();
  const i18nTotal = Object.values(manifest.i18nMeta).reduce((s, x) => s + x.bytes, 0);
  console.log('Build complete:');
  console.log(`  index.html : ${manifest.html.bytes} B (ETag ${manifest.html.etag})`);
  console.log(`  ${manifest.css.path} : ${manifest.css.bytes} B`);
  console.log(`  ${manifest.js.path} : ${manifest.js.bytes} B`);
  console.log(`  i18n JSON  : ${Object.keys(manifest.i18n).length} files (${i18nTotal} B total)`);
}
