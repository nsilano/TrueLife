#!/usr/bin/env python3
"""Turn the web game into the page the Android app opens.

    python3 android/tools/build_page.py <output folder> [--players]

Runs web/build.py's own steps on the current web/src, then changes only what a phone app needs:
fonts come from the app instead of the internet, page/saves.js runs before the game (saves go to app files)
and page/android.js after it (Back button, popup size).
--players also hides the DEV console; the release build uses it."""
import json, pathlib, shutil, sys

REPO = pathlib.Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(REPO / "web"))
import build  # web/build.py

WEIGHTS = {500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}


def swap(text, old, new):
    assert text.count(old) == 1, f"expected exactly one {old[:60]!r} in the web page, found {text.count(old)}"
    return text.replace(old, new)


def page(players=False):
    html = build.page()
    head, body = html.split("<style>", 1)
    lines = [l for l in head.splitlines() if "fonts.googleapis.com" not in l and "fonts.gstatic.com" not in l]
    faces = "".join(
        f'@font-face{{font-family:"Baloo 2";font-weight:{w};src:url(fonts/Baloo2-{n}.ttf)}}\n' for w, n in WEIGHTS.items()
    )
    # A tap shows the game's own pressed look, not the browser's blue box, and holding a button doesn't select its text.
    faces += "*{-webkit-tap-highlight-color:transparent}\nbody{-webkit-user-select:none;user-select:none}input,textarea{-webkit-user-select:text;user-select:text}\n#modal{align-items:safe center;overflow-y:auto}\n"
    if players:
        faces += "#dev,#devtab{display:none!important}\n"
    html = "\n".join(lines) + "\n<style>\n" + faces + body
    extra = {n: f"<script>\n{(REPO / 'android' / 'page' / n).read_text()}</script>\n" for n in ("saves.js", "android.js")}
    html = swap(html, "<script>\n{\nconst CONTENT", extra["saves.js"] + "<script>\n{\nconst CONTENT")
    html = swap(html, "</body>", extra["android.js"] + "</body>")
    assert "fonts.g" not in html, "the page still asks the internet for a font"
    return html


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    shutil.rmtree(out, ignore_errors=True)
    (out / "game" / "fonts").mkdir(parents=True)
    (out / "game" / "index.html").write_text(page("--players" in sys.argv[2:]), encoding="utf-8")
    for n in WEIGHTS.values():
        shutil.copy(REPO / "TrueLife" / "Resources" / "Fonts" / f"Baloo2-{n}.ttf", out / "game" / "fonts")
