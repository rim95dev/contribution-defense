# Contribution Defense

Your GitHub contribution graph collapses into a castle wall and defends your profile — one battle every night.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/dense-dark.svg">
  <img alt="Contribution Defense — a wall at full strength" src="examples/dense-light.svg" width="100%">
</picture>

When your profile loads, a full year of contributions appears in its original graph shape, then gravity pulls every cell down into a brick wall, stacked week by week. Then the monsters arrive. If you committed yesterday, the castle fights back with arrows. If you didn't, you get to watch your wall crumble.

Every scene is an animated SVG rendered daily by GitHub Actions. No JavaScript, no external services, no dependencies.

## Game rules

| Element | Meaning |
|---|---|
| Wall | Your last year of contributions. Each week's active days stack into bricks, keeping GitHub's own color levels |
| Arrows | One arrow per commit you made yesterday. They execute the monsters smashing your wall |
| Castle HP | −10 on a zero-commit day, +commits (max +5) repaired on an active day. Shown as a pixel gauge above the keep |
| Fall | At 0 HP the kingdom falls and a new run starts the next day. Your longest survival is kept as a record |
| Alert | Zero commits yesterday means no arrows. The monster smashes a brick and strolls away unharmed |

HP, run count, and the survival record persist in `state.json`. On first install, the last 8 weeks of activity are replayed so your kingdom starts with a believable chronicle instead of a blank slate.

## The battle

Monsters attack one at a time — the next spawns only when one dies. Broken bricks stay broken for the entire siege; nothing gets repaired mid-run.

1. **March** — a monster walks up to the nearest standing wall column and smashes it brick by brick, advancing only through ground it has already cleared
2. **Artillery** — meanwhile the enemy camp on the far left lobs missiles at random spots on the wall. Each impact carves a plus-shaped hole of five bricks, and any bricks left hanging above the crater drop down under gravity
3. **Arrows** — yesterday's commits (up to 3) execute the monsters one by one. On a defended day the siege ends with the wall cratered but standing
4. **Out of arrows** — the last monster cannot be stopped. The wall falls between hammer and artillery, the monster pounds on the gate, and the camp bombards the castle into rubble
5. **Reset** — only then does the siege restart, and the whole year of contributions falls back into place under gravity, exactly like the opening

The timeline length adapts to your graph, roughly 20–30 seconds per siege.

## Examples

All three are fought under identical conditions — same day seed, so the same
artillery pattern and the same scenery, three arrows, castle at 70 HP. The
contribution graph is the only thing that changes.

### A wall at full strength — a year of near-daily commits

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/dense-dark.svg">
  <img alt="dense example" src="examples/dense-light.svg" width="100%">
</picture>

All 53 weeks stand six to seven bricks tall. Three waves come and all three die on the arrows; the wall ends the siege cratered but standing.

### My graph right now — a wall with a five-month gap

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/current-dark.svg">
  <img alt="current example" src="examples/current-light.svg" width="100%">
</picture>

