# 4. Hints, theory and challenge

Date: December 28, 2026

## Decision

- The challenge is computed by `packages/engine` from the rules of a level, without any question written by hand. It lists every state the world can reach, plays every short sequence of moves from each of them, and groups those that look the same to the player. A question is kept only if its answer is the same in the whole group.
- A new level therefore gets its questions for free. It only needs its texts: three hints, what each command does, and two explanations.
- Level 0 has no challenge because each of its commands always does the same thing. No special case is needed.
- The tests check the answers another way: they play random games and look at what really happens each time the beads of a question come up.
- The challenge has its own address, `#challenge-5`, and its own copy of the world. It never touches the game in progress.
- Theories stay in the browser with the rest of the save. React displays them as text.

## Save format, version 2

Theories, opened hints and best challenge results are new. A version 1 save or exported file is read by adding these three parts, empty.

## Limits

The engine lists all the states of a level. This is instant for levels 0 to 8, and to be measured again for the levels in a room (11 to 17).
