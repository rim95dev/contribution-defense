#!/usr/bin/env node
// Renders the showcase scenarios in examples/.
// Every scenario is fought under the SAME conditions (see BASE): same day
// seed, so the same monsters attack in the same order with the same
// artillery pattern; same arrow count; same castle HP. The contribution
// graph is the only thing that differs, which is the whole point of the
// line-up.
// It also writes examples/monsters/<id>-<theme>.svg: one portrait per
// catalog entry, used by the README to show what you can switch to.
//   dense   - a maxed-out contribution year (synthetic)
//   current - the real graph of DEFENSE_LOGIN (needs a token; skipped without)
//   sparse  - a nearly empty year (synthetic)
// dense and sparse need no token and touch no state.
const fs = require("fs");
const path = require("path");
const { render, fetchCalendar, MONSTERS, monsterSprite } = require("./battle.js");

const OUT = path.join(__dirname, "..", "examples");

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return (s >>> 8) / 16777216;
  };
}

function denseWeeks(rand) {
  const weeks = [];
  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const weekend = d === 0 || d === 6;
      const r = rand();
      let level;
      if (r < 0.03) level = 0;
      else if (weekend) level = r < 0.5 ? 1 : 2;
      else level = r < 0.25 ? 2 : r < 0.75 ? 3 : 4;
      days.push({ count: level * 3, level });
    }
    weeks.push(days);
  }
  return weeks;
}

function sparseWeeks(rand) {
  const weeks = [];
  for (let w = 0; w < 53; w++) {
    weeks.push(Array.from({ length: 7 }, () => ({ count: 0, level: 0 })));
  }
  for (const w of [4, 11, 19, 26, 33, 41, 48]) {
    const d = 1 + Math.floor(rand() * 5);
    weeks[w][d] = { count: 1, level: rand() < 0.7 ? 1 : 2 };
  }
  return weeks;
}

// The shared conditions. Change these and every example changes together.
const BASE = {
  seed: "showcase",     // same scenery, same monsters, same artillery timing
  yesterdayCount: 3,    // 3 arrows: enough to kill every monster, so the
                        // full cycle is visible and the castle survives
  state: { hp: 70 },    // a partly damaged gauge, so the gauge reads as a gauge
};

// One portrait per monster, for the README's pick-one table.
function writePortraits() {
  const dir = path.join(OUT, "monsters");
  fs.mkdirSync(dir, { recursive: true });
  const scale = 6, pad = 4;
  for (const mon of MONSTERS) {
    const w = mon.grid[0].length * scale + pad * 2;
    const h = mon.grid.length * scale + pad * 2;
    for (const theme of ["light", "dark"]) {
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
        `<title>${mon.id}</title>` +
        `<g transform="translate(${pad} ${pad})">${monsterSprite(mon, theme, scale)}</g>` +
        `</svg>\n`;
      fs.writeFileSync(path.join(dir, `${mon.id}-${theme}.svg`), svg);
    }
  }
  console.log(`rendered portraits: ${MONSTERS.map((m) => m.id).join(", ")}`);
}

async function main() {
  writePortraits();

  const scenarios = [
    { ...BASE, name: "dense", weeks: denseWeeks(lcg(7)) },
    { ...BASE, name: "sparse", weeks: sparseWeeks(lcg(42)) },
  ];

  // The real graph, rendered under exactly the same conditions as the rest.
  if (process.env.GITHUB_TOKEN || process.env.GH_TOKEN || process.env.INPUT_GITHUB_TOKEN) {
    try {
      const { weeks, total } = await fetchCalendar();
      scenarios.push({ ...BASE, name: "current", weeks });
      console.log(`fetched current graph: ${total} contributions, ${weeks.length} weeks`);
    } catch (e) {
      console.warn(`skipping "current": ${e.message}`);
    }
  } else {
    console.log('skipping "current": no token (set GH_TOKEN to refresh it)');
  }

  fs.mkdirSync(OUT, { recursive: true });
  for (const sc of scenarios) {
    for (const theme of ["light", "dark"]) {
      fs.writeFileSync(path.join(OUT, `${sc.name}-${theme}.svg`), render(theme, sc));
    }
    console.log(`rendered example: ${sc.name}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
