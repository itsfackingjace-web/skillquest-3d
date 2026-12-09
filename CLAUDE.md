# SkillQuest 3D: working rules

- The 2D repo (itsfackingjace-web/skillquest) is the live game: read it to copy rules and numbers, and change it only for what 3D needs there (like the shared `database.rules.json`, which must keep the `s3` block). Jace allowed this on 9 Dec.
- Use the 2D game's own rules and numbers for every feature. Don't invent balance; say so when something can't match 2D yet.
- Item keys are forever, and a rare drop must never become more common.
- Every player's 2D data must carry over (see the import format doc in the project).
- Keep the voxel look (Jace, 8 Dec). Sloped ground stays an option, off by default.
- Firebase: the same project as 2D (`skillquest-913e2`). 3D writes only to its own paths (`s3/`) until switch day; never write to 2D's game data. The one exception: bug reports go to the shared `bugs/` inbox, marked [3D] (9 Dec).
- Build with `python3 build.py`, check the built script parses, and commit the built `index.html` with the source.
- Keep `claude/skillquest-3d-design-and-status.md` in the project up to date after each round of work.
