"use strict";
/* Parallax Postcards — painters.
   Every prop is drawn with plain canvas paths: no images, no network.
   46 shape kinds share a small kit of primitives (disc, triangle, flag,
   box, arch) so each realm reads as one hand-painted family. */

function paintBackdrop(ctx, realm, seed) {
  const rand = mulberry32(seed * 7919 + 13);
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, realm.sky[0]);
  sky.addColorStop(1, realm.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 560, 420);

  /* distant sun / moon disc, same place on both cards */
  ctx.fillStyle = "rgba(255,244,200,0.9)";
  ctx.beginPath(); ctx.arc(472, 62, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(90,60,20,0.35)"; ctx.lineWidth = 2; ctx.stroke();

  /* far silhouette band: rolling rooftops / dunes / ridge */
  ctx.fillStyle = realm.band;
  ctx.beginPath();
  ctx.moveTo(0, 190);
  for (let x = 0; x <= 560; x += 40) {
    ctx.lineTo(x, 150 + Math.sin((x + seed * 37) / 63) * 26 + rand() * 8);
  }
  ctx.lineTo(560, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();

  /* mid ground */
  ctx.fillStyle = realm.ground;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= 560; x += 56) {
    ctx.lineTo(x, 282 + Math.cos((x + seed * 21) / 71) * 14);
  }
  ctx.lineTo(560, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();

  /* scattered ground texture dots, identical on both cards */
  ctx.fillStyle = "rgba(255,255,255,0.20)";
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * 560;
    const y = 250 + rand() * 165;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + rand() * 2.2, 0, Math.PI * 2); ctx.fill();
  }
  /* tiny far sparkles in the sky */
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 40; i += 1) {
    ctx.fillRect(rand() * 560, rand() * 130, 2.4, 2.4);
  }
}

function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function pole(ctx, x, yTop, yBottom, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yBottom); ctx.stroke();
}

