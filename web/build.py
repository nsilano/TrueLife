#!/usr/bin/env python3
"""Build the single-file web game: web/dist/index.html.
Concatenates src/*.js into src/shell.html and embeds the event/job JSON."""
import hashlib, json, pathlib
W = pathlib.Path(__file__).parent
ENGINE = ["data.js", "art.js", "art_fn.js", "engine.js", "actions.js", "activities.js","meet.js", "gigs.js", "market.js", "extras.js", "luxury.js", "work.js", "music.js", "politics.js", "sports.js", "producer.js", "model.js", "astro.js", "street.js", "dealer.js", "mafia.js", "studio.js", "casino.js", "loans.js", "martial.js", "races.js", "pets.js", "dev.js"]

def content():
    events = []
    for f in sorted((W / "content").glob("events_*.json")):
        events += json.loads(f.read_text())["events"]
    ids = [e["id"] for e in events]
    dup = {i for i in ids if ids.count(i) > 1}
    assert not dup, f"duplicate event ids: {dup}"
    jobs = json.loads((W / "content" / "jobs.json").read_text())
    jobs = jobs["jobs"] if isinstance(jobs, dict) else jobs
    return {"events": events, "jobs": jobs}

def engine_js():
    return "\n".join((W / "src" / f).read_text() for f in ENGINE)

def page():
    """The whole game as one HTML page. The Android app's build uses this too (android/tools/build_page.py)."""
    data = json.dumps(content(), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    ui = (W / "src" / "ui.js").read_text().replace("// ---- EXTRA_SCREENS ----", (W / "src" / "screens2.js").read_text(), 1)
    js = engine_js() + "\n" + ui
    shell = (W / "src" / "shell.html").read_text()
    return shell.replace("/*CONTENT*/", data, 1).replace("/*JS*/", js, 1)

if __name__ == "__main__":
    out = page()
    # The website's copy knows its own version, so an old open tab can notice a new one (freshen in ui.js).
    assert out.count('const BUILD="";') == 1
    version = hashlib.sha256(out.encode()).hexdigest()[:12]
    out = out.replace('const BUILD="";', f'const BUILD="{version}";')
    (W / "dist").mkdir(exist_ok=True)
    (W / "dist" / "version.txt").write_text(version + "\n")
    (W / "dist" / "index.html").write_text(out)
    print(f"dist/index.html  {len(out)//1024} KB  {len(content()['events'])} events")
