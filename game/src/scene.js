// Aica Twin Lanterns - procedural festival scene.
// The same scene is drawn twice; the right-hand copy is drawn with a set of
// "altered" feature ids, and each altered feature is one difference to find.
// Scene space is 580 x 500 units, scaled into whatever panel it is given.

export const SCENE_W = 580;
export const SCENE_H = 500;

// Every spot that can differ between the twin pictures. x/y/r are in scene
// units; the game uses them for click hit-testing and marker placement.
export const FEATURES = [
  { id: 'moon',        x: 478, y: 82,  r: 42, label: 'the moon changed colour' },
  { id: 'shooting',    x: 392, y: 58,  r: 34, label: 'a shooting star vanished' },
  { id: 'firework',    x: 118, y: 92,  r: 40, label: 'a firework burst appeared' },
  { id: 'bigLantern',  x: 290, y: 62,  r: 38, label: 'the great lantern changed colour' },
  { id: 'stringLamp',  x: 168, y: 78,  r: 30, label: 'a string lantern is missing' },
  { id: 'brightStar',  x: 352, y: 128, r: 28, label: 'a bright star appeared' },
  { id: 'pagodaWin',   x: 74,  y: 212, r: 28, label: 'a pagoda window went dark' },
  { id: 'flag',        x: 238, y: 232, r: 28, label: 'the boat flag changed colour' },
  { id: 'sailStripe',  x: 248, y: 305, r: 36, label: 'the sail lost its stripe' },
  { id: 'bridgeLamp',  x: 290, y: 181, r: 28, label: 'a bridge lamp is missing' },
  { id: 'awning',      x: 84,  y: 372, r: 38, label: 'the stall awning changed colour' },
  { id: 'sign',        x: 502, y: 384, r: 32, label: 'the stall sign changed shape' },
  { id: 'drum',        x: 140, y: 440, r: 30, label: 'the festival drum changed colour' },
  { id: 'cat',         x: 332, y: 458, r: 32, label: 'the pier cat wandered off' },
  { id: 'fish',        x: 398, y: 428, r: 34, label: 'a koi leapt from the water' },
  { id: 'floatLamp',   x: 262, y: 462, r: 30, label: 'the floating lantern changed colour' },
];

export const PALETTES = [
  { // Harbour Dusk
    skyTop: '#2b2350', skyMid: '#6b3a6e', skyLow: '#e07a4a',
    waterTop: '#3a2b5c', waterLow: '#191233', hillFar: '#463a6b', hillNear: '#2e2450',
    silhouette: '#1d1738', pier: '#241a3d', glow: '#ffb45e',
  },
  { // Festival Peak
    skyTop: '#0d1440', skyMid: '#27306e', skyLow: '#8a3b63',
    waterTop: '#1c2450', waterLow: '#0a0e2c', hillFar: '#2c3468', hillNear: '#1b2148',
    silhouette: '#11163a', pier: '#171d42', glow: '#ffd166',
  },
  { // Moonrise Finale
    skyTop: '#06222e', skyMid: '#0e4250', skyLow: '#3d7a72',
    waterTop: '#0c3644', waterLow: '#04161f', hillFar: '#17505c', hillNear: '#0d3542',
    silhouette: '#07222c', pier: '#0a2b36', glow: '#a7f3d0',
  },
];

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lantern(ctx, x, y, r, body, rib) {
  ctx.save();
  ctx.shadowColor = body;
  ctx.shadowBlur = r * 0.9;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(k * 1.2)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 5);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 3);
  ctx.lineTo(x, y + r + 13);
  ctx.stroke();
}

