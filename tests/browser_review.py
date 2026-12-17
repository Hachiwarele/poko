"""Poko browser regression. Run against a static server with Playwright for Python."""

import argparse
from base64 import b64decode
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

STORAGE = "poko-collection-v1"
PIXEL = ("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2j"
         "AAAALUlEQVR4nGPMWdXMQEvARFPTRy0YtWDUglELRi0YtWDUglELRi0YtWDUAioCAO0jAdlYEUsTAAAAAElFTkSuQmCC")
FIXTURE = {
    "done": {"pokemon:フシギダネ": 1720000000100, "habitat:緑の草むら": 1720000000100,
             "accessory:custom:123": 1720000000100},
    "photos": {"accessory:custom:123": PIXEL},
    "custom": [{"id": "accessory:custom:123", "c": "accessory", "name": "テストの飾り",
                "sub": "持ち込み記録", "icon": "🎀", "source": "https://example.com/"}],
    "stock": {"mountainflowers": 12, "duckweed": 0},
    "targets": {"フシギソウ": True},
    "plan": {"ゆうがな花畑": True, "うきうきな水たまり": True},
    "groups": {"本編": True, "イベント": True, "DLC1": True, "DLC2": False},
}

# Serialize game data and representative planner / search outputs before and after.
SNAPSHOT = """() => {
    const routes = [];
    for (const mode of ['cost', 'few']) {
      routeMode = mode;
      for (const context of [{}, {area:'パサパサこうやの街', time:'朝', weather:'晴れ'},
         {area:'ブクブクうみぞこの街', time:'夜', weather:'雨'}, {weather:'雪'}]) {
        routeContext = {area:'', time:'', weather:'', ...context};
        routes.push(optimizedRoute());
      }
    }
    routeContext = {area:'', time:'', weather:''};
    routeMode = 'cost';
    const searches = ['フシギダネ', 'ふしぎ', '木かげ', 'Table', '花', 'みず'];
    const search = searches.flatMap(term => Object.keys(cat).concat('all').map(c => {
      searchCategory = c;
      $('globalQuery').value = term;
      globalResults();
      return [...$('globalResults').querySelectorAll('[data-global-result]')].map(b=>b.dataset.globalResult);
    }));
    return {seed, pokemonCatalog, habitatCatalog, materialCatalog, pokemonHabitats,
      encounterData, habitatRecipes, specialNotes, rankings:ranking(), shopping:shopping(), routes, search,
      imageReferences:all().map(x=>[x.id, x.source, externalImage(x)])};
}"""


def seed(page, url, record):
    page.goto(url, wait_until="domcontentloaded")
    page.evaluate("([k, v]) => localStorage.setItem(k, JSON.stringify(v))", [STORAGE, record])
    page.reload(wait_until="domcontentloaded")


def saved(page):
    return page.evaluate("k => JSON.parse(localStorage.getItem(k))", STORAGE)


