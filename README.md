# SkillQuest 3D

The voxel rebuild of [SkillQuest](https://skillquestmmo.com), meant to replace the 2D game once it's ready, with every player's character, items and progress carried over.

- **Play (test site):** https://itsfackingjace-web.github.io/skillquest-3d/
- **Build:** `python3 build.py` joins `src/*.js` (in order) with the data files into `index.html`. Commit the built `index.html` with the source.
- **Engine:** Three.js r128 for drawing; everything else is the game's own JavaScript.
- **Music:** `music/*.json` are the FluidR3_GM instrument samples, loaded beside the page.
- **Data:** `mapdata.json`, `regdata.json`, `sidedata.json`, `perkdata.json`, `items.json`, `keepnames.json` and `icons2d.json` are read from the 2D game; `devedits.json` holds Dev Suite edits baked into the game.
- **Firebase:** the same project as 2D (`skillquest-913e2`). 3D keeps its own data under its own paths until it replaces 2D.

Design notes and status: `claude/skillquest-3d-design-and-status.md` in the SkillQuest project.

## Database rules

3D keeps everything under `s3/` in the shared database (saves, sessions and backups so far). `database.rules.s3.json` holds the rules for that area: add its `"s3"` block inside `"rules"` in the Firebase console (Realtime Database > Rules) and in the 2D repo's `database.rules.json`, so a later rules deploy from 2D keeps it. Each player can only read and write their own `s3` data (developers can read saves and backups, as in 2D), and only the device that holds the account's session can save.
