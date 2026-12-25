#!/usr/bin/env python3
"""SkillQuest 3D smoke test: one command, five checks, exit code 1 if any fail.

    python3 tools/smoke/run.py                 # everything
    python3 tools/smoke/run.py --only tap,import
    python3 tools/smoke/run.py --selftest      # prove the checks fail on a deliberately broken game

Checks: tap (a panel or overlay left covering the screen), console (errors on each island and
dungeon), bounds (dungeon floors, arenas and rooms overlapping), import (sparse player records), text
("undefined" / NaN / [object Object] in what the player reads). Nothing here changes game code.
It never reaches the real Firebase: every request except this repo's own files is blocked.
"""
import argparse, copy, functools, http.server, json, os, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
# Titles and buttons are shown in capitals by the page's CSS, so "undefined" can read UNDEFINED: match any case for the
# words that are never real text, and NaN / null in their usual and all-caps forms (a villager called "Nan" is fine).
BAD_TEXT = re.compile(r"\bundefined\b|\[object object\]|\binfinity\b|\b(NaN|NAN|null|NULL)\b", re.I)
BAD_TEXT2 = re.compile(r"\b(NaN|NAN|null|NULL)\b")
ALL = ["tap", "console", "bounds", "import", "text"]

# panel kind -> list of args to open it with (None = no argument). Kinds that need game state are given real ones.
PANELS = {k: [None] for k in "bag gear skills craft quests map opts ach controls credits emotes style elder bug chess dcm ace account new import routes firepick htrash".split()}
PANELS["cards"] = ["collection", "guide"]
# Not opened here: "hchest" (a house chest, needs a house in the world), "folk" and "talk" (need a villager).
EMPTY_OK = {"dcm", "import"}  # these draw only during a Drop Card match / after a file is chosen, so an empty body is normal


class Report:
    def __init__(self): self.fail = {c: [] for c in ALL}; self.note = []; self.count = {c: 0 for c in ALL}
    def ok(self, c, n=1): self.count[c] += n
    def bad(self, c, msg):
        if msg not in self.fail[c]: self.fail[c].append(msg)


def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
        def log_message(s, *a): pass
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def src_const(name, default=None):
    for f in sorted(SRC.glob("*.js")):
        m = re.search(r"(?<![\w$])" + name + r"=(\d+)", f.read_text(errors="ignore"))
        if m: return int(m.group(1))
    return default


def shop_keys():
    t = (SRC / "02-data.js").read_text(errors="ignore"); t = t[t.index("const SHOPS={"):]
    return re.findall(r"^  ([a-z0-9_]+):\{n:", t.split("\n};")[0], re.M)


def untested_panel_kinds():
    seen = set()
    for f in SRC.glob("*.js"): seen |= set(re.findall(r"openPanel\('([a-z0-9_]+)'", f.read_text(errors="ignore")))
    return sorted(seen - set(PANELS) - {"shop", "station", "folk", "talk", "hchest"})


