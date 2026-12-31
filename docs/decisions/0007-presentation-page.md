# 7. Presentation page

Date: December 30, 2026

## Decision

- The site opens on a page that presents the game. It is one more screen of the game, not a separate site: they share the robot, the texts, the build and the security headers.
- The page and the game must share the same address. The browser keeps the progress by address, and the page reads it to offer a returning player their game.
- "Play" opens the story directly. The home screen of the game stays at `#home`, where the pause menu leads.
- The page has no playable trial. It would repeat level 0 and give its solution away. For the same reason, its picture of a lit world comes from level 11.
