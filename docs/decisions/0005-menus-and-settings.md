# 5. Menus and settings

Date: December 28, 2026

## Decision

- The pause menu, the settings and the help are windows above the screen, not addresses. The level stays as it is behind them, including the replay and the place in the thread.
- The settings belong to `App`, because the home screen and the levels open the same ones.
- Sound keeps its own button on the play screen. The volume goes from 1 to 10, so that silence only has one setting.
- Animations follow the system until the player chooses. Their choice then wins. The style sheet reads the `calm` class instead of the system setting.
- Erasing the progress keeps the settings: someone who needs fewer animations still does. Importing a file replaces both.
- After erasing or importing, the game goes back to the home screen, because the level on screen belongs to the old progress.
- The help is written once for all levels. It says whether shapes and colors are given, and never what a command does.

## Save format, version 3

`volume` and `calm` are new. Saves and exported files of versions 1 and 2 are still read.