function drawSky(ctx, pal, seed, alt, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 330);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, 335);

  const rnd = mulberry(seed * 7919 + 13);
  for (let i = 0; i < 110; i++) {
    const x = rnd() * SCENE_W;
    const y = rnd() * 270;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.001 + i * 1.7));
    ctx.globalAlpha = (0.25 + rnd() * 0.7) * tw;
    ctx.fillStyle = '#ffffff';
    const s = rnd() < 0.12 ? 2.2 : 1.2;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;

  if (!alt.has('shooting')) {
    const grad = ctx.createLinearGradient(362, 78, 424, 40);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(255,255,255,0.95)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(362, 78);
    ctx.lineTo(424, 40);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(424, 40, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (alt.has('brightStar')) {
    ctx.save();
    ctx.shadowColor = '#fff7cc';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    const cx = 352, cy = 128;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? 15 : 5;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (alt.has('firework')) {
    const cx = 118, cy = 92;
    const cols = ['#ffd166', '#ff6b9d', '#7bf1a8', '#6bcbff'];
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const inner = 10 + (i % 3) * 5;
      const outer = 30 + ((i * 37) % 14);
      ctx.strokeStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
      ctx.stroke();
      ctx.fillStyle = cols[(i + 1) % cols.length];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * (outer + 4), cy + Math.sin(ang) * (outer + 4), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Moon: pale silver normally, warm gold in the altered twin.
  const moonCol = alt.has('moon') ? '#ffc94d' : '#e8ecf7';
  ctx.save();
  ctx.shadowColor = moonCol;
  ctx.shadowBlur = 34;
  ctx.fillStyle = moonCol;
  ctx.beginPath();
  ctx.arc(478, 82, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(120,120,150,0.35)';
  for (const [dx, dy, r] of [[-11, -6, 6], [9, 10, 4.5], [13, -14, 3.6], [-4, 16, 3]]) {
    ctx.beginPath();
    ctx.arc(478 + dx, 82 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHillsAndPagoda(ctx, pal, alt) {
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 322);
  ctx.lineTo(90, 262);
  ctx.lineTo(190, 306);
  ctx.lineTo(300, 252);
  ctx.lineTo(420, 304);
  ctx.lineTo(510, 266);
  ctx.lineTo(580, 308);
  ctx.lineTo(580, 335);
  ctx.lineTo(0, 335);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 335);
  ctx.lineTo(0, 300);
  ctx.lineTo(140, 322);
  ctx.lineTo(280, 298);
  ctx.lineTo(440, 326);
  ctx.lineTo(580, 302);
  ctx.lineTo(580, 335);
  ctx.closePath();
  ctx.fill();

  // Pagoda on the left hill.
  const sil = pal.silhouette;
  ctx.fillStyle = sil;
  ctx.fillRect(58, 196, 34, 112);
  for (let tier = 0; tier < 4; tier++) {
    const y = 196 + tier * 27;
    const w = 58 - tier * 4;
    ctx.beginPath();
    ctx.moveTo(75 - w / 2 - 8, y + 8);
    ctx.quadraticCurveTo(75, y - 12, 75 + w / 2 + 8, y + 8);
    ctx.quadraticCurveTo(75, y + 1, 75 - w / 2 - 8, y + 8);
    ctx.fill();
  }
  ctx.fillRect(73, 158, 4, 30);
  ctx.beginPath();
  ctx.arc(75, 154, 5, 0, Math.PI * 2);
  ctx.fill();
  // Windows; the second one is a difference spot.
  for (let i = 0; i < 4; i++) {
    const y = 206 + i * 27;
    const dark = i === 0 && alt.has('pagodaWin');
    ctx.fillStyle = dark ? '#0a0a18' : '#ffcf7d';
    if (!dark) {
      ctx.save();
      ctx.shadowColor = '#ffcf7d';
      ctx.shadowBlur = 9;
      ctx.fillRect(68, y, 14, 15);
      ctx.restore();
    } else {
      ctx.fillRect(68, y, 14, 15);
    }
  }
}

function drawBridge(ctx, pal, alt) {
  ctx.strokeStyle = pal.silhouette;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(290, 392, 190, Math.PI * 1.16, Math.PI * 1.84);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const ang = Math.PI * (1.18 + i * 0.064);
    const x = 290 + Math.cos(ang) * 190;
    const y = 392 + Math.sin(ang) * 190;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 20);
    ctx.stroke();
  }
  // Bridge lamps; the middle one can vanish.
  const lampXs = [158, 224, 290, 356, 422];
  lampXs.forEach((x, i) => {
    if (i === 2 && alt.has('bridgeLamp')) return;
    const y = 392 - Math.sqrt(Math.max(0, 190 * 190 - (x - 290) * (x - 290))) - 8;
    ctx.strokeStyle = pal.silhouette;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 12);
    ctx.lineTo(x, y - 4);
    ctx.stroke();
    lantern(ctx, x, y - 13, 8, '#ffb45e', '#c97b2d');
  });
}

function drawWater(ctx, pal, seed, alt, time) {
  const g = ctx.createLinearGradient(0, 330, 0, SCENE_H);
  g.addColorStop(0, pal.waterTop);
  g.addColorStop(1, pal.waterLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, SCENE_W, SCENE_H - 330);

  const rnd = mulberry(seed * 104729 + 7);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * SCENE_W;
    const y = 338 + rnd() * 150;
    const len = 8 + rnd() * 30;
    const wob = Math.sin(time * 0.0016 + i * 2.3) * 3;
    ctx.globalAlpha = 0.10 + rnd() * 0.22;
    ctx.strokeStyle = rnd() < 0.3 ? pal.glow : '#cfe6ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + wob, y);
    ctx.lineTo(x + wob + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Moon reflection column.
  const moonCol = alt.has('moon') ? 'rgba(255,201,77,' : 'rgba(232,236,247,';
  for (let i = 0; i < 14; i++) {
    const y = 340 + i * 11;
    const w = 16 + i * 3.4 + Math.sin(time * 0.002 + i) * 5;
    ctx.fillStyle = moonCol + (0.34 - i * 0.02) + ')';
    rr(ctx, 478 - w / 2, y, w, 3.4, 1.7);
    ctx.fill();
  }

  // Floating water lantern.
  const floatCol = alt.has('floatLamp') ? '#4dd0c4' : '#ff8fa3';
  ctx.save();
  ctx.shadowColor = floatCol;
  ctx.shadowBlur = 18;
  ctx.fillStyle = floatCol;
  ctx.beginPath();
  ctx.moveTo(262, 446);
  ctx.lineTo(282, 462);
  ctx.lineTo(262, 478);
  ctx.lineTo(242, 462);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(262, 462, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = floatCol;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(262, 484, 26, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (alt.has('fish')) {
    // A koi mid-leap with a splash ring.
    ctx.save();
    ctx.translate(398, 428);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-36, -11);
    ctx.lineTo(-36, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.ellipse(6, -2, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c28';
    ctx.beginPath();
    ctx.arc(16, -3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(207,230,255,0.8)';
    ctx.lineWidth = 2;
    for (const [rx, ry] of [[30, 6], [46, 9]]) {
      ctx.beginPath();
      ctx.ellipse(398, 452, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(207,230,255,0.9)';
    for (const [dx, dy] of [[-26, 8], [-12, 16], [18, 12], [30, 4]]) {
      ctx.beginPath();
      ctx.arc(398 + dx, 440 + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBoats(ctx, pal, alt) {
  const sil = pal.silhouette;
  // Big boat, centre-left.
  ctx.strokeStyle = sil;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(222, 372);
  ctx.lineTo(222, 226);
  ctx.stroke();
  // Sail.
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.moveTo(228, 238);
  ctx.quadraticCurveTo(282, 300, 276, 364);
  ctx.lineTo(228, 364);
  ctx.closePath();
  ctx.fill();
  if (!alt.has('sailStripe')) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(228, 238);
    ctx.quadraticCurveTo(282, 300, 276, 364);
    ctx.lineTo(228, 364);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#d64550';
    ctx.fillRect(224, 292, 60, 26);
    ctx.restore();
  }
  ctx.fillStyle = '#e8d5ae';
  ctx.beginPath();
  ctx.moveTo(216, 252);
  ctx.quadraticCurveTo(172, 306, 176, 364);
  ctx.lineTo(216, 364);
  ctx.closePath();
  ctx.fill();
  // Flag on the mast.
  ctx.fillStyle = alt.has('flag') ? '#4dd0c4' : '#d64550';
  ctx.beginPath();
  ctx.moveTo(222, 226);
  ctx.lineTo(256, 234);
  ctx.lineTo(222, 244);
  ctx.closePath();
  ctx.fill();
  // Hull.
  ctx.fillStyle = '#4a2c20';
  ctx.beginPath();
  ctx.moveTo(140, 368);
  ctx.lineTo(312, 368);
  ctx.quadraticCurveTo(292, 400, 252, 404);
  ctx.lineTo(196, 404);
  ctx.quadraticCurveTo(156, 398, 140, 368);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4230';
  ctx.fillRect(140, 362, 172, 8);
  lantern(ctx, 158, 348, 10, '#ff6b6b', '#b23a48');
  lantern(ctx, 296, 348, 10, '#ffd166', '#c9973f');

  // Small boat, right.
  ctx.strokeStyle = sil;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(478, 392);
  ctx.lineTo(478, 300);
  ctx.stroke();
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath();
  ctx.moveTo(484, 308);
  ctx.quadraticCurveTo(522, 348, 518, 388);
  ctx.lineTo(484, 388);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d2b4f';
  ctx.beginPath();
  ctx.moveTo(428, 390);
  ctx.lineTo(534, 390);
  ctx.quadraticCurveTo(518, 414, 488, 416);
  ctx.lineTo(462, 416);
  ctx.quadraticCurveTo(438, 412, 428, 390);
  ctx.closePath();
  ctx.fill();
  lantern(ctx, 444, 378, 8, '#7bf1a8', '#3f9d63');
}

function drawStallsAndPier(ctx, pal, alt) {
  // Pier deck.
  ctx.fillStyle = pal.pier;
  ctx.fillRect(0, 468, SCENE_W, 32);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  for (let x = 24; x < SCENE_W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 468);
    ctx.lineTo(x - 10, 500);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,180,94,0.16)';
  ctx.fillRect(0, 468, SCENE_W, 4);

  const sil = pal.silhouette;
  // Left stall.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(26, 398, 8, 74);
  ctx.fillRect(136, 398, 8, 74);
  ctx.fillRect(20, 438, 132, 34);
  ctx.fillStyle = '#7a5138';
  ctx.fillRect(20, 438, 132, 7);
  // Awning stripes: red/cream normally, teal/cream altered.
  const stripeA = alt.has('awning') ? '#2a9d8f' : '#d64550';
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : '#f4e3c2';
    ctx.beginPath();
    const x0 = 12 + i * 21;
    ctx.moveTo(x0, 398);
    ctx.lineTo(x0 + 21, 398);
    ctx.lineTo(x0 + 15, 366);
    ctx.lineTo(x0 + 6, 366);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + 10.5, 398, 10.5, 0, Math.PI);
    ctx.fill();
  }
  // Goods on the counter.
  const goods = ['#ffd166', '#ff6b9d', '#7bf1a8', '#6bcbff', '#ffa26b'];
  goods.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(42 + i * 24, 430, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  // Festival drum beside the left stall.
  const drumCol = alt.has('drum') ? '#3a86ff' : '#d64550';
  ctx.fillStyle = drumCol;
  rr(ctx, 118, 422, 44, 36, 7);
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.ellipse(140, 422, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 440);
  ctx.lineTo(162, 440);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.arc(140 + dx, 431, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Right stall.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(446, 402, 8, 70);
  ctx.fillRect(550, 402, 8, 70);
  ctx.fillRect(440, 440, 124, 32);
  ctx.fillStyle = '#7a5138';
  ctx.fillRect(440, 440, 124, 7);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#7b5ea7' : '#f4e3c2';
    ctx.beginPath();
    const x0 = 434 + i * 22;
    ctx.moveTo(x0, 402);
    ctx.lineTo(x0 + 22, 402);
    ctx.lineTo(x0 + 16, 372);
    ctx.lineTo(x0 + 6, 372);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + 11, 402, 11, 0, Math.PI);
    ctx.fill();
  }
  goods.forEach((c, i) => {
    ctx.fillStyle = goods[(i + 2) % goods.length];
    rr(ctx, 456 + i * 22, 420, 16, 18, 3);
    ctx.fill();
  });
  // Hanging sign: round normally, diamond altered.
  ctx.strokeStyle = sil;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(502, 402);
  ctx.lineTo(502, 368);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  if (alt.has('sign')) {
    ctx.moveTo(502, 362);
    ctx.lineTo(524, 384);
    ctx.lineTo(502, 406);
    ctx.lineTo(480, 384);
  } else {
    ctx.arc(502, 384, 21, 0, Math.PI * 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#8a5a1d';
  ctx.beginPath();
  ctx.arc(502, 384, 7, 0, Math.PI * 2);
  ctx.fill();

  // Pier cat silhouette (absent in the altered twin).
  if (!alt.has('cat')) {
    ctx.fillStyle = '#0d0d1a';
    ctx.beginPath(); // body
    ctx.ellipse(332, 462, 17, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // head
    ctx.arc(347, 450, 9.5, 0, Math.PI * 2);
    ctx.fill();
    for (const dx of [-7, 5]) { // ears
      ctx.beginPath();
      ctx.moveTo(347 + dx - 4, 444);
      ctx.lineTo(347 + dx, 434);
      ctx.lineTo(347 + dx + 5, 443);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#0d0d1a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); // tail curling up
    ctx.moveTo(316, 464);
    ctx.quadraticCurveTo(302, 452, 308, 436);
    ctx.stroke();
    ctx.fillStyle = '#ffd166'; // eyes
    ctx.beginPath();
    ctx.arc(344, 450, 1.7, 0, Math.PI * 2);
    ctx.arc(351, 450, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternStrings(ctx, alt) {
  const strings = [
    { x0: -10, y0: 26, x1: 300, y1: 10, sag: 74, cols: ['#ff6b6b', '#ffd166', '#7bf1a8', '#ff6b9d', '#6bcbff', '#ffa26b'] },
    { x0: 300, y0: 10, x1: 592, y1: 30, sag: 70, cols: ['#6bcbff', '#ff6b9d', '#ffd166', '#ff6b6b', '#7bf1a8', '#ffa26b'] },
  ];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(10,10,24,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1);
    ctx.stroke();
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      const x = (1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * ((s.x0 + s.x1) / 2) + t * t * s.x1;
      const y = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag) + t * t * s.y1;
      if (si === 0 && i === 4 && alt.has('stringLamp')) continue; // the missing one
      const col = s.cols[i - 1];
      ctx.strokeStyle = 'rgba(10,10,24,0.75)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
      lantern(ctx, x, y + 19, 11, col, 'rgba(90,40,20,0.55)');
    }
  });

  // The great central lantern.
  ctx.strokeStyle = 'rgba(10,10,24,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(290, 0);
  ctx.lineTo(290, 30);
  ctx.stroke();
  const bigCol = alt.has('bigLantern') ? '#2ec4b6' : '#e63946';
  lantern(ctx, 290, 62, 30, bigCol, 'rgba(90,20,20,0.5)');
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(290, 62, 8, 0, Math.PI * 2);
  ctx.fill();
}

// Draw one twin picture into the panel at (px, py, pw, ph).
export function drawScene(ctx, px, py, pw, ph, palette, seed, altered, time) {
  ctx.save();
  rr(ctx, px, py, pw, ph, 14);
  ctx.clip();
  ctx.translate(px, py);
  ctx.scale(pw / SCENE_W, ph / SCENE_H);
  drawSky(ctx, palette, seed, altered, time);
  drawHillsAndPagoda(ctx, palette, altered);
  drawWater(ctx, palette, seed, altered, time);
  drawBridge(ctx, palette, altered);
  drawBoats(ctx, palette, altered);
  drawStallsAndPier(ctx, palette, altered);
  drawLanternStrings(ctx, altered);
  ctx.restore();
}
