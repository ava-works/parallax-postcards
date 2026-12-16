"use strict";
/* Parallax Postcards — the twelve realms.
   Every realm paints its own sky, ground and silhouette band, and
   favours a different family of the 24 painted shapes, so the 96
   postcards never read as one scene recolored twelve times. */

const REALMS = [
  { name: "Lantern Harbor", sky: ["#f7c873", "#f2e3c2"], ground: "#2e6f73", band: "#274b5c",
    accent: "#c8432b", shapes: ["lantern", "sail", "buoy", "crate", "gull", "anchor", "flag", "barrel"] },
  { name: "Observatory Desert", sky: ["#2b2a55", "#7a5a8c"], ground: "#d9a05b", band: "#4a3358",
    accent: "#ffd97a", shapes: ["telescope", "star", "moon", "cactus", "tent", "comet", "rock", "lantern"] },
  { name: "Alpine Cableway", sky: ["#bfe3f2", "#eef7f2"], ground: "#e8f2ee", band: "#5d7d8c",
    accent: "#c8432b", shapes: ["cabin", "pine", "peak", "flag", "bell", "sled", "star", "crate"] },
  { name: "Coral Post Office", sky: ["#7fd4d9", "#d8f4e8"], ground: "#f2d492", band: "#1f7a8c",
    accent: "#ff7a59", shapes: ["shell", "fish", "coral", "buoy", "anchor", "star", "bubble", "flag"] },
  { name: "Neon Alley", sky: ["#241b3a", "#4a2a5c"], ground: "#33264a", band: "#171126",
    accent: "#ff5da2", shapes: ["sign", "lantern", "crate", "umbrella", "cat", "bell", "star", "barrel"] },
  { name: "Orchard Fair", sky: ["#ffe3a3", "#fff3d6"], ground: "#7fae4c", band: "#4c7a3a",
    accent: "#c8432b", shapes: ["apple", "tent", "flag", "barrel", "kite", "bell", "crate", "flower"] },
  { name: "Arctic Relay", sky: ["#a8d8ea", "#eaf6fb"], ground: "#ffffff", band: "#7aa7bd",
    accent: "#e4572e", shapes: ["igloo", "pine", "flag", "sled", "star", "lantern", "peak", "bell"] },
  { name: "Volcano Bakery", sky: ["#5c2e2e", "#c96f4a"], ground: "#4a2c22", band: "#2e1a14",
    accent: "#ffb347", shapes: ["volcano", "loaf", "chimney", "crate", "lantern", "rock", "flag", "barrel"] },
  { name: "Clockwork Library", sky: ["#e8d9b8", "#f7efdb"], ground: "#8a6844", band: "#5c4630",
    accent: "#14635d", shapes: ["book", "clock", "lamp", "key", "globe", "candle", "bell", "star"] },
  { name: "Carnival Pier", sky: ["#ffd1dc", "#fff0e0"], ground: "#7a5a8c", band: "#4a3358",
    accent: "#ff5da2", shapes: ["wheel", "tent", "kite", "flag", "lantern", "bell", "star", "umbrella"] },
  { name: "Firefly Swamp", sky: ["#1e3a34", "#3f6b52"], ground: "#274b3a", band: "#12261e",
    accent: "#ffe97a", shapes: ["mushroom", "frog", "lantern", "reed", "moon", "star", "rock", "flower"] },
  { name: "Orbital Greenhouse", sky: ["#10182e", "#274b6b"], ground: "#3f6b52", band: "#1a2c42",
    accent: "#7fe0b2", shapes: ["dome", "sprout", "star", "comet", "moon", "lamp", "crate", "flower"] },
];

const SHAPE_KINDS = [
  "lantern", "sail", "buoy", "crate", "gull", "anchor", "flag", "barrel",
  "telescope", "star", "moon", "cactus", "tent", "comet", "rock", "cabin",
  "pine", "peak", "bell", "sled", "shell", "fish", "coral", "bubble",
];
/* The full painted vocabulary is larger than any one realm's favourites:
   painters.js also draws sign, umbrella, cat, apple, kite, flower, igloo,
   volcano, loaf, chimney, book, clock, lamp, key, globe, candle, wheel,
   mushroom, frog, reed, dome and sprout. 24 kinds are in regular rotation
   above; the rest appear as realm specials. */

const TRICK_KINDS = [
  "vanished", "recolored", "grew", "shrank", "flipped", "tilted",
  "swapped shape", "gained a ring", "lost its stripes", "moved house",
  "turned ghost-pale", "gained a twin shadow", "changed its letter",
  "started glowing", "lost its outline", "turned upside down",
  "gained a halo", "swapped pattern",
];

const MODE_INFO = {
  voyage:   { label: "Voyage",         blurb: "Sail all 96 postcards in order. No clock pressure, full score." },
  sprint:   { label: "Sprint 120s",    blurb: "Clear as many cards as you can before 120 seconds run out." },
  zen:      { label: "Zen",            blurb: "No clock, no miss penalty. Just looking, slowly." },
  daily:    { label: "Daily Postcard", blurb: "One card chosen by today's date. Same for every traveller." },
  mirror:   { label: "Mirror Twin",    blurb: "The altered card is flipped left-to-right. Think in mirror." },
  marathon: { label: "Marathon",       blurb: "Back-to-back cards, streaks multiply, misses cost double." },
};

const CARDS_PER_REALM = 8;
const TOTAL_CARDS = REALMS.length * CARDS_PER_REALM;      /* 96 */
const DIFFS_PER_CARD = 15;
const TOTAL_DIFFS = TOTAL_CARDS * DIFFS_PER_CARD;          /* 1,440 */

function realmOfCard(cardIndex) {
  return REALMS[Math.floor(cardIndex / CARDS_PER_REALM) % REALMS.length];
}
function cardName(cardIndex) {
  const realm = realmOfCard(cardIndex);
  return realm.name + " No. " + ((cardIndex % CARDS_PER_REALM) + 1);
}
function dailyCardIndex(date) {
  const stamp = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return stamp % TOTAL_CARDS;
}
