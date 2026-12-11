import json
import statistics
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent
PORT = 8791
BASE_URL = f"http://127.0.0.1:{PORT}"

FIRESTORE_FULL_DOCS = {
    "documents": [
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/prodA0001",
            "fields": {
                "id": {"stringValue": "prodA0001"}, "t": {"stringValue": "produkt"}, "d": {"integerValue": "1765000006000"},
                "uid": {"stringValue": "uSeller1"}, "email": {"stringValue": "seller1@private.test"}, "authorName": {"stringValue": "Lukas"},
                "fJson": {"stringValue": json.dumps({
                    "name": "Siebträger Espressomaschine", "preis": "249,00", "kategorie": "Kaffee & Getränke", "zustand": "Neu",
                    "status": "Verfügbar", "lieferzeit": "2 Tage", "ort": "Berlin", "plz": "10115",
                    "beschreibung": "Hochwertige Espressomaschine mit Milchdüse.",
                    "media": [{"url": "/media/uSeller1/imgA0001", "type": "image/png", "name": "espresso.png"}]
                })}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/prodA0002",
            "fields": {
                "id": {"stringValue": "prodA0002"}, "t": {"stringValue": "produkt"}, "d": {"integerValue": "1765000005000"},
                "uid": {"stringValue": "uSeller2"}, "email": {"stringValue": "seller2@private.test"}, "authorName": {"stringValue": "Mia"},
                "fJson": {"stringValue": json.dumps({
                    "name": "USB-C Schnellladekabel 100W", "preis": "14,90", "kategorie": "Kabel & Elektronik", "zustand": "Neu",
                    "status": "Verfügbar", "lieferzeit": "1 Tag", "ort": "Hamburg", "plz": "20095",
                    "beschreibung": "Geflochtenes 2m Kabel für Laptop und Smartphone.",
                    "media": [{"url": "/media/uSeller2/imgA0002", "type": "image/png", "name": "cable.png"}]
                })}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/prodA0003",
            "fields": {
                "id": {"stringValue": "prodA0003"}, "t": {"stringValue": "produkt"}, "d": {"integerValue": "1765000004000"},
                "uid": {"stringValue": "uSeller1"}, "email": {"stringValue": "seller1@private.test"}, "authorName": {"stringValue": "Lukas"},
                "fJson": {"stringValue": json.dumps({
                    "name": "Bluetooth Kopfhörer ANC", "preis": "89,00", "kategorie": "Kabel & Elektronik", "zustand": "Sehr gut",
                    "status": "Verfügbar", "lieferzeit": "3 Tage", "ort": "München", "plz": "80331",
                    "beschreibung": "Aktive Geräuschunterdrückung, 40h Akku.",
                    "media": [{"url": "/media/uSeller1/imgA0003", "type": "image/png", "name": "headphones.png"}]
                })}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/prodA0004",
            "fields": {
                "id": {"stringValue": "prodA0004"}, "t": {"stringValue": "produkt"}, "d": {"integerValue": "1765000003000"},
                "uid": {"stringValue": "uSeller3"}, "email": {"stringValue": "seller3@private.test"}, "authorName": {"stringValue": "Jonas"},
                "fJson": {"stringValue": json.dumps({
                    "name": "Bürostuhl Ergonomisch", "preis": "179,00", "kategorie": "Büro & Papier", "zustand": "Gut",
                    "status": "Verfügbar", "lieferzeit": "2 Tage", "ort": "Köln", "plz": "50667",
                    "beschreibung": "Atmungsaktive Netzlehne und Lordosenstütze.",
                    "media": [{"url": "/media/uSeller3/imgA0004", "type": "image/png", "name": "chair.png"}]
                })}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/firmaB001",
            "fields": {
                "id": {"stringValue": "firmaB001"}, "t": {"stringValue": "firma"}, "d": {"integerValue": "1765000002500"},
                "uid": {"stringValue": "uFirm1"}, "email": {"stringValue": "firm1@private.test"}, "authorName": {"stringValue": "TechWerk"},
                "fJson": {"stringValue": json.dumps({"name": "TechWerk Berlin GmbH", "branche": "Computer & IT", "kategorie": "Computer", "ort": "Berlin", "plz": "10115", "beschreibung": "IT-Beratung und Reparatur."})}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/firmaB002",
            "fields": {
                "id": {"stringValue": "firmaB002"}, "t": {"stringValue": "firma"}, "d": {"integerValue": "1765000002000"},
                "uid": {"stringValue": "uFirm2"}, "email": {"stringValue": "firm2@private.test"}, "authorName": {"stringValue": "KaffeeHaus"},
                "fJson": {"stringValue": json.dumps({"name": "Rösterei Nord", "branche": "Kaffee", "kategorie": "Lebensmittel", "ort": "Hamburg", "plz": "20095", "beschreibung": "Frisch geröstete Bohnen."})}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/newsC0001",
            "fields": {
                "id": {"stringValue": "newsC0001"}, "t": {"stringValue": "news"}, "d": {"integerValue": "1765000001500"},
                "uid": {"stringValue": "uNews1"}, "email": {"stringValue": "news@private.test"}, "authorName": {"stringValue": "Redaktion"},
                "fJson": {"stringValue": json.dumps({"titel": "Neuer Wochenmarkt eröffnet", "kategorie": "Lokal", "ort": "Berlin", "text": "Jeden Samstag ab 8 Uhr."})}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/blogD0001",
            "fields": {
                "id": {"stringValue": "blogD0001"}, "t": {"stringValue": "blog"}, "d": {"integerValue": "1765000001000"},
                "uid": {"stringValue": "uBlog1"}, "email": {"stringValue": "blog@private.test"}, "authorName": {"stringValue": "Sarah"},
                "fJson": {"stringValue": json.dumps({"titel": "Tipps für nachhaltiges Einkaufen", "kategorie": "Tipps", "text": "Regional kaufen spart CO2."})}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/erfaE0001",
            "fields": {
                "id": {"stringValue": "erfaE0001"}, "t": {"stringValue": "erfahrung"}, "d": {"integerValue": "1765000000800"},
                "uid": {"stringValue": "uErf1"}, "email": {"stringValue": "erf@private.test"}, "authorName": {"stringValue": "Tom"},
                "fJson": {"stringValue": json.dumps({"firma": "TechWerk Berlin GmbH", "bewertung": "5", "text": "Super schneller Service!"})}
            }
        },
        {
            "name": "projects/zeta-dock-512508-b2/databases/(default)/documents/entries/warnF0001",
            "fields": {
                "id": {"stringValue": "warnF0001"}, "t": {"stringValue": "warnung"}, "d": {"integerValue": "1765000000500"},
                "uid": {"stringValue": "uWarn1"}, "email": {"stringValue": "warn@private.test"}, "authorName": {"stringValue": "Nina"},
                "fJson": {"stringValue": json.dumps({"betreff": "Vorsicht vor Fake-Shop", "firma": "FakeShop123", "schweregrad": "Hoch", "beschreibung": "Liefert keine Ware."})}
            }
        },
    ]
}


def start_server():
    proc = subprocess.Popen(
        ["node", str(REPO_ROOT / "tests" / "local_worker_server.mjs")],
        env={"PORT": str(PORT), "PATH": "/opt/nvm/versions/node/v22.23.5/bin:/usr/bin:/bin"},
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    line = proc.stdout.readline().strip()
    if not line.startswith("READY"):
        err = proc.stderr.read()
        proc.kill()
        raise RuntimeError(f"Server failed to start: {line} | {err}")
    return proc


def route_external(page):
    def handle_firestore(route):
        url = route.request.url
        if "/users/" in url:
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps({"fields": {"prefsJson": {"stringValue": json.dumps({"cart": [], "liked": [], "disliked": [], "merk": [], "lang": "de"})}}}),
            )
            return
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps(FIRESTORE_FULL_DOCS),
        )

    def handle_auth(route):
        route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps({"users": [{"localId": "uSeller1", "emailVerified": True, "email": "seller1@private.test", "displayName": "Lukas"}]}),
        )

    page.route("https://firestore.googleapis.com/**", handle_firestore)
    page.route("https://identitytoolkit.googleapis.com/**", handle_auth)
    page.route("https://securetoken.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps({"id_token": "tok123", "refresh_token": "ref123", "expires_in": "3600"})))
    page.route("https://fonts.googleapis.com/**", lambda r: r.abort())
    page.route("https://fonts.gstatic.com/**", lambda r: r.abort())


def run_all():
    server = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--no-sandbox"])

            # 1. Three clean cold loads + timing budgets + dependent fetches + deferred localStorage write
            catalog_starts = []
            cards_times = []
            images_times = []

            for run_idx in range(3):
                ctx = browser.new_context(viewport={"width": 1280, "height": 900})
                page = ctx.new_page()
                route_external(page)

                # Instrument localStorage.setItem('mb_cloud_cache', ...) and exact .card.abc mount time
                page.add_init_script("""
                    window.__abPerf = { cacheWriteAt: null, cardsRenderedAt: null, cacheWriteAfterRender: null };
                    const markCards = () => {
                      if (window.__abPerf.cardsRenderedAt === null && document.querySelectorAll('.card.abc').length > 0) {
                        window.__abPerf.cardsRenderedAt = performance.now();
                      }
                    };
                    new MutationObserver(markCards).observe(document, { childList: true, subtree: true });
                    const origSet = Storage.prototype.setItem;
                    Storage.prototype.setItem = function(k, v) {
                      if (k === 'mb_cloud_cache' && window.__abPerf.cacheWriteAt === null) {
                        window.__abPerf.cacheWriteAt = performance.now();
                        window.__abPerf.cacheWriteAfterRender = document.querySelectorAll('.card.abc').length > 0;
                      }
                      return origSet.apply(this, arguments);
                    };
                """)

                cat_resp_info = {}
                seen_reviews = []
                seen_cutout_labels = []

                def on_response(resp):
                    if "/api/catalog/initial" in resp.url:
                        cat_resp_info["status"] = resp.status
                        cat_resp_info["cache_control"] = resp.headers.get("cache-control", "")
                        cat_resp_info["content_encoding"] = resp.headers.get("content-encoding", "")
                        cat_resp_info["body"] = resp.json()
                    elif "/api/reviews" in resp.url:
                        seen_reviews.append(resp.status)
                    elif "/api/ai/cutout-labels" in resp.url:
                        seen_cutout_labels.append(resp.status)

                page.on("response", on_response)
                page.goto(BASE_URL + "/", wait_until="domcontentloaded")
                page.wait_for_selector(".card.abc", state="attached", timeout=5000)

                # Wait for product images to finish loading
                page.wait_for_function("""
                    () => {
                      const imgs = [...document.querySelectorAll('.card.abc img')];
                      return imgs.length >= 4 && imgs.every(i => i.complete && i.naturalWidth > 0);
                    }
                """, timeout=5000)

                # Wait for deferred mb_cloud_cache write and dependent calls
                page.wait_for_function("() => window.__abPerf.cacheWriteAt !== null", timeout=5000)
                perf_data = page.evaluate("""
                    () => {
                      const res = performance.getEntriesByType('resource');
                      const cat = res.find(r => r.name.includes('/api/catalog/initial'));
                      const imgs = res.filter(r => r.name.includes('/cutout/') || r.name.includes('/media/'));
                      const lastImgEnd = imgs.length ? Math.max(...imgs.map(r => r.responseEnd)) : performance.now();
                      return {
                        catStart: cat ? cat.startTime : null,
                        catDuration: cat ? cat.duration : null,
                        cardsMs: window.__abPerf.cardsRenderedAt,
                        imgsMs: lastImgEnd,
                        cacheWriteAfterRender: window.__abPerf.cacheWriteAfterRender,
                        cardCount: document.querySelectorAll('.card.abc').length,
                        ratingTexts: [...document.querySelectorAll('.card.abc .abcr')].map(e => e.textContent.trim()),
                      };
                    }
                """)
                cards_ms = perf_data["cardsMs"]
                imgs_ms = perf_data["imgsMs"]

                assert cat_resp_info.get("status") == 200, f"Expected 200, got {cat_resp_info}"
                assert "public, max-age=30, stale-while-revalidate=300" in cat_resp_info["cache_control"]
                assert cat_resp_info["content_encoding"] == "gzip", f"Expected gzip, got {cat_resp_info['content_encoding']}"
                entries = cat_resp_info["body"]["entries"]
                assert len(entries) == 4 and all(e["t"] == "produkt" for e in entries), "Only produkt entries allowed"
                assert all("email" not in e and "kontakt" not in e["f"] for e in entries), "No email or private kontakt allowed"
                assert perf_data["cacheWriteAfterRender"] is True, "mb_cloud_cache must be written after render()"
                assert perf_data["cardCount"] == 4
                assert len(seen_reviews) >= 1 and seen_reviews[0] == 200, "Dependent /api/reviews must fire"
                assert len(seen_cutout_labels) >= 1 and seen_cutout_labels[0] == 200, "Dependent /api/ai/cutout-labels must fire"

                catalog_starts.append(perf_data["catStart"])
                cards_times.append(cards_ms)
                images_times.append(imgs_ms)
                ctx.close()

            med_cat_start = statistics.median(catalog_starts)
            med_cards = statistics.median(cards_times)
            med_imgs = statistics.median(images_times)
            print(f"Cold medians (3 runs): catalog_start={med_cat_start:.1f}ms, cards={med_cards:.1f}ms, images={med_imgs:.1f}ms")
            assert med_cat_start < 220, f"catalog_start {med_cat_start}ms >= 220ms"
            assert med_cards < 550, f"cards_rendered {med_cards}ms >= 550ms"
            assert med_imgs < 800, f"images_complete {med_imgs}ms >= 800ms"

            # 2. Signed-in visitor: loadCloudEntries() must NOT block on slow loadUserPrefs() (1500ms)
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            route_external(page)
            page.add_init_script("""
                localStorage.setItem('ab_mail_lang', 'de');
                localStorage.setItem('mb_auth', JSON.stringify({
                  uid: 'uSeller1', email: 'seller1@private.test', displayName: 'Lukas',
                  idToken: 'tok123', refreshToken: 'ref123', exp: Date.now() + 3600000
                }));
                const origFetch = window.fetch.bind(window);
                window.fetch = function(input, init) {
                  const u = typeof input === 'string' ? input : (input && input.url) || '';
                  if (u.includes('firestore.googleapis.com') && u.includes('/users/')) {
                    return new Promise(res => setTimeout(() => res(origFetch(input, init)), 1500));
                  }
                  return origFetch(input, init);
                };
            """)
            t0 = time.monotonic()
            page.goto(BASE_URL + "/", wait_until="domcontentloaded")
            page.wait_for_selector(".card.abc", state="visible", timeout=1000)
            signed_in_cards_ms = (time.monotonic() - t0) * 1000
            print(f"Signed-in cards with 1500ms slow prefs: {signed_in_cards_ms:.1f}ms")
            assert signed_in_cards_ms < 1000, f"loadCloudEntries blocked on slow loadUserPrefs ({signed_in_cards_ms:.1f}ms)"
            ctx.close()

            # 3. Tab & rubric switching (Marktplatz, News, Erfahrungen, Blog, Warnungen) + Screenshots
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            route_external(page)
            page.add_init_script("localStorage.setItem('ab_mail_lang', 'de');")
            page.goto(BASE_URL + "/", wait_until="domcontentloaded")
            page.wait_for_selector(".card.abc", state="attached", timeout=5000)
            # Dismiss guest welcome language gate if shown
            if page.locator("#wl").is_visible():
                go_btn = page.locator("#wl button:has-text('Weiter'), #wl .wl-go, #wl button:has-text('Abbrechen')").first
                if go_btn.count() > 0:
                    go_btn.click(force=True)
                page.wait_for_selector("#wl", state="hidden", timeout=5000)
            page.wait_for_selector(".card.abc", state="visible", timeout=5000)
            page.wait_for_function("() => [...document.querySelectorAll('.card.abc .abcr')].some(e => e.textContent.includes('4,8') || e.textContent.includes('4.8'))", timeout=5000)
            page.screenshot(path="/tmp/shop-homepage.png", full_page=True)

            # Switch to Marktplatz (firma)
            page.click('#segtog .seg-btn[data-seg="markt"]')
            page.wait_for_selector(".fcard", state="visible", timeout=5000)
            firm_text = page.locator("#dirres").inner_text()
            assert "TechWerk Berlin GmbH" in firm_text and "Rösterei Nord" in firm_text, f"Missing firms: {firm_text}"
            page.screenshot(path="/tmp/marktplatz-view.png", full_page=False)

            # Switch back to Shop and test each rubric: news, blog, erfahrung, warnung
            page.click('#segtog .seg-btn[data-seg="shop"]')
            page.wait_for_selector('.shop-rubrics [data-rub="news"]', state="visible", timeout=5000)

            for rub, expected_text in [
                ("news", "Neuer Wochenmarkt eröffnet"),
                ("blog", "Tipps für nachhaltiges Einkaufen"),
                ("erfahrung", "Super schneller Service!"),
                ("warnung", "Vorsicht vor Fake-Shop"),
            ]:
                page.click(f'.shop-rubrics [data-rub="{rub}"]')
                page.wait_for_function(
                    "(txt) => document.querySelector('#view').innerText.includes(txt)",
                    arg=expected_text,
                    timeout=5000,
                )
                if rub == "news":
                    page.screenshot(path="/tmp/news-rubric-view.png", full_page=False)

            print("Tab & rubric switching verified: Marktplatz, News, Blog, Erfahrung, Warnung")
            ctx.close()

            # 4. Fallback on /api/catalog/initial HTTP 500
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            route_external(page)
            page.add_init_script("localStorage.setItem('ab_mail_lang', 'de');")
            page.route("**/api/catalog/initial", lambda r: r.fulfill(status=500, content_type="application/json", body='{"ok":false,"error":"simulated"}'))
            page_errors = []
            page.on("pageerror", lambda e: page_errors.append(str(e)))

            page.goto(BASE_URL + "/", wait_until="domcontentloaded")
            page.wait_for_selector(".card.abc", state="attached", timeout=5000)
            card_cnt = page.locator(".card.abc").count()
            assert card_cnt == 4, f"Expected 4 cards via Firestore fallback, got {card_cnt}"
            assert not page_errors, f"Unexpected page errors during fallback: {page_errors}"
            print("HTTP 500 fallback to Firestore REST verified with 0 page errors")
            ctx.close()

            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except subprocess.TimeoutExpired:
            server.kill()


if __name__ == "__main__":
    run_all()
    print("ALL PLAYWRIGHT E2E CHECKS PASSED")