def start_page(p, port, errs, phase):
    b = p.chromium.launch(args=["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); three = os.environ.get("SMOKE_THREE")
    def route(r):
        u = r.request.url
        if u.startswith(f"http://127.0.0.1:{port}"): return r.continue_()
        if u.endswith("three.min.js"): return r.fulfill(path=three, content_type="application/javascript") if three else r.continue_()
        r.abort()  # fonts, Firebase, anything else: never reach the real services
    pg.route("**/*", route); pg.add_init_script("window.SQ3D_TEST=1")
    pg.on("pageerror", lambda e: errs.append((phase[0], "page error: " + str(e)[:200])))
    pg.on("console", lambda m: errs.append((phase[0], m.text[:200])) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.goto(f"http://127.0.0.1:{port}/index.html", wait_until="load"); pg.wait_for_timeout(2000)
    pg.evaluate("""()=>{document.querySelector('#start').classList.remove('hidden');document.querySelector('#sName').value='Smoke';document.querySelector('#go').click()}""")
    pg.wait_for_timeout(1500)
    return b, pg


TAP_JS = """()=>{const W=innerWidth,H=innerHeight,out=[];
 for(const fx of [.08,.25,.5,.75,.92])for(const fy of [.1,.3,.5,.7,.9]){const e=document.elementFromPoint(fx*W,fy*H);if(!e||e.tagName==='CANVAS'||e.tagName==='BODY'||e.tagName==='HTML')continue;
  const r=e.getBoundingClientRect();if(r.width*r.height>=.5*W*H)out.push((e.id?'#'+e.id:e.tagName)+' covers '+Math.round(100*r.width*r.height/(W*H))+'% of the screen')}
 const pn=document.querySelector('#pn');if(pn&&!pn.classList.contains('hidden')&&getComputedStyle(pn).display!=='none')out.push('#pn is still open');
 for(const id of ['#fade','#start'])if(document.querySelector(id)&&document.querySelector(id).offsetParent&&!document.querySelector(id).classList.contains('hidden')&&(id==='#start'||document.querySelector(id).classList.contains('show')))out.push(id+' is visible during play');
 return [...new Set(out)]}"""
TEXT_JS = """(sel)=>{const e=document.querySelector(sel);return e?e.innerText:''}"""


def lint(rep, pg, label, sels=("#pn", "#hud")):
    for s in sels:
        t = pg.evaluate(TEXT_JS, s); m = BAD_TEXT.search(t or "")
        if m and m.group(0).lower() in ("nan", "null") and not BAD_TEXT2.search(m.group(0)): m = None
        if m:
            i = m.start(); rep.bad("text", f"{label}: '{(t[max(0, i-25):i+25]).strip()}' in {s}")
        rep.ok("text")


def check_panels(pg, rep, args_for):
    pg.evaluate("__sq.closePanel()")
    for k, argl in args_for.items():
        for a in argl:
            label = k + (f"({json.dumps(a)})" if a is not None else "")
            try:
                pg.evaluate("([k,a])=>{__sq.openPanel(k,a===null?undefined:a)}", [k, a]); pg.wait_for_timeout(60)
                body = pg.evaluate(TEXT_JS, "#pbody")
                if not body.strip() and k not in EMPTY_OK: rep.bad("text", f"{label}: opened empty")
                lint(rep, pg, label, ("#pn",))
                pg.evaluate("__sq.closePanel()"); pg.wait_for_timeout(60)
                for msg in pg.evaluate(TAP_JS): rep.bad("tap", f"after closing {label}: {msg}")
                rep.ok("tap")
            except Exception as e:
                rep.bad("tap", f"{label}: could not open or close ({str(e).splitlines()[0][:120]})")
                try: pg.evaluate("__sq.closePanel()")
                except Exception: pass


def check_islands(pg, rep, errs, phase):
    ids = ["hollow"] + pg.evaluate("Object.keys(__sq.REG)")
    for i in ids:
        phase[0] = f"island {i}"
        pg.evaluate("(i)=>__sq.travelTo(i)", i)
        for _ in range(40):  # wait out the sailing fade
            pg.wait_for_timeout(250)
            if not pg.evaluate("document.querySelector('#fade').classList.contains('show')"): break
        pg.wait_for_timeout(1500)
        if not pg.evaluate("Number.isFinite(__sq.pl.x)&&Number.isFinite(__sq.pl.y)&&Number.isFinite(__sq.pl.z)"): rep.bad("console", f"{i}: player position is not a number")
        lint(rep, pg, f"island {i}", ("#hud",))
        for msg in pg.evaluate(TAP_JS): rep.bad("tap", f"on {i}: {msg}")
        rep.ok("console"); rep.ok("tap")


def check_floors(pg, rep, errs, phase):
    """Every dungeon floor, boss arena and room occupies its own patch of ground far from the world; none may overlap.
    Dungeon floors are entered in the browser. Arenas and rooms can't be entered through the test hook, so their patch is
    worked out from their data plus the placement rules in src/10-dungeons.js and src/30-rooms.js (update here if those change)."""
    tv, dox, dstep, fstep = (src_const(n) for n in ("TV", "DOX", "DSTEP", "FSTEP"))
    rmz, rmcell, rtx0 = src_const("RMZ"), src_const("RMCELL"), src_const("RTX0")
    if None in (tv, dox, dstep, fstep, rmz, rmcell, rtx0): rep.bad("bounds", "could not read the placement constants from src/ (TV, DOX, DSTEP, FSTEP, RMZ, RMCELL, RTX0)"); return
    rmcols = (rtx0 * tv - 200 - dox) // rmcell; rects = []
    duns = pg.evaluate("__sq.DUNS.map(d=>({n:d.n,id:d.id||'',gen:d.gen||'',W:d.W,H:d.H,floors:d.floors||3}))")
    for k, D in enumerate(duns):
        if D["gen"] == "roomx":
            c = int(re.sub(r"\D", "", D["id"]) or -1)
            if c < 0: rep.note.append(f"bounds: '{D['n']}' is placed by the homes code, not checked here"); continue
            ox, oz = dox + 8 + (c % rmcols) * rmcell, rmz + 8 + (c // rmcols) * rmcell
            rects.append((ox, oz, ox + D["W"] * tv, oz + D["H"] * tv, f"room {D['n']} ({D['id']})")); rep.ok("bounds"); continue
        if D["gen"] == "arena":
            ox, oz = dox + k * dstep, 0
            rects.append((ox, oz, ox + D["W"] * tv, oz + D["H"] * tv, f"arena {D['n']}")); rep.ok("bounds"); continue
        for f in range(D["floors"]):
            phase[0] = f"floor {D['n']} #{k}.{f}"
            try:
                info = pg.evaluate("""([k,f])=>{__sq.enterFloor(k,f);const F=__sq.dunFloor;const o={ox:F.ox,oz:F.oz,W:F.W,H:F.H};
                  const objs=(typeof __sq.dunObjs==='function'?__sq.dunObjs():__sq.dunObjs)||[];
                  o.bad=objs.filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.z)&&(q.x<F.ox||q.z<F.oz||q.x>F.ox+F.W*%d||q.z>F.oz+F.H*%d)).length;
                  o.pl=Number.isFinite(__sq.pl.x)&&Number.isFinite(__sq.pl.z);try{__sq.leaveDungeon()}catch(e){}return o}""" % (tv, tv), [k, f])
            except Exception as e:
                rep.bad("bounds", f"{D['n']} floor {f}: {str(e).splitlines()[0][:140]}"); continue
            r = (info["ox"], info["oz"], info["ox"] + info["W"] * tv, info["oz"] + info["H"] * tv, f"{D['n']} floor {f}")
            rects.append(r); rep.ok("bounds")
            if info["bad"]: rep.bad("bounds", f"{r[4]}: {info['bad']} object(s) placed outside their own floor")
            if not info["pl"]: rep.bad("bounds", f"{r[4]}: player position is not a number")
    for i, a in enumerate(rects):
        for b in rects[i + 1:]:
            if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]: rep.bad("bounds", f"{a[4]} overlaps {b[4]}")
    rep.ok("console", len(duns))


def rich_record(pg):
    keys = pg.evaluate("Object.keys(__sq.IT).filter(k=>/^(berry|log|ore|eq_axe1|eq_sword1|cooked|bait)/.test(k)).slice(0,8)") or ["berry"]
    bag = {k: 3 for k in keys}
    return {"v": 1, "uid": "smoke", "name": "Smoker", "gold": 1234, "skills": {"Attack": 5000, "Woodcutting": 1154, "Fishing": 300},
            "bag": bag, "worn": {"weapon": {"k": keys[0], "up": 0, "dur": None}},
            "chests": [{"house": "h1", "id": "c1", "items": {keys[0]: 2}}],
            "homes": [{"id": "h1", "island": "hollow", "x": 10, "y": 10, "w": 6, "castle": False, "home": True, "furniture": [{"cell": 0, "k": keys[0], "name": None}], "yard": {"f": [], "p": [], "w": []}, "tax": {}}],
            "builds": {"hollow": [[1, 1, keys[0], {keys[0]: 1}]]},
            "quests": {"done": ["Firewood"], "cur": {"n": "Hearth & Home", "on": True, "k": 1}, "qp": 2, "hold": None},
            "side": {"tidewatch": {"i": 2, "on": True, "k": 3, "done": False}},
            "progress": {"islandBosses": [], "woodcutter": {"st": 0, "lg": 0, "wr": 0, "br": 0}, "jobs": {}, "deepVeins": 0, "gmd": None},
            "travel": {"boat": True, "islands": ["briarwood"], "upgrades": [], "voyages": {}}, "kills": 12,
            "account": {"nameKey": "smoker", "friends": [], "trusted": [], "ignored": []}, "guild": {"id": "g1", "rank": "m", "joined": 0},
            "badges": {"og": 1764000000000, "patron": {"s": 0, "u": 0, "c": True}, "credits": None, "age": "a"}, "roles": [],
            "pending": {"market": [], "gifts": []}, "look": {}, "perks": {}, "cosmetics": {}, "ach": {}, "records": {}, "cards": {}, "settings": {}}


IMPORT_JS = """([rec])=>{Object.assign(__sq.S,JSON.parse(JSON.stringify(__sq.FRESH)));try{__sq.importRecord(rec)}catch(e){return 'threw: '+e.message}
 const bad=[];(function w(o,p,d){if(d>6||o==null)return;if(typeof o==='number'&&!Number.isFinite(o))bad.push(p+' = '+o);else if(typeof o==='string'&&/^(undefined|NaN)$/.test(o))bad.push(p+' = '+o);
  else if(typeof o==='object')for(const k in o)w(o[k],p+'.'+k,d+1)})(__sq.S,'S',0);return bad.slice(0,3).join('; ')||''}"""


def check_import(pg, rep, phase):
    phase[0] = "import"; rich = rich_record(pg); variants = [("minimal record", {"v": 1, "name": "Smoker"}), ("full record", rich)]
    for k in rich:
        if k != "v": variants.append((f"full record without '{k}'", {a: b for a, b in rich.items() if a != k}))
        if isinstance(rich[k], dict) and k not in ("skills", "bag", "worn"): variants.append((f"'{k}' present but empty", {**rich, k: {}}))
    for label, rec in variants:
        res = pg.evaluate(IMPORT_JS, [copy.deepcopy(rec)]); rep.ok("import")
        if res: rep.bad("import", f"{label}: {res}")
        elif label in ("minimal record", "full record") or "without 'quests'" in label or "without 'side'" in label:
            for kind in ("bag", "gear", "skills", "quests"):
                pg.evaluate("(k)=>__sq.openPanel(k)", kind); lint(rep, pg, f"after import ({label}) {kind}", ("#pn",))
            pg.evaluate("__sq.closePanel()")


SELFTEST_JS = """()=>{const pn=document.querySelector('#pn');new MutationObserver(()=>{if(pn.classList.contains('hidden'))pn.classList.remove('hidden')}).observe(pn,{attributes:true});
 new MutationObserver(()=>{const b=document.querySelector('#pbody');if(b&&!/undefined/.test(b.innerText))b.insertAdjacentHTML('beforeend','<p>Gold: undefined</p>')}).observe(document.querySelector('#pbody'),{childList:true})}"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--only", default=",".join(ALL)); ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args(); want = set(a.only.split(",")); rep = Report(); errs = []; phase = ["startup"]
    srv = serve(); port = srv.server_address[1]
    with sync_playwright() as p:
        b, pg = start_page(p, port, errs, phase)
        if a.selftest:
            pg.evaluate(SELFTEST_JS); phase[0] = "selftest"
            check_panels(pg, rep, {"bag": [None], "opts": [None]}); b.close()
            caught = {c: bool(rep.fail[c]) for c in ("tap", "text")}
            print("selftest: a closed menu that stays up was", "caught" if caught["tap"] else "MISSED", "| 'undefined' text was", "caught" if caught["text"] else "MISSED")
            sys.exit(0 if all(caught.values()) else 1)
        for need in ("openPanel", "closePanel", "importRecord", "travelTo", "enterFloor", "dunFloor", "REG", "DUNS", "S", "pl"):
            if pg.evaluate(f"typeof __sq.{need}") == "undefined": print(f"hook missing: __sq.{need} (the SQ3D_TEST hook in src/99-start.js changed)"); sys.exit(2)
        args_for = {k: v for k, v in PANELS.items()}
        args_for["shop"] = [{"k": s, "who": "Smoke"} for s in shop_keys()]
        args_for["station"] = pg.evaluate("[...new Set(__sq.STATIONS.map(s=>s.kind))].filter(k=>typeof k==='string')")
        if want & {"tap", "text"}: phase[0] = "panels"; check_panels(pg, rep, args_for)
        if want & {"console", "tap"}: check_islands(pg, rep, errs, phase)
        if "bounds" in want: check_floors(pg, rep, errs, phase)
        if "import" in want: check_import(pg, rep, phase)
        b.close()
    seen = set()
    for ph, msg in errs:
        if (ph, msg[:100]) in seen: continue
        seen.add((ph, msg[:100])); rep.bad("console", f"{ph}: {msg}")
    for k in untested_panel_kinds(): rep.note.append(f"panel '{k}' has no entry in PANELS (not tested)")
    bad = 0
    for c in ALL:
        if c not in want and not (c == "console" and "bounds" in want): continue
        f = rep.fail[c]; bad += len(f)
        print(("FAIL " if f else "PASS ") + c.ljust(8) + f"({rep.count[c]} checked)")
        for m in f[:15]: print("   - " + m)
        if len(f) > 15: print(f"   ... and {len(f)-15} more")
    for n in rep.note: print("note: " + n)
    print("RESULT:", "FAIL" if bad else "PASS"); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
