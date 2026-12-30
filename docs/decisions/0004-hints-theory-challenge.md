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

The engine lists all the states of a level. This is instant for levels 0 to 8. The carousel of levels 9 and 10 has 1,024 states, because its tiles are listed from the one in front of the robot rather than from a fixed one. What is computed for a level is kept. The rooms of levels 11 and 12 have 16 and 8 states, the ring of levels 13 and 14 has 32.

In the square room of level 11, one or two beads only ever announce a wall. A question can then show three beads.

The beads never tell enough about the carousel, or about the ring of levels 13 and 14, to know the best way to start. Their third question is another prediction.