A snapshot of [@rim95dev](https://github.com/rim95dev) as of 2026-12-23: 297 contributions. A stub of wall at the far left, then twenty-one weeks of bare field, then a solid run across the back half of the year. Same three waves, same three arrows as above — they just have far less to chew through. This image does not update; the live version is on [my profile](https://github.com/rim95dev), where the real arrow count and HP apply.

### Barely any wall — 7 commits in a year

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/sparse-dark.svg">
  <img alt="sparse example" src="examples/sparse-light.svg" width="100%">
</picture>

Seven lonely bricks. The first wave flattens the lot before a second one is even needed — the other two arrows never get used.

## Set it up on your profile

This repository is a GitHub Action. In your profile repository (`<username>/<username>`):

1. Create `.github/workflows/defense.yml` from [`templates/defense.yml`](templates/defense.yml) — its core is just:

   ```yaml
   - uses: actions/checkout@v4
   - uses: rim95dev/contribution-defense@v1
   # …then commit dist/ and state.json (see the template)
   ```

2. Add this to your profile `README.md`:

   ```html
   <picture>
     <source media="(prefers-color-scheme: dark)" srcset="dist/defense-dark.svg">
     <img alt="Contribution Defense" src="dist/defense-light.svg" width="100%">
   </picture>
   ```

3. Push, open the Actions tab, and run the `Contribution Defense` workflow once manually (**Run workflow**). This creates `dist/` and `state.json`, and the image goes live. From then on the battle runs automatically every night (edit the cron to match your timezone).

No token setup required — it runs on the default `GITHUB_TOKEN` and auto-detects the repository owner. To count private-repo activity, enable *Private contributions* in your GitHub profile settings.

Prefer zero dependencies? Copy [`scripts/battle.js`](scripts/battle.js) into your profile repo instead and replace the `uses:` step with `run: node scripts/battle.js` — the script is a single dependency-free file.

### Action inputs

| Input | Default | Meaning |
|---|---|---|
| `github_token` | `${{ github.token }}` | Token used to read the contribution calendar |
| `user` | repository owner | GitHub login to render |
| `monster` | `goblin` | Which monster attacks: `goblin`, `slime`, `crawler`, `ghost` or `crab` |
| `output_dir` | `dist` | Where `defense-light.svg` / `defense-dark.svg` are written |
| `state_file` | `state.json` | Path of the persistent battle-state file |

## Customization

Balance constants at the top of `scripts/battle.js`:

| Constant | Default | Meaning |
|---|---|---|
| `HP_LOSS` | 10 | HP lost per zero-commit day |
| `REPAIR_CAP` | 5 | Max HP repaired per day |
| `REPLAY_DAYS` | 56 | Days of history replayed on first install |
| `THEMES` | GitHub palette | Scenery colors; the attacker's come from its `tint` |
| `MONSTER_ID` | `"goblin"` | Fallback monster when the `monster` input is unset |
| `MONSTERS` | 5 designs | The catalog `MONSTER_ID` picks from |

### The monster

One monster attacks, every wave, all year. On a profile, pick which one with
the `monster` input:

```yaml
      - uses: rim95dev/contribution-defense@v1
        with:
          monster: crab
```

The next nightly run picks it up; nothing else has to change. Running the
script directly, set `DEFENSE_MONSTER` or edit the default in
`scripts/battle.js`:

```sh
DEFENSE_MONSTER=crab node scripts/battle.js
```

The camp on the far left flies the same colors, so swapping the monster
swaps its whole faction — tent, banner and missiles included. The campfire
stays fire-colored and the castle keeps its own flag. A name that is not in
the catalog fails loudly at startup rather than rendering something
unexpected.

| | Name | Color | |
|---|---|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/monsters/goblin-dark.svg"><img alt="goblin" src="examples/monsters/goblin-light.svg" height="54"></picture> | `goblin` | Rust | The original |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/monsters/slime-dark.svg"><img alt="slime" src="examples/monsters/slime-light.svg" height="54"></picture> | `slime` | Teal | Round and soft; sits closest to the green of the wall |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/monsters/crawler-dark.svg"><img alt="crawler" src="examples/monsters/crawler-light.svg" height="54"></picture> | `crawler` | Amber | Six legs, so the walk reads clearly even at this size |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/monsters/ghost-dark.svg"><img alt="ghost" src="examples/monsters/ghost-light.svg" height="54"></picture> | `ghost` | Mist | Tattered hem, never quite touching the ground |
| <picture><source media="(prefers-color-scheme: dark)" srcset="examples/monsters/crab-dark.svg"><img alt="crab" src="examples/monsters/crab-light.svg" height="54"></picture> | `crab` | Violet | Side claws; the strongest contrast in both themes |

#### Drawing your own

`MONSTERS` in the same file is the catalog. An entry is an 11x9 pixel grid
plus a color set, and that is all a monster is — so a new one is one more
entry, with nothing else to touch:

```js
{
  id: "slime",
  tint: {
    light: ["#1f9b8e", "#146b62", "#06302b", "#79d8cd"], // body, base, eye, accent
    dark:  ["#2fc0b0", "#17776c", "#082a26", "#8fe6dc"],
  },
  grid: [
    "...........",
    "....BBB....",   // B body   D dark base
    "..BBBBBBB..",   // E eye    L light accent
    ".BBBBBBBBB.",   // . transparent
    ".BBEBBBEBB.",
    "BBBBBBBBBBB",
    "BBBBBBBBBBB",
    "BBBBBBBBBBB",
    "DDDDDDDDDDD",
  ],
}
```

Grids must be 11 columns by 9 rows; they are drawn at scale 2, so a monster
occupies 22x18 on screen. `tint` is the faction's whole palette — the camp
and the death burst read from it too, so colors are never set twice. Avoid greens — the wall is green, and a
green monster vanishes into it the moment it starts swinging.

Environment variables:

| Variable | Purpose |
|---|---|
| `DEFENSE_LOGIN` | Render another account's graph (default: repo owner) |
| `DEFENSE_TEST_ARROWS` | Force the arrow count (for testing the choreography) |

Regenerate the showcase with `node scripts/examples.js`. `dense` and `sparse`
need no token; `current` is only refreshed when `GH_TOKEN` is set. The shared
conditions live in `BASE` at the top of that script — change them there and
all three examples move together.

## How it works

- Fetches a year of contributions (date, count, level) via the GitHub GraphQL `contributionCalendar`
- A state machine in `state.json` accumulates one battle result per day (idempotent — safe to run multiple times a day)
- The whole scene is pure SVG and CSS keyframes. GitHub READMEs never execute JavaScript inside `<img>`, but CSS animations inside an SVG do play, so the gravity intro and the combat choreography are all synchronized CSS timelines
- Renders light and dark variants, switched with `<picture>` to match the viewer's theme

## License

[MIT](LICENSE)