def run(args, pw):
    browser = (pw.webkit.launch() if args.engine == "webkit" else
               pw.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"]))
    device = {**pw.devices["iPhone 13"], "reduced_motion": "reduce", "accept_downloads": True}
    if args.proxy:
        device["proxy"] = {"server": args.proxy, "bypass": "127.0.0.1,localhost"}
    context = browser.new_context(**device)
    page = context.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    args.output.mkdir(parents=True, exist_ok=True)

    def shot(name):
        assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth"), name
        page.evaluate("""async () => {
          const images = Array.from(document.images).filter(img => {
            const box = img.getBoundingClientRect();
            return box.height && box.bottom > 0 && box.top < innerHeight;
          });
          await Promise.race([Promise.allSettled(images.map(img => img.decode())), new Promise(r => setTimeout(r, 1800))]);
        }""")
        page.screenshot(path=args.output / f"{name}.jpg", type="jpeg", quality=86, animations="disabled")
        print("PASS", name, flush=True)

    def nav(name):
        page.locator(f'#nav [data-nav="{name}"]').click()

    def close():
        page.locator('[data-close="materialDetails"]').click()

    def catalog_search(text):
        page.locator("#search").fill(text)

    seed(page, args.url, FIXTURE)
    expect(page.locator(".hero")).to_be_visible()
    assert saved(page) == FIXTURE
    if args.baseline:
        baseline = context.new_page()
        seed(baseline, args.baseline, FIXTURE)
        left = baseline.evaluate(SNAPSHOT)
        right = page.evaluate(SNAPSHOT)
        for key, value in left.items():
            assert value == right[key], key
        baseline.close()
        print("PASS baseline data, references, rankings, shopping, eight routes and 30 searches", flush=True)

    shot("01-home")
    nav("pokemon")
    expect(page.locator('[data-toggle="pokemon:フシギダネ"]')).to_have_attribute("aria-pressed", "true")
    shot("02-pokemon")
    page.locator(".advanced-filters summary").click()
    dlc = page.locator('[data-group="DLC2"]')
    expect(dlc).not_to_be_checked()
    dlc.check()
    assert saved(page)["groups"]["DLC2"]
    dlc.uncheck()
    page.locator(".advanced-filters summary").click()
    catalog_search("ふしぎ")
    page.locator('[data-entry="pokemon:フシギソウ"]').click()
    expect(page.locator('button[data-target="フシギソウ"]')).to_have_attribute("aria-pressed", "true")
    page.locator("#materialDetails summary").first.click()
    expect(page.locator(".encchips").first).to_be_visible()
    shot("03-pokemon-detail")
    page.get_by_role("button", name="生息地の詳細").first.click()
    page.locator("[data-detail-back]").click()
    expect(page.locator("#materialDetails details[open]")).to_have_count(1)
    close()
    expect(page.locator("#search")).to_have_value("ふしぎ")

    page.locator(".collection-filter-row [data-bulk]").click()
    page.locator('.tile-check[data-select="pokemon:フシギソウ"]').click()
    page.locator('.tile-check[data-select="pokemon:フシギバナ"]').click()
    shot("04-multi-select")
    page.locator("[data-applybulk]").click()
    assert all(saved(page)["done"].get(f"pokemon:{name}") for name in ("フシギソウ", "フシギバナ"))
    catalog_search("")
    y = page.locator(".tile").nth(12).evaluate("el => {el.scrollIntoView();return scrollY}")
    nav("habitat")
    nav("pokemon")
    assert abs(page.evaluate("scrollY") - y) < 48
    nav("habitat")
    shot("05-habitats")
    catalog_search("うきうきな水たまり")
    page.locator('[data-entry="habitat:うきうきな水たまり"]').click()
    expect(page.locator('#materialDetails [data-plan]')).to_have_attribute("aria-pressed", "true")
    field = page.locator('#materialDetails [data-stock="duckweed"]')
    expect(field).to_have_value("0")
    field.fill("6")
    field.press("Enter")
    assert saved(page)["stock"]["duckweed"] == 6
    expect(page.locator("#materialDetails .reqline").filter(has=page.locator('[data-stock="duckweed"]'))).to_contain_text("準備済み")
    shot("06-habitat-detail")
    condition = page.locator('#materialDetails [data-condition="water"]')
    condition.click()
    assert saved(page)["done"]["material:みず"]
    condition.click()
    assert "material:みず" not in saved(page)["done"]
    close()
    nav("accessory")
    shot("07-accessories")
    catalog_search("テストの飾り")
    expect(page.locator(".tile img")).to_have_attribute("src", PIXEL)
    expect(page.locator(".tile-check")).to_have_attribute("aria-pressed", "true")
    page.locator(".tile-main").click()
    expect(page.locator("#detailTitle")).to_have_text("テストの飾り")
    close()
    page.locator("#addBtn").click()
    page.locator("#newName").fill("追加の飾り")
    page.locator("#newSub").fill("ブラウザ回帰テスト")
    page.locator("#addForm button.primary").click()
    catalog_search("追加の飾り")
    with page.expect_file_chooser() as photo:
        page.locator("[data-image]").click()
    photo.value.set_files({"name": "garden.png", "mimeType": "image/png", "buffer": b64decode(PIXEL.split(",")[1])})
    expect(page.locator(".tile img")).to_have_count(1)
    page.locator(".tile-check").click()
    assert any(k.startswith("accessory:custom:") and k != "accessory:custom:123" for k in saved(page)["done"])

    nav("material")
    shot("08-items")
    catalog_search("うきくさ")
    stock = page.locator('[data-stock="duckweed"]')
    expect(stock).to_have_value("6")
    stock.fill("8")
    # A change caused by tapping the adjacent detail control must not swallow its click.
    page.locator('.tile').filter(has=stock).locator(".tile-main").click()
    expect(page.locator("#detailTitle")).to_be_visible()
    assert saved(page)["stock"]["duckweed"] == 8
    close()

    page.locator(".headtools [data-global]").click()
    expect(page.locator("#globalQuery")).to_be_focused()
    page.locator("#globalQuery").fill("フシギダネ")
    shot("09-search")
    page.locator('[data-search-category="pokemon"]').click()
    page.locator('[data-global-result="pokemon:フシギダネ"]').click()
    expect(page.locator("#detailTitle")).to_have_text("フシギダネ")
    page.locator("[data-detail-back]").click()
    expect(page.locator("#globalQuery")).to_have_value("フシギダネ")
    expect(page.locator('[data-search-category="pokemon"]')).to_have_attribute("aria-pressed", "true")
    page.locator('[data-close="globalSearch"]').click()

    nav("home")
    page.locator("[data-optimize]").click()
    page.locator("[data-route-mode=few]").click()
    page.locator("[data-route-context=area]").select_option("パサパサこうやの街")
    page.locator("[data-route-context=time]").select_option("朝")
    page.locator("[data-route-context=weather]").select_option("晴れ")
    assert page.evaluate("routeMode") == "few"
    expect(page.locator(".step-number").first).to_have_text("1")
    shot("10-optimize")
    page.locator(".step-mons summary").first.click()
    expect(page.locator(".step-mons .chip").first).to_be_visible()
    page.locator("[data-add-route]").click()
    expect(page.locator("#detailTitle")).to_have_text("作成・買い物リスト")
    assert len(saved(page)["plan"]) > 2
    shot("11-shopping")
    page.locator('[data-section="shopping-items"]').click()
    expect(page.locator("#shopping-items")).to_be_in_viewport()
    close()
    page.locator("#settingsBtn").click()
    shot("12-settings")
    with page.expect_download() as d:
        page.locator("#exportBtn").click()
    exported = json.loads(Path(d.value.path()).read_text())
    assert exported == saved(page)
    page.once("dialog", lambda d: d.accept())
    with page.expect_file_chooser() as f:
        page.locator("#importBtn").click()
    f.value.set_files({"name": "old-backup.json", "mimeType": "application/json",
                       "buffer": json.dumps(FIXTURE).encode()})
    expect(page.locator("#settings")).not_to_be_visible()
    page.reload(wait_until="domcontentloaded")
    current = saved(page)
    for k in current:
        if k != "custom":
            assert current[k] == FIXTURE[k], k
    assert [x["id"] for x in current["custom"]] == ["accessory:custom:123"]

    older = {k: FIXTURE[k] for k in ("done", "photos", "custom")}
    seed(page, args.url, older)
    expect(page.locator(".hero")).to_be_visible()
    assert saved(page) == older
    assert page.evaluate("Object.keys(state.stock).length === 0 && state.groups.DLC2")
    for width, height in [(320, 568), (390, 365), (844, 390), (1440, 980)]:
        page.set_viewport_size({"width": width, "height": height})
        nav("home")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        if width == 1440:
            shot("13-desktop-home")
        nav("pokemon")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        page.locator(".headtools [data-global]").click()
        expect(page.locator("#globalQuery")).to_be_in_viewport()
        page.locator("#globalQuery").fill("フシギダネ")
        expect(page.locator(".searchrow").first).to_be_visible()
        page.locator('[data-close="globalSearch"]').click()
        if width == 1440:
            shot("14-desktop-pokemon")
        print(f"PASS responsive {width}×{height}", flush=True)

    assert not errors, errors
    print("PASS old save, file export and import, capture timestamp, inventory, targets, planning and custom photo", flush=True)
    browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", required=True)
    parser.add_argument("--baseline")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--engine", choices=("chromium", "webkit"), default="chromium")
    parser.add_argument("--chromium", default="/usr/bin/chromium")
    parser.add_argument("--proxy")
    with sync_playwright() as playwright:
        run(parser.parse_args(), playwright)
