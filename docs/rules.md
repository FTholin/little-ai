# Rules of the game and its levels

## Rules of the game

### A move

1. The player touches a command, represented by a shape.
2. The hidden world computes a result and points, which can be positive, zero or negative.
3. A bead is added to the thread. It has the shape of the command and the color of the result.
4. The robot reacts with the cry of this interaction, and with an expression that depends on the points.
5. The score is updated.

A command and its result together are called an interaction. All the beads of one interaction always have the same color.

### Score and winning

- The score is the sum of the points of the **last ten** beads. At the start, these ten places are worth zero.
- The level is won as soon as the score reaches **10 or more**. The rule is the same for all 23 levels.
- A gauge shows the positive and negative points of the last ten beads.
- Once won, a level stays won, even if the score goes back down. The player can keep playing.
- The number of moves before the first win is shown on the win screen.

### Unlocking

- Winning a level opens the next one in the same group.
- Levels 0, 1.00 and 2.00 are open from the start, as in the app. A group that has not been built yet is shown as "coming soon".
- Leaving or restarting a level puts its world back to its starting state.

### The thread of beads

- The thread is horizontal. It keeps the last 100 beads, and 200 in level 4. The player can slide it sideways to see past moves.
- Each new bead visibly pushes the thread to the left, so that a move can be seen even when all the beads look the same. The "reduced motion" system setting is respected.
- Touching a bead replays its command. It is a real move, and its result can be different.
- The game then suggests the next bead of the thread, so that a whole sequence can be replayed step by step.
- A long press on a bead opens the choice of its color, which applies to the whole interaction.
- A long press on a command opens the choice of its shape. Two commands cannot have the same shape.
- Both choices can also be reached without a long press, through a menu.

### Shapes and colors

| Item                                          | Values                                                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Colors                                        | White, green, red, blue, orange                                                                                  |
| Shapes in levels 0 to 10, 1.00, 1.01 and 2.02 | Circle, square, triangle pointing right                                                                          |
| Shapes in levels 11 to 17, 2.00 and 2.01      | Circle, square, triangle up, triangle down, left half-circle, right half-circle, left trapezoid, right trapezoid |

The triangle of the first group points right, like an arrow moving forward.

In "to be named" levels, all shapes and colors are neutral at the start. It is up to the player to assign them. The robot's cry is then the only immediate clue, so it must have a visible equivalent.

### The replay

- It opens after the first win and shows the robot and its world in 3D.
- It is **interactive**: the player keeps the commands and sees each move happen in the scene.
- The world is revealed gradually. A tile only appears once the robot has met it.
- The colors chosen by the player color the tiles.
- Dragging rotates the camera. A button switches between the outside view and the robot's view.
- The "Got it" button becomes active once each command has been tried at least once.

### Hints, theory and challenge

Winning is possible without understanding. These tools help, and never block progress. Level 0 only has the theory.

- **Hints:** three per solo level, from vague to precise, none of which gives the solution. The first can be opened right away, each next one after three more moves. They name the commands by the shapes the player chose. Once the light can be turned on, it replaces them.
- **Theory:** the first time the light turns on, the player writes what each command does, in 90 characters at most, or skips. In the replay, once every command has been tried, it is shown next to what really happens, without any grade, and can be changed.
- **Challenge:** three questions on a copy of the world, offered at the same moment. Two ask which bead a command gives now, one asks which command to start with to earn the most points in two moves. In levels 9, 10, 13 and 14, where two beads are never enough to know it, the third question is another prediction. Each answer, right or wrong, is followed by a short explanation.
- A question is only asked if the beads shown leave exactly one right answer, whatever was played before them.
- If two results of a command share a color, the challenge gives them different ones and says so.

## The 23 levels

These rules come from the original code and must not change. Four conventions apply to the tables:

- **Given**: shapes and colors are chosen by the game. **To be named**: everything is neutral at the start.
- **Shuffled**: the position of the commands is drawn at random for each game. **Fixed**: it does not change.
- **Minimum**: the smallest number of moves needed to win, computed from the rules. It is used to check the engine.
- The names of the commands, such as "eat", are never shown before the win.

### Regularities, levels 0 to 4

| Level | Commands and points                                                                                                                 | Hidden world                                                     | Start                 | Minimum |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------- | ------- |
| 0     | Circle: +1, green. Square: 0, orange.                                                                                               | One tile ahead, one tile behind.                                 | Given, shuffled       | 10      |
| 1     | Triangle: +1 if the robot is facing left, otherwise −1. Square: −1 facing left, +1 facing right. Circle: 0, the robot turns around. | The robot has two orientations. It starts facing left.           | Given, shuffled       | 10      |
| 2     | Circle and square: +1 if the command differs from the previous one, −1 if it is repeated. The first move is worth +1.               | Two tiles that tip in opposition.                                | Given, fixed          | 10      |
| 3     | Two commands as in level 2. A third one is always worth 0 and counts as the previous command.                                       | The two tiles of level 2, plus a jump that makes them disappear. | To be named, shuffled | 10      |
| 4     | Two commands: +3 for the first repetition of a command, −1 in all other cases.                                                      | The robot goes back and forth between two tiles.                 | To be named, fixed    | 10      |

