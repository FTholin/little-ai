# Contributing

1. Create a branch from `main`, named `type/short-topic`, for example `game/play-screen` or `docs/rules`.
2. Make one change at a time, with its tests.
3. Run `pnpm check`. It is what the CI runs, except Firefox, WebKit and the scans. If headers or pages change, also run `tools/zap.sh` after `pnpm build` (requires Docker).
4. Open a pull request. It must pass the "CI" and "Security" checks and be reviewed by a person.

Code, comments, documentation, commits and pull requests are in English. The game itself is written in French first, then translated: every text goes in `apps/game/src/texts`, in each language.

Commit messages and pull requests describe the change only: no tool-generated footers, trailers or session links.

## Git hooks

`pnpm install` turns on the hooks in `.githooks`. They run the lint before each commit, check the commit message, then run the types and rule tests before each push. They give quick feedback and do not replace the CI, which also runs the browser tests and the security scans.

## Structure

- `packages/engine`: pure rules. No display, no browser, no hidden randomness.
- `packages/levels`: one file per level, with its rules and starting point. Every new level is added to the `LEVELS` list.
- `packages/world3d`: what each move shows, and the robot and its worlds in 3D. A new level needs a script in `script.ts` to have a replay.
- `apps/game`: React interface.
- To be created when the first code needs it: `packages/common`.

## Rules

- A level is a pure function: a state and a command give a new state, a result and points. Randomness comes from a seed.
- `docs/rules.md` is the reference for the levels and follows the original game. A level rule does not change without agreement, and never to make a test pass. The minimum number of moves is checked for every solo level.
- The 3D view shows what the engine computed. It computes no rule.
- No information relies on color alone or sound alone. Everything can be played with the keyboard.
- Text written by the player is displayed as text. No `dangerouslySetInnerHTML`, no inline styles: the content security policy blocks them.
- No external resources: fonts, sounds and models live in the repository, with their license in `CREDITS.md`.
- No new dependency when a few lines are enough. Suggest it before adding it.
- Do not weaken a check, a threshold or a header to get a green CI. Explain the problem instead.

## Dependencies

Versions published less than three days ago are refused, and no install script is run. These settings are in `pnpm-workspace.yaml`. Do not work around them to go faster.

## Security issues

Do not report them in a public issue. Follow [SECURITY.md](SECURITY.md).
