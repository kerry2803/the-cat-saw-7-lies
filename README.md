# The Cat Saw 7 Lies — 200 Cozy Rooms

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kerry2803/the-cat-saw-7-lies/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kerry2803/the-cat-saw-7-lies/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game about cozy rooms that lie — and the one witness
who saw everything. **Miso the cat** sits between the two panels, turns her
face and pupils toward the quadrant hiding the next lie, and says it in her
speech bubble ("Miso stares up-right… a lie hides there"): read her gaze,
then tap either panel where the rooms disagree. Scale: **200 rooms**
(10 room types × 20 seeds), **5 / 7 / 10 / 12 lies** per room — **up to
2,400 lies** in all.

## Scale (honest numbers)

- **200 rooms** — 10 room types (Kitchen, Bedroom, Workshop, Café, Garden
  Shed, Library, Bathroom, Nursery, Bakery, Attic) × 20 seeds each,
  every one generated procedurally from its seed.
- **5 / 7 / 10 / 12 lies** per room, your choice — the classic progression,
  up to 2,400 lies across all 200 rooms.
- 5 kinds of lie, applied as explicit mutations so the count is always
  exact: an object **vanishes**, **changes colour**, **grows or shrinks**,
  **becomes something else**, or **changes number** (3 books become 5).
- 24 code-drawn object kinds (kettles, ducks, keys, cakes, watering cans…).

## How it plays

- Tap **either panel** — the found-ring mirrors on both, with a ✓ badge
  (meaning is never colour alone). Generous tap radius, big counter.
- **Miso's stare** is the hint system: her pupils and whiskers point at the
  quadrant hiding a lie, and her speech bubble says it in words.
- **Relax mode** by default — no clock, no lives. Wrong taps just make
  Miso blink. **Blitz 60s** is there when you want pressure.
- 3 hints per room (amber dashed ring, costs a star), stars per room,
  a 200-room map with progress saved locally, a daily room, and an
  end-of-room **reveal** that rings every lie you missed in blue.
- Keyboard: `H` hint, `N` next room, `R` reveal, `M` map, `1–4` lie count.

Every difference is readable at thumbnail size — whole objects vanish,
swap, recolour or change count; nothing hides in a 2-pixel shift. All art
is vector code-drawn on canvas, so it stays crisp at any zoom and the game
runs fully offline with zero network requests.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the entry dossier
```

## Layout

- `game/index.html` + `game/style.css` — page and big-text UI
- `game/rooms.js` — seeded room generator, mutation engine, vector renderer
- `game/game.js` — Miso's gaze, tap logic, modes, map, progress
- `screenshots/` — 4 deterministic renders (`?shot=cover|map|hint|complete`)
- `main.ts` / `vendor/makefun-game.ts` — make.fun entry packaging

MIT licensed. No libraries, no assets, no network.
