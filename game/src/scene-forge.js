"use strict";
/* Parallax Postcards — scene forge.
   Builds one postcard deterministically from its index: a seeded scatter
   of painted props in three depth bands (far, mid, near — the parallax),
   then chooses exactly 15 props and applies 15 different tricks to the
   altered copy. Same index, same card, on every machine, forever. */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROP_PALETTE = [
  "#c8432b", "#14635d", "#d99a26", "#31517d", "#7a3b69", "#e4572e",
  "#2e7d4f", "#b03a5b", "#40618c", "#8a6844", "#1f7a8c", "#cc7722",
];
const LETTERS = "ABCDEFGHJKMNPRSTUVXYZ";

function forgeCard(cardIndex) {
  const realm = realmOfCard(cardIndex);
  const rand = mulberry32(0x9e3779b9 ^ (cardIndex * 2654435761));
  const props = [];
  const bandPlan = [
    { band: 0, count: 34, yMin: 58,  yMax: 168, sizeMin: 9,  sizeMax: 17 },
    { band: 1, count: 32, yMin: 168, yMax: 292, sizeMin: 15, sizeMax: 26 },
    { band: 2, count: 26, yMin: 292, yMax: 398, sizeMin: 23, sizeMax: 38 },
  ];
  for (const plan of bandPlan) {
    const placed = [];
    let guard = 0;
    while (placed.length < plan.count && guard < 4000) {
      guard += 1;
      const x = 26 + rand() * 508;
      const y = plan.yMin + rand() * (plan.yMax - plan.yMin);
      const size = plan.sizeMin + rand() * (plan.sizeMax - plan.sizeMin);
      let crowded = false;
      for (const other of placed) {
        const dx = other.x - x;
        const dy = (other.y - y) * 1.7;
        if (dx * dx + dy * dy < (size + other.size) * (size + other.size) * 0.62) {
          crowded = true;
          break;
        }
      }
      if (crowded) continue;
      const shape = realm.shapes[Math.floor(rand() * realm.shapes.length)];
      const prop = {
        id: props.length,
        shape,
        x, y, size,
        band: plan.band,
        color: PROP_PALETTE[Math.floor(rand() * PROP_PALETTE.length)],
        flip: rand() < 0.5 ? 1 : -1,
        tilt: (rand() - 0.5) * 0.22,
        stripes: Math.floor(rand() * 4),
        letter: LETTERS[Math.floor(rand() * LETTERS.length)],
        pattern: Math.floor(rand() * 3),
        ring: false,
        glow: false,
        halo: false,
        ghost: false,
        outline: true,
        shadowTwin: false,
        upsideDown: false,
        hidden: false,
      };
      placed.push(prop);
      props.push(prop);
    }
  }
  props.sort((a, b) => a.y - b.y);
  props.forEach((prop, i) => { prop.id = i; });

  /* Choose 15 well-spread props to trick: shuffle, then greedily keep
     candidates that sit far from every already-chosen trick. */
  const shuffled = props.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
  }
  const chosen = [];
  for (const candidate of shuffled) {
    if (chosen.length >= DIFFS_PER_CARD) break;
    if (candidate.size < 13) continue;
    let farEnough = true;
    for (const other of chosen) {
      const dx = other.x - candidate.x;
      const dy = other.y - candidate.y;
      if (dx * dx + dy * dy < 74 * 74) { farEnough = false; break; }
    }
    if (farEnough) chosen.push(candidate);
  }
  for (const candidate of shuffled) {
    if (chosen.length >= DIFFS_PER_CARD) break;
    if (!chosen.includes(candidate) && candidate.size >= 13) chosen.push(candidate);
  }

  const tricks = TRICK_KINDS.slice();
  for (let i = tricks.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = tricks[i]; tricks[i] = tricks[j]; tricks[j] = tmp;
  }

  const altered = props.map((prop) => Object.assign({}, prop));
  const differences = chosen.map((prop, i) => {
    const trick = tricks[i % tricks.length];
    const target = altered[prop.id];
    applyTrick(target, trick, rand, realm);
    return {
      id: i,
      propId: prop.id,
      trick,
      x: prop.x,
      y: prop.y,
      radius: Math.max(26, prop.size * 1.55),
      found: false,
    };
  });

  return {
    index: cardIndex,
    realm,
    name: cardName(cardIndex),
    original: props,
    altered,
    differences,
    propCount: props.length,
  };
}

function applyTrick(prop, trick, rand, realm) {
  switch (trick) {
    case "vanished":
      prop.hidden = true;
      break;
    case "recolored": {
      const choices = PROP_PALETTE.filter((color) => color !== prop.color);
      prop.color = choices[Math.floor(rand() * choices.length)];
      break;
    }
    case "grew":
      prop.size *= 1.55;
      break;
    case "shrank":
      prop.size *= 0.58;
      break;
    case "flipped":
      prop.flip *= -1;
      prop.tilt += 0.35;
      break;
    case "tilted":
      prop.tilt += 0.85;
      break;
    case "swapped shape": {
      const others = realm.shapes.filter((shape) => shape !== prop.shape);
      prop.shape = others[Math.floor(rand() * others.length)];
      break;
    }
    case "gained a ring":
      prop.ring = true;
      break;
    case "lost its stripes":
      prop.stripes = 0;
      prop.pattern = (prop.pattern + 1) % 3;
      break;
    case "moved house":
      prop.x += prop.x < 280 ? 46 : -46;
      prop.y += prop.y < 210 ? 26 : -26;
      break;
    case "turned ghost-pale":
      prop.ghost = true;
      break;
    case "gained a twin shadow":
      prop.shadowTwin = true;
      break;
    case "changed its letter": {
      let next = LETTERS[Math.floor(rand() * LETTERS.length)];
      if (next === prop.letter) next = "Q";
      prop.letter = next;
      prop.ring = true;
      break;
    }
    case "started glowing":
      prop.glow = true;
      break;
    case "lost its outline":
      prop.outline = false;
      prop.color = "#f2e3c2";
      break;
    case "turned upside down":
      prop.upsideDown = true;
      break;
    case "gained a halo":
      prop.halo = true;
      break;
    case "swapped pattern":
      prop.pattern = (prop.pattern + 1) % 3;
      prop.stripes = (prop.stripes + 2) % 4;
      break;
    default:
      prop.ring = true;
  }
}

function verifyCard(card) {
  const problems = [];
  if (card.differences.length !== DIFFS_PER_CARD) {
    problems.push("expected " + DIFFS_PER_CARD + " differences, got " + card.differences.length);
  }
  const trickSet = new Set(card.differences.map((diff) => diff.trick));
  if (trickSet.size !== card.differences.length) {
    problems.push("tricks are not all different on this card");
  }
  for (const diff of card.differences) {
    const before = card.original[diff.propId];
    const after = card.altered[diff.propId];
    if (JSON.stringify(before) === JSON.stringify(after)) {
      problems.push("difference " + diff.id + " (" + diff.trick + ") changed nothing");
    }
  }
  return problems;
}

function verifyWholeAtlas() {
  let totalDiffs = 0;
  let totalProps = 0;
  const problems = [];
  for (let i = 0; i < TOTAL_CARDS; i += 1) {
    const card = forgeCard(i);
    totalDiffs += card.differences.length;
    totalProps += card.propCount;
    for (const problem of verifyCard(card)) problems.push(card.name + ": " + problem);
  }
  return { cards: TOTAL_CARDS, totalDiffs, totalProps, problems };
}
