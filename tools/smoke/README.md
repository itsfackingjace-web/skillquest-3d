# Smoke test

Opens the built game in a headless phone-sized browser and checks it. It changes no game code and never reaches the real Firebase (every request outside this repo is blocked).

1. One time: `pip install playwright` then `playwright install chromium`. With no internet, set `SMOKE_THREE` to a local `three.min.js` (r128).
2. Run `python3 tools/smoke/run.py` (about 2 minutes). Each check prints PASS or FAIL, and any FAIL exits with code 1.
3. `--only tap,console,bounds,import,text` runs part of it. `--selftest` proves the checks do fail on a deliberately broken game.

Checks: **tap** (a menu or overlay left covering the screen), **console** (errors on every island and dungeon), **bounds** (dungeon floors, arenas and rooms overlapping), **import** (sparse player records), **text** ("undefined", NaN on screen).
Not covered: bug SEND against your real database rules, phone layout cut-offs (needs screenshots), Google sign-in, and where the homes code places yards.
