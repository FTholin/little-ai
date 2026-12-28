# 6. Cries

Date: December 28, 2026

## Decision

- The robot has a voice of its own, computed by `voice.ts`: syllables that glide from one pitch and one vowel to another. No recording is used, so there is no file to download and no license to follow.
- A cry is a word for the command, then an ending for the result. The ending rises when the robot is pleased, falls when it is hurt and stays level otherwise.
- Two results of the same mood have different endings, as they have different beads, but none sounds better than the other. Otherwise the cry would give the solution of the levels to be named.
- A new level gets its cries for free, up to six commands. A test checks that every interaction of every level has its own.
- All cries have the same loudness, so that none startles.
