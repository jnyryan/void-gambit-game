#!/usr/bin/env python3
"""Browser smoke test for dist/index.html (run `python3 build.py` first).

Needs Playwright:  pip install playwright && playwright install chromium
Optional: CHROME=/path/to/chrome to use an installed Chrome instead.

Checks, with no page errors at any point:
  1. auto battle: the AIs actually make moves
  2. real checkmate (Qxf7#) starts the Mayhem battle, which finishes with a victory
  3. the Mayhem button works mid-game and its battle finishes too
Screenshots go to tests/shots/.
"""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / "dist" / "index.html").as_uri()
SHOTS = ROOT / "tests" / "shots"
MATE_IN_ONE = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w"  # white plays Qxf7#


async def wait_for(page, expr, seconds):
    for _ in range(seconds * 4):
        if await page.evaluate(expr):
            return True
        await page.wait_for_timeout(250)
    return False


async def main():
    SHOTS.mkdir(exist_ok=True)
    fails, errors = [], []
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        browser = await p.chromium.launch(args=["--no-sandbox"], **kw)
        page = await browser.new_page(viewport={"width": 1440, "height": 860})
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(PAGE)

        # 1. auto battle
        await page.evaluate("__vg.setSpeed(3)")
        ok = await wait_for(page, "__vg.plies >= 6", 40)
        await page.screenshot(path=str(SHOTS / "1-auto-battle.png"))
        print(("ok  " if ok else "FAIL") + " auto battle makes moves:", await page.evaluate("__vg.plies"), "plies")
        if not ok: fails.append("auto battle")

        # 2. checkmate -> mayhem -> victory
        await page.evaluate(f"__vg.loadFen('{MATE_IN_ONE}')")
        ok = await wait_for(page, "!!__vg.mayhem", 30)
        await page.wait_for_timeout(2500)
        await page.screenshot(path=str(SHOTS / "2-mayhem.png"))
        ok = ok and await wait_for(page, "__vg.mayhem && __vg.mayhem.over", 60)
        left = await page.evaluate("__vg.ents.filter(e=>e.alive).map(e=>e.c+e.t).join(' ')")
        print(("ok  " if ok else "FAIL") + " checkmate leads to Mayhem and victory; survivors:", left)
        if not ok: fails.append("checkmate mayhem")

        # 3. mayhem button mid-game
        await page.click("#bAuto")
        await page.wait_for_timeout(4000)
        await page.click("#bMayhem")
        ok = await wait_for(page, "__vg.mayhem && __vg.mayhem.over", 70)
        await page.screenshot(path=str(SHOTS / "3-mayhem-button.png"))
        print(("ok  " if ok else "FAIL") + " Mayhem button battle finishes")
        if not ok: fails.append("mayhem button")

        await browser.close()
    if errors:
        print("FAIL page errors:", *errors[:5], sep="\n  ")
        fails.append("page errors")
    print("\nALL PASSED" if not fails else f"\nFAILED: {', '.join(fails)}")
    sys.exit(1 if fails else 0)


asyncio.run(main())
