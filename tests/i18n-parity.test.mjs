import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { extractDictionariesFromSource } from '../scripts/build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('all 22 generated locale JSON files match the runtime I18N snapshot (738 en keys, 14,419 total entries)', () => {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');
  const { dictionaries: expected } = extractDictionariesFromSource(srcHtml);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'manifest.json'), 'utf8'));

  const expectedLangs = Object.keys(expected).sort();
  const actualLangs = Object.keys(manifest.i18n).sort();
  assert.equal(expectedLangs.length, 22, 'Expected 22 target languages in runtime snapshot');
  assert.deepEqual(actualLangs, expectedLangs, 'Generated locale list must match runtime snapshot');

  let totalEntries = 0;
  for (const lang of expectedLangs) {
    const relPath = manifest.i18n[lang];
    assert.match(relPath, new RegExp(`^/assets/i18n/${lang}\\.[a-f0-9]{8,10}\\.json$`));
    const filePath = path.join(ROOT, relPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing generated locale file: ${relPath}`);

    const actualDict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const expectedDict = expected[lang];

    const actualKeys = Object.keys(actualDict);
    const expectedKeys = Object.keys(expectedDict);
    assert.equal(
      actualKeys.length,
      expectedKeys.length,
      `Key count mismatch for ${lang}: got ${actualKeys.length}, expected ${expectedKeys.length}`,
    );
    assert.deepStrictEqual(
      actualDict,
      { ...expectedDict },
      `Dictionary content mismatch for locale ${lang}`,
    );
    totalEntries += actualKeys.length;
  }

  assert.equal(Object.keys(expected.en).length, 738, 'Expected exactly 738 English keys');
  assert.equal(totalEntries, 14419, 'Expected exactly 14,419 total entries across all 22 languages');
});

test('compact WELCOME_I18N in app.<hash>.js matches all 6 welcome strings + MAIL_NOTE across all 22 languages', () => {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');
  const { dictionaries: expected } = extractDictionariesFromSource(srcHtml);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'manifest.json'), 'utf8'));
  const appJs = fs.readFileSync(path.join(ROOT, manifest.js.path.replace(/^\//, '')), 'utf8');

  const start = appJs.indexOf('const WELCOME_KEYS=');
  assert.ok(start >= 0, 'WELCOME_KEYS must be present in app.<hash>.js');
  const end = appJs.indexOf('WELCOME_I18N[_wl]=_m;}', start);
  assert.ok(end > start, 'WELCOME_I18N builder loop must be present in app.<hash>.js');
  const snippet = appJs.slice(start, end + 'WELCOME_I18N[_wl]=_m;}'.length) + '\nglobalThis.__W = WELCOME_I18N;';

  const sandbox = {};
  vm.runInNewContext(snippet, sandbox);
  const welcomeMap = sandbox.__W;
  assert.ok(welcomeMap && typeof welcomeMap === 'object');

  const requiredKeys = [
    'Willkommen bei about-buy.com',
    'Bitte wähle deine Sprache. Darin schicken wir dir z. B. die Bestätigungs-Mail für dein Konto. Du kannst sie später jederzeit über 🌐 ändern.',
    'Weiter mit {0} →',
    'Abbrechen ✕',
    'Impressum',
    'Willkommen – Sprache wählen',
    'Mail auf Indonesisch',
  ];

  for (const lang of Object.keys(expected)) {
    assert.ok(welcomeMap[lang], `WELCOME_I18N missing language ${lang}`);
    for (const k of requiredKeys) {
      assert.equal(
        welcomeMap[lang][k],
        expected[lang][k],
        `WELCOME_I18N mismatch for ${lang} / ${k}`,
      );
    }
  }
});
