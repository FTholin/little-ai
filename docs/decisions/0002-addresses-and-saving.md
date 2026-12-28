# 2. Addresses and saving

Date: December 28, 2026

## Decision

- Addresses live after the `#`, such as `#level-3`. They work on any host without a redirection rule, and offline. No routing library is needed.
- Everything the game remembers is one entry in the browser's `localStorage`, with a version number. Nothing is sent anywhere.
- The game in progress is saved as its level, seed and commands. The engine replays them, so the save can never disagree with the rules.
- Going to the home screen or reloading pauses the game. Opening another level or restarting puts the world back to its start, as `docs/rules.md` requires.
- A damaged save loses only its damaged parts. A save from a newer version is left untouched, and the player is told that nothing will be kept.
- An imported file is stricter: if anything in it is not valid, it is refused and nothing changes.

## When the format changes

Raise the version in `apps/game/src/save.ts`, convert older saves in `readSave`, and add a test with a real save of the older version. Version 1 is the first one, so there is nothing to convert yet.
