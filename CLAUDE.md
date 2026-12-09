# SkillQuest 3D: working rules

- Never change the 2D repo (itsfackingjace-web/skillquest). Read it to copy rules and numbers; `git pull` is fine.
- Use the 2D game's own rules and numbers for every feature. Don't invent balance; say so when something can't match 2D yet.
- Item keys are forever, and a rare drop must never become more common.
- Every player's 2D data must carry over (see the import format doc in the project).
- Keep the voxel look (Jace, 8 Dec). Sloped ground stays an option, off by default.
- Firebase: the same project as 2D (`skillquest-913e2`). 3D writes only to its own paths until switch day; never write to 2D's paths.
- Build with `python3 build.py`, check the built script parses, and commit the built `index.html` with the source.
- Keep `claude/skillquest-3d-design-and-status.md` in the project up to date after each round of work.