const SHAPE_PAINTERS = {
  lantern(ctx, s, c) { box(ctx, -s * .42, -s * .6, s * .84, s * 1.2, c); disc(ctx, 0, 0, s * .3, "#ffe97a"); box(ctx, -s * .5, -s * .78, s, s * .18, "#333"); },
  sail(ctx, s, c) { pole(ctx, 0, -s, s * .7, "#5c4630"); tri(ctx, 0, -s, 0, s * .55, s * .85, s * .55, c); tri(ctx, 0, -s * .8, 0, s * .55, -s * .6, s * .55, "#fff6e2"); box(ctx, -s * .8, s * .62, s * 1.6, s * .3, "#5c4630"); },
  buoy(ctx, s, c) { tri(ctx, -s * .6, s * .7, s * .6, s * .7, 0, -s * .8, c); box(ctx, -s * .34, -s * .05, s * .68, s * .24, "#fff6e2"); disc(ctx, 0, -s * .85, s * .18, "#ffe97a"); },
  crate(ctx, s, c) { box(ctx, -s * .7, -s * .7, s * 1.4, s * 1.4, c); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; ctx.strokeRect(-s * .7, -s * .7, s * 1.4, s * 1.4); ctx.beginPath(); ctx.moveTo(-s * .7, -s * .7); ctx.lineTo(s * .7, s * .7); ctx.moveTo(s * .7, -s * .7); ctx.lineTo(-s * .7, s * .7); ctx.stroke(); },
  gull(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, s * .16); ctx.beginPath(); ctx.arc(-s * .45, 0, s * .48, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .45, 0, s * .48, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke(); disc(ctx, 0, -s * .08, s * .16, c); },
  anchor(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, s * .18); ctx.beginPath(); ctx.arc(0, -s * .72, s * .24, 0, Math.PI * 2); ctx.stroke(); pole(ctx, 0, -s * .5, s * .75, c); ctx.beginPath(); ctx.arc(0, s * .1, s * .72, Math.PI * .15, Math.PI * .85); ctx.stroke(); },
  flag(ctx, s, c) { pole(ctx, -s * .55, -s, s * .9, "#5c4630"); tri(ctx, -s * .55, -s, s * .85, -s * .62, -s * .55, -s * .24, c); disc(ctx, -s * .55, -s * 1.05, s * .13, "#d99a26"); },
  barrel(ctx, s, c) { box(ctx, -s * .58, -s * .8, s * 1.16, s * 1.6, c); box(ctx, -s * .66, -s * .3, s * 1.32, s * .16, "rgba(0,0,0,.4)"); box(ctx, -s * .66, s * .34, s * 1.32, s * .16, "rgba(0,0,0,.4)"); },
  telescope(ctx, s, c) { ctx.save(); ctx.rotate(-.6); box(ctx, -s * .25, -s * 1.05, s * .5, s * 1.5, c); box(ctx, -s * .34, -s * 1.2, s * .68, s * .3, "#d99a26"); ctx.restore(); pole(ctx, 0, s * .1, s * .95, "#333"); ctx.strokeStyle = "#333"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, s * .4); ctx.lineTo(-s * .6, s * .95); ctx.moveTo(0, s * .4); ctx.lineTo(s * .6, s * .95); ctx.stroke(); },
  star(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 10; i += 1) { const r = i % 2 ? s * .45 : s; const a = -Math.PI / 2 + i * Math.PI / 5; const x = Math.cos(a) * r; const y = Math.sin(a) * r; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath(); ctx.fill(); },
  moon(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, s * .85, Math.PI * .32, Math.PI * 1.68); ctx.quadraticCurveTo(s * .75, 0, Math.cos(Math.PI * .32) * s * .85, Math.sin(Math.PI * .32) * s * .85); ctx.closePath(); ctx.fill(); },
  cactus(ctx, s, c) { box(ctx, -s * .24, -s, s * .48, s * 1.9, c); box(ctx, -s * .78, -s * .45, s * .3, s * .85, c); box(ctx, s * .48, -s * .7, s * .3, s * 1.0, c); disc(ctx, 0, -s * 1.05, s * .18, "#ff7a9c"); },
  tent(ctx, s, c) { tri(ctx, -s, s * .8, s, s * .8, 0, -s * .85, c); tri(ctx, -s * .34, s * .8, s * .34, s * .8, 0, -s * .1, "#33264a"); pole(ctx, 0, -s * 1.25, -s * .85, "#5c4630"); tri(ctx, 0, -s * 1.25, s * .55, -s * 1.08, 0, -s * .9, "#c8432b"); },
  comet(ctx, s, c) { disc(ctx, s * .45, -s * .45, s * .34, c); ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, s * .14); for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(s * .3, -s * .3 + i * s * .22); ctx.lineTo(-s, s * .75 + i * s * .3); ctx.stroke(); } },
  rock(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-s, s * .7); ctx.lineTo(-s * .55, -s * .35); ctx.lineTo(0, -s * .8); ctx.lineTo(s * .7, -s * .2); ctx.lineTo(s, s * .7); ctx.closePath(); ctx.fill(); },
  cabin(ctx, s, c) { box(ctx, -s * .75, -s * .45, s * 1.5, s * 1.15, c); tri(ctx, -s * .95, -s * .45, s * .95, -s * .45, 0, -s * 1.05, "#5c4630"); box(ctx, -s * .28, -s * .12, s * .56, s * .5, "#ffe97a"); },
  pine(ctx, s, c) { tri(ctx, -s * .75, s * .15, s * .75, s * .15, 0, -s * 1.1, c); tri(ctx, -s * .9, s * .65, s * .9, s * .65, 0, -s * .45, c); box(ctx, -s * .14, s * .6, s * .28, s * .45, "#5c4630"); },
  peak(ctx, s, c) { tri(ctx, -s, s * .8, s, s * .8, 0, -s, c); tri(ctx, -s * .3, -s * .4, s * .3, -s * .4, 0, -s, "#ffffff"); },
  bell(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .25, s * .68, Math.PI, 0); ctx.lineTo(s * .82, s * .62); ctx.lineTo(-s * .82, s * .62); ctx.closePath(); ctx.fill(); disc(ctx, 0, s * .82, s * .2, "#8a6844"); disc(ctx, 0, -s * .55, s * .16, "#8a6844"); },
  sled(ctx, s, c) { box(ctx, -s * .85, -s * .1, s * 1.7, s * .34, c); box(ctx, -s * .5, -s * .62, s * .9, s * .52, "#fff6e2"); ctx.strokeStyle = "#5c4630"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-s, s * .55); ctx.lineTo(s * .8, s * .55); ctx.quadraticCurveTo(s * 1.15, s * .55, s * 1.1, s * .15); ctx.stroke(); },
  shell(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .45, s * .85, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 3; for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(0, s * .45); ctx.lineTo(i * s * .36, -s * .3); ctx.stroke(); } },
  fish(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, s * .95, s * .48, 0, 0, Math.PI * 2); ctx.fill(); tri(ctx, -s * .8, 0, -s * 1.25, -s * .55, -s * 1.25, s * .55, c); disc(ctx, s * .55, -s * .12, s * .11, "#fff"); },
  coral(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(4, s * .22); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, s * .85); ctx.lineTo(0, -s * .5); ctx.moveTo(0, s * .1); ctx.lineTo(-s * .65, -s * .55); ctx.moveTo(0, -s * .15); ctx.lineTo(s * .6, -s * .8); ctx.stroke(); },
  bubble(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, s * .72, 0, Math.PI * 2); ctx.stroke(); disc(ctx, -s * .28, -s * .3, s * .16, "rgba(255,255,255,.85)"); },
  sign(ctx, s, c) { pole(ctx, 0, -s * .2, s * .95, "#333"); box(ctx, -s * .95, -s * .95, s * 1.9, s * .8, c); box(ctx, -s * .75, -s * .78, s * 1.5, s * .16, "#fff6e2"); box(ctx, -s * .75, -s * .48, s * 1.05, s * .16, "#fff6e2"); },
  umbrella(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .1, s, Math.PI, 0); ctx.closePath(); ctx.fill(); pole(ctx, 0, s * .1, s * .85, "#333"); },
  cat(ctx, s, c) { disc(ctx, 0, s * .18, s * .62, c); tri(ctx, -s * .55, -s * .28, -s * .2, -s * .3, -s * .5, -s * .85, c); tri(ctx, s * .55, -s * .28, s * .2, -s * .3, s * .5, -s * .85, c); disc(ctx, -s * .24, s * .05, s * .1, "#fff"); disc(ctx, s * .24, s * .05, s * .1, "#fff"); },
  apple(ctx, s, c) { disc(ctx, -s * .3, s * .18, s * .55, c); disc(ctx, s * .3, s * .18, s * .55, c); pole(ctx, 0, -s * .35, -s * .85, "#5c4630"); ctx.fillStyle = "#2e7d4f"; ctx.beginPath(); ctx.ellipse(s * .38, -s * .68, s * .36, s * .17, -.5, 0, Math.PI * 2); ctx.fill(); },
  kite(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .68, 0); ctx.lineTo(0, s); ctx.lineTo(-s * .68, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#333"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, s); ctx.quadraticCurveTo(s * .5, s * 1.35, s * .1, s * 1.6); ctx.stroke(); },
  flower(ctx, s, c) { pole(ctx, 0, s * .2, s * .95, "#2e7d4f"); for (let i = 0; i < 6; i += 1) { const a = i * Math.PI / 3; disc(ctx, Math.cos(a) * s * .45, -s * .25 + Math.sin(a) * s * .45, s * .34, c); } disc(ctx, 0, -s * .25, s * .3, "#ffe97a"); },
  igloo(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .72, s * .95, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#274b5c"; ctx.beginPath(); ctx.arc(0, s * .72, s * .36, Math.PI, 0); ctx.closePath(); ctx.fill(); },
  volcano(ctx, s, c) { tri(ctx, -s, s * .85, s, s * .85, s * .28, -s * .75, c); tri(ctx, -s, s * .85, -s * .28, -s * .75, s * .28, -s * .75, c); box(ctx, -s * .3, -s * .92, s * .6, s * .22, "#ff7a3c"); disc(ctx, 0, -s * 1.12, s * .2, "rgba(255,255,255,.8)"); },
  loaf(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, s * .15, s * .95, s * .58, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 3; for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(i * s * .42 - s * .18, -s * .28); ctx.lineTo(i * s * .42 + s * .18, -s * .02); ctx.stroke(); } },
  chimney(ctx, s, c) { box(ctx, -s * .5, -s * .55, s, s * 1.45, c); box(ctx, -s * .62, -s * .78, s * 1.24, s * .26, "#333"); disc(ctx, s * .18, -s * 1.05, s * .26, "rgba(255,255,255,.85)"); disc(ctx, s * .5, -s * 1.38, s * .34, "rgba(255,255,255,.65)"); },
  book(ctx, s, c) { box(ctx, -s * .62, -s * .85, s * 1.24, s * 1.7, c); box(ctx, -s * .44, -s * .68, s * .88, s * 1.36, "#fff6e2"); box(ctx, -s * .3, -s * .4, s * .6, s * .13, c); box(ctx, -s * .3, -s * .08, s * .6, s * .13, c); },
  clock(ctx, s, c) { disc(ctx, 0, 0, s * .88, c); disc(ctx, 0, 0, s * .7, "#fff6e2"); ctx.strokeStyle = "#333"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * .52); ctx.moveTo(0, 0); ctx.lineTo(s * .42, s * .2); ctx.stroke(); },
  lamp(ctx, s, c) { tri(ctx, -s * .72, -s * .25, s * .72, -s * .25, s * .38, -s * .95, c); pole(ctx, 0, -s * .25, s * .75, "#333"); box(ctx, -s * .5, s * .75, s, s * .16, "#333"); disc(ctx, 0, -s * .05, s * .2, "#ffe97a"); },
  key(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(4, s * .2); ctx.beginPath(); ctx.arc(-s * .5, 0, s * .42, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * .1, 0); ctx.lineTo(s * .95, 0); ctx.moveTo(s * .62, 0); ctx.lineTo(s * .62, s * .42); ctx.moveTo(s * .95, 0); ctx.lineTo(s * .95, s * .55); ctx.stroke(); },
  globe(ctx, s, c) { disc(ctx, 0, -s * .18, s * .78, c); ctx.fillStyle = "#2e7d4f"; ctx.beginPath(); ctx.ellipse(-s * .3, -s * .38, s * .34, s * .22, .5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * .34, s * .08, s * .3, s * .2, -.4, 0, Math.PI * 2); ctx.fill(); pole(ctx, 0, s * .6, s * .85, "#5c4630"); box(ctx, -s * .55, s * .85, s * 1.1, s * .16, "#5c4630"); },
  candle(ctx, s, c) { box(ctx, -s * .34, -s * .25, s * .68, s * 1.15, c); ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.ellipse(0, -s * .62, s * .2, s * .38, 0, 0, Math.PI * 2); ctx.fill(); disc(ctx, 0, -s * .55, s * .1, "#fff3b0"); },
  wheel(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, s * .13); ctx.beginPath(); ctx.arc(0, -s * .25, s * .85, 0, Math.PI * 2); ctx.stroke(); for (let i = 0; i < 6; i += 1) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(0, -s * .25); ctx.lineTo(Math.cos(a) * s * .85, -s * .25 + Math.sin(a) * s * .85); ctx.stroke(); disc(ctx, Math.cos(a) * s * .85, -s * .25 + Math.sin(a) * s * .85, s * .15, "#ffd97a"); } pole(ctx, 0, -s * .25, s * .95, "#5c4630"); },
  mushroom(ctx, s, c) { box(ctx, -s * .28, -s * .05, s * .56, s * .9, "#fff6e2"); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .05, s * .92, Math.PI, 0); ctx.closePath(); ctx.fill(); disc(ctx, -s * .42, -s * .38, s * .15, "#fff"); disc(ctx, s * .3, -s * .55, s * .18, "#fff"); },
  frog(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, s * .3, s * .85, s * .58, 0, 0, Math.PI * 2); ctx.fill(); disc(ctx, -s * .42, -s * .32, s * .26, c); disc(ctx, s * .42, -s * .32, s * .26, c); disc(ctx, -s * .42, -s * .36, s * .11, "#fff"); disc(ctx, s * .42, -s * .36, s * .11, "#fff"); },
  reed(ctx, s, c) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(3, s * .13); for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(i * s * .4, s * .95); ctx.quadraticCurveTo(i * s * .55, 0, i * s * .75, -s * .85); ctx.stroke(); } disc(ctx, 0, -s * .62, s * .15, "#8a6844"); },
  dome(ctx, s, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, s * .72, s * .98, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, s * .72, s * .62, Math.PI, 0); ctx.stroke(); box(ctx, -s * 1.05, s * .72, s * 2.1, s * .18, "#5c4630"); },
  sprout(ctx, s, c) { pole(ctx, 0, s * .25, s * .95, "#2e7d4f"); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-s * .42, -s * .18, s * .5, s * .24, -.6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * .42, -s * .42, s * .5, s * .24, .6, 0, Math.PI * 2); ctx.fill(); },
};

