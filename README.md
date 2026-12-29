# Cobalt Capstan

A maritime deep-crust mining arcade game built with HTML5, CSS3, Vanilla JavaScript (ES Modules), and HTML5 Canvas. Turn the cobalt alloy capstan, manage anchor chain tension, lock the ratchet brake, and haul sunken relics past shifting underground currents and magnetic ore tremors.

## Features

- **Responsive DPR-Aware Canvas**: Deep-crust rock formations, mining tunnels with flickering amber lamps, industrial steel gantries, glowing cobalt crystal deposits, shifting currents, rising sparks, and magnetic tremor screen-shake.
- **Cobalt Alloy Capstan Machinery**: Two counter-rotating capstan nodes, toothed ratchet wheels with animated pawls, linked anchor chains, flanking heavy barges, and angled bumper walls.
- **Core & Indirect Rebound Physics**:
  - Ratchet tooth indexing, hauling force, trim imbalance efficiency, and tension decay.
  - Heavy barges move solely through chain-generated tension (no direct push bypass) and rebound directionally off angled bumper walls.
- **Environmental Challenges & Collisions**: Shifting currents, dynamic water drag, unstable mining surfaces, magnetic ore tremor warnings/active hazards, bumper impact damage, and chain-break conditions (`OVERLOAD` and `TREMOR_SNAP`).
- **6 Main Levels + 3 Bonus Stages**:
  1. `Cobalt Extraction` (tutorial, 1 barge, no tremors)
  2. `Shifting Current Passage` (stronger currents, 2 barges, angled bumpers)
  3. `Twin Capstan Junction` (coordinated hauling, complex rebounds)
  4. `Magnetic Ore Inferno` (magnetic tremors, unstable chains)
  5. `Subterranean Chainworks` (branching routes, intense currents)
  6. `Cobalt Core Collapse` (extreme tremors & final haul)
  - Bonus stages (`js/bonus-stages.js`): `Magnetic Minefield`, `Broken Ratchet Works`, and `Cobalt Abyss`.
- **Scoring, Ratings & Progress Saving**: Breakdown by hauling distance, tension efficiency, indirect rebounds, completion time, and barge integrity (`S`/`A`/`B`/`C` ratings & achievements), plus sequential level unlocking saved in `localStorage`.
- **Procedural Web Audio**: Zero-asset synthesized ratchet clicks, chain movement ticks, and underground ambient drone (`js/audio.js`).

## Controls

| Action | Input |
| :--- | :--- |
| Haul / Build Tension | Hold `Space` / `W` / `↑` or Left Click / Touch |
| Slack / Ease Tension Faster | Hold `S` / `↓` |
| Rotate Capstan Trim (`[-1, 1]`) | `A` / `Q` / `←` (Left), `D` / `E` / `→` (Right), or Mouse Wheel |
| Toggle Ratchet Brake | `R` or Right Click |
| Barge Hauling Assist | Hold `B` or `Shift` while hauling |
| Pause / Resume | `P` |

## Running Locally

Because the game uses ES modules (`<script type="module">`), serve the folder over a local HTTP server instead of opening `index.html` via `file://`:

```bash
# Using Python
python -m http.server 8000

# Or using Node
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Project Structure

```text
index.html              # Game shell, HUD, level selector, and overlays
style.css               # Responsive layout and cobalt maritime theme
js/
  config.js             # Physics constants and palette tokens
  state.js              # Game state factory and reset helpers
  capstan-physics.js    # Ratchet indexing, hauling force, and tension math
  barge-physics.js      # Indirect chain force & directional bumper rebound
  hazards.js            # Currents, water drag, surface instability, tremors
  collisions.js         # Bumper impacts, barge damage, chain break checks
  levels.js             # Main levels 1–6 registry, hints, and outcomes
  level1.js             # Level 1 tutorial rules & outcome helper
  bonus-stages.js       # Bonus stages 7–9 definitions & outcomes
  progress.js           # Sequential unlocking & localStorage persistence
  scoring.js            # Score breakdown, ratings, and achievements
  advanced-mechanics.js # Dual sync, reinforcement, precision ratchet, release
  enhancements.js       # Rotating bumpers, reinforced chains, surges, gears
  machinery.js          # Reusable capstan nodes, ratchets, chains, barges
  renderer.js           # Layered deep-crust environment & atmospheric lighting
  audio.js              # Web Audio API procedural SFX & ambient drone
  game.js               # Main loop, input handling, and UI sync
  main.js               # Entry point
```