In levels 1 and 2, green means pleasant, red unpleasant and orange neutral.

In level 4, the winning sequence is A, A, B, B, then again from the start. The player must accept an unpleasant move to get a good one.

### Observing, levels 5 to 8

The robot faces a tile that has a good side and a bad side. At the start, the tile shows its bad side and the next one will show its good side. After that, new tiles alternate.

| Level | Touch             | Eat, then next tile   | Flip                      | Start                 | Minimum |
| ----- | ----------------- | --------------------- | ------------------------- | --------------------- | ------- |
| 5     | 0, shows the side | +3 good side, −10 bad | −1, shows the new side    | Given, shuffled       | 6       |
| 6     | As in level 5     | As in level 5         | As in level 5             | To be named, shuffled | 6       |
| 7     | 0, shows the side | +2 good side, −10 bad | 0, shows the new side     | To be named, shuffled | 8       |
| 8     | 0, shows the side | +2 good side, −10 bad | 0, **without showing it** | To be named, shuffled | 8       |

In levels with given colors, green announces the good side and red the bad one. In level 5, touch is the square, eat the triangle, flip the circle.

### Transforming, levels 9 and 10

Ten tiles are placed on a carousel, alternating bad and good sides, starting with a bad one. A flipped tile stays flipped. To win, the player must put all ten tiles on their good side, then go all the way around.

| Level | Touch             | Move to the next one | Flip                  | Start                 | Minimum |
| ----- | ----------------- | -------------------- | --------------------- | --------------------- | ------- |
| 9     | 0, shows the side | +1 good side, 0 bad  | 0, without showing it | Given, shuffled       | 23      |
| 10    | As in level 9     | As in level 9        | As in level 9         | To be named, shuffled | 23      |

### Space, levels 11 to 17

The robot moves cell by cell in a closed room. It can make a quarter turn left or right, and move forward. Moving forward into a wall leaves it in place. Touching a side tells whether it is free or blocked, for 0 points.

| Level | Room                                 | Turn | Forward | Wall | Sensors            | Start                 | Minimum |
| ----- | ------------------------------------ | ---- | ------- | ---- | ------------------ | --------------------- | ------- |
| 11    | Square of 2 × 2 cells                | −1   | +3      | −3   | None               | Given, fixed          | 9       |
| 12    | Corridor of 2 cells                  | −1   | +4      | −4   | None               | To be named, shuffled | 10      |
| 13    | Ring of 8 cells around a wall        | −4   | +4      | −10  | Front              | Given, shuffled       | 7       |
| 14    | As in level 13                       | −4   | +4      | −10  | Front              | To be named, shuffled | 7       |
| 15    | Loop of 12 cells                     | −4   | +4      | −10  | Front, left, right | Given, fixed          | 5       |
| 16    | As in level 15, different start cell | −4   | +4      | −10  | Front, left, right | To be named, shuffled | 7       |
| 17    | As in level 16                       | 0    | +2      | −2   | Front, left, right | To be named, shuffled | 7       |

Here are the exact maps. `#` is a wall, `.` a free cell and `S` the start cell. The robot always starts facing the **bottom** of these maps.

```
Level 11    Level 12    Levels 13, 14    Level 15    Levels 16, 17
####        ###         #####            ######      ######
#S.#        #S#         #...#            #....#      #....#
#..#        #.#         #S#.#            #S##.#      #.##.#
####        ###         #...#            #.#..#      #.#S.#
                        #####            #...##      #...##
                                         ######      ######
```

Read this way, turning left from the bottom points the robot to the right of the map. When shapes are given, the left half-circle turns left, the triangle up moves forward and the right half-circle turns right. The square touches the front and the two trapezoids touch the sides. Green means free and red means wall.

### Two players, levels 1.00 and 1.01

Each player has two commands and does not see the other's choice before having played. Both players receive the same points.

| Level | Points                                                                                                         | Hidden world                                                     | Start                                      |
| ----- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------ |
| 1.00  | +1 if both players choose the same command, otherwise 0                                                        | Two robots face to face rotate around the same center            | Colors given, shapes to be named, shuffled |
| 1.01  | +1 if both players change commands compared with their previous move, otherwise 0. The first move is worth +1. | The same two robots, which turn around when they change together | Shapes and colors given, shuffled          |

Ten successes in a row are needed to win. A player's choice blinks and can no longer be changed until the other has played.

### Objects, levels 2.00 to 2.02

| Level | Commands and points                                                                                                                                       | Hidden world                                                             | Start                 | Minimum |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------- | ------- |
| 2.00  | Touch left, touch right: 0, shows the side. Flip left, flip right: 0, shows the new side. Touch both: 0 if none or only one is good, **+10** if both are. | Two tiles side by side, both on their bad side at the start.             | Given, fixed          | 3       |
| 2.01  | As in level 2.00                                                                                                                                          | As in level 2.00                                                         | To be named, shuffled | 3       |
| 2.02  | Touch: 0, shows the side. Flip: 0, shows the new side. Go to the other side: +1 if both sides are good, otherwise 0.                                      | A two-sided object that pivots half a turn, both sides bad at the start. | Given, shuffled       | 13      |

In level 2.00, "touch both" gives red, orange or green depending on whether zero, one or two sides are good.
