# 1. Technical foundation and quality checks

Date: December 28, 2026

## Decision

- TypeScript, React and Vite for the interface. The game is made of buttons, text and a list: real web elements remain accessible to keyboards and screen readers.
- three.js for the replay, loaded on demand.
- pnpm, for its protections against malicious packages.
- GitHub Actions pinned by hash, read-only permissions by default.
- Only two required checks, "CI" and "Security". Each one gathers the others.
- The code is under the MIT license. Fonts, sounds and models keep their own, listed in `CREDITS.md`.
- The game sent to production is the file built and tested by the CI, never a rebuild.

## Still to be decided

- The host. It must support the `_headers` file, a preview link for each change and rolling back to a previous version. GitHub Pages does not let you choose the headers.