function paintProp(ctx, prop) {
  if (prop.hidden) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.shadowTwin) {
    ctx.save();
    ctx.translate(prop.size * 0.85, prop.size * 0.55);
    ctx.globalAlpha = 0.35;
    const painter = SHAPE_PAINTERS[prop.shape] || SHAPE_PAINTERS.star;
    painter(ctx, prop.size, "#1d2433");
    ctx.restore();
  }
  if (prop.glow) {
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, prop.size * 2.1);
    halo.addColorStop(0, "rgba(255,233,122,0.85)");
    halo.addColorStop(1, "rgba(255,233,122,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, prop.size * 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.rotate(prop.tilt);
  ctx.scale(prop.flip, prop.upsideDown ? -1 : 1);
  if (prop.ghost) ctx.globalAlpha = 0.32;
  const painter = SHAPE_PAINTERS[prop.shape] || SHAPE_PAINTERS.star;
  painter(ctx, prop.size, prop.color);
  ctx.globalAlpha = 1;

  if (prop.stripes > 0) {
    ctx.strokeStyle = "rgba(255,250,240,0.8)";
    ctx.lineWidth = Math.max(2, prop.size * 0.11);
    for (let i = 0; i < prop.stripes; i += 1) {
      const yy = -prop.size * 0.45 + i * prop.size * 0.34;
      ctx.beginPath();
      ctx.moveTo(-prop.size * 0.62, yy);
      ctx.lineTo(prop.size * 0.62, yy);
      ctx.stroke();
    }
  }
  if (prop.pattern === 1) {
    disc(ctx, 0, prop.size * 0.55, prop.size * 0.2, "rgba(255,250,240,0.9)");
  } else if (prop.pattern === 2) {
    ctx.fillStyle = "rgba(29,36,51,0.75)";
    ctx.font = "bold " + Math.round(prop.size * 0.85) + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(prop.letter, 0, prop.size * 0.62);
  }
  if (prop.outline) {
    ctx.strokeStyle = "rgba(29,36,51,0.28)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, prop.size * 1.02, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  if (prop.ring) {
    ctx.strokeStyle = "#ffd97a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(prop.x, prop.y, prop.size * 1.28, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (prop.halo) {
    ctx.strokeStyle = "#ffe97a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(prop.x, prop.y - prop.size * 1.45, prop.size * 0.72, prop.size * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintFoundRing(ctx, diff, pulse) {
  ctx.save();
  ctx.strokeStyle = "#c8432b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.radius * (pulse || 1), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#fff7ea";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.radius * (pulse || 1) + 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#c8432b";
  ctx.beginPath();
  ctx.arc(diff.x + diff.radius * 0.72, diff.y - diff.radius * 0.72, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff7ea";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  const cx = diff.x + diff.radius * 0.72;
  const cy = diff.y - diff.radius * 0.72;
  ctx.moveTo(cx - 6, cy);
  ctx.lineTo(cx - 1.5, cy + 5);
  ctx.lineTo(cx + 7, cy - 6);
  ctx.stroke();
  ctx.restore();
}

function paintHintPulse(ctx, diff, rawPhase) {
  const phase = Math.min(1, Math.max(0, rawPhase));
  ctx.save();
  ctx.strokeStyle = "rgba(217,154,38," + (0.95 - phase * 0.6) + ")";
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.radius + 14 + phase * 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function paintMissMark(ctx, x, y, age) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - age);
  ctx.strokeStyle = "#31517d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
  ctx.stroke();
  ctx.restore();
}
