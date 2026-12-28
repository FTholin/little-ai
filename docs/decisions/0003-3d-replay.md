# 3. The 3D replay

Date: December 28, 2026

## Decision

- `packages/world3d` has two layers. A script turns a move already computed by the engine into a step: what the robot meets, what it does, and what the world looks like afterwards. The scene then animates that step. Neither one decides points or results.
- The same steps feed three outputs: the 3D scene, the written description of the move, and a drawing for devices without 3D. They cannot disagree.
- An animation always ends on the world described by its step. A faster player cuts the animation short, but never sees a wrong world.
- three.js is used directly, without React Three Fiber. There is one scene, changed only by the steps, so another layer would add weight without making it simpler.
- The robot is modeled in code rather than loaded from a glTF file. It is lighter, needs no loader, and its cartoon style (flat tones and a black outline) comes from two small shaders.
- The replay continues the game in progress, but forgets which tiles were met: the world is discovered again from the moment the light turns on.
- Turning the light on is an address, `#replay-3`, so the back button turns it off.

## Performance

- The 3D code is only downloaded when the replay opens. `pnpm size` gives it its own limit.
- A picture is only drawn when something moves. There are no real lights or shadows.
- If the pictures come too slowly, their resolution goes down until they are smooth.
