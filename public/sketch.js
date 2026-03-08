// ==============================
// HEART CONNECTION VISUALIZER
// Pulsating hearts + high-amplitude ECG ribbons
// BG: #872D4C
// ==============================

let socket;

let hr1 = 70;
let hr2 = 75;

let t = 0;

let smoothHr1 = 70;
let smoothHr2 = 75;

// Beat phase accumulators (0..1, resets on beat)
let beatPhase1 = 0;
let beatPhase2 = 0;
let lastBeat1 = 0;
let lastBeat2 = 0;

// Particles
let particles = [];

// Pulse rings
let rings = [];

// Colors
const C = {
  bg:    [135, 45, 76],    // #872D4C
  p1a:   [247, 86, 124],   // #f7567c
  p1b:   [255, 220, 229],  // #ffdce5
  p2a:   [110, 164, 191],  // #6ea4bf
  p2b:   [194, 239, 235],  // #c2efeb
  cream: [236, 254, 232],  // #ecfee8
  white: [255, 255, 255],
};

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style('display', 'block');

  socket = io();
  socket.on("heartData", (data) => {
    hr1 = data.user1;
    hr2 = data.user2;
    updatePeaks();
  });

  colorMode(RGB, 255, 255, 255, 255);
  textFont('monospace');
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function updatePeaks() {
  if (typeof peak1 !== "undefined" && hr1 > peak1) peak1 = hr1;
  if (typeof peak2 !== "undefined" && hr2 > peak2) peak2 = hr2;
}

function draw() {
  smoothHr1 = lerp(smoothHr1, hr1, 0.05);
  smoothHr2 = lerp(smoothHr2, hr2, 0.05);

  let bps1 = smoothHr1 / 60;
  let bps2 = smoothHr2 / 60;
  let now = millis() / 1000;

  if (now - lastBeat1 > 1 / bps1) {
    lastBeat1 = now;
    beatPhase1 = 0;
    spawnParticles(width * 0.25, height * 0.5, C.p1a, C.p1b);
    spawnRing(width * 0.25, height * 0.5, C.p1a);
  }
  if (now - lastBeat2 > 1 / bps2) {
    lastBeat2 = now;
    beatPhase2 = 0;
    spawnParticles(width * 0.75, height * 0.5, C.p2a, C.p2b);
    spawnRing(width * 0.75, height * 0.5, C.p2a);
  }

  beatPhase1 = min(beatPhase1 + deltaTime * 0.003, 1);
  beatPhase2 = min(beatPhase2 + deltaTime * 0.003, 1);

  background(C.bg[0], C.bg[1], C.bg[2]);

  drawAmbientGlow();
  drawMergeZone();
  drawRibbons();
  updateRings();
  updateParticles();
  drawHearts();
  drawLabels();

  t += 0.012;
}


// ==============================
// AMBIENT GLOW
// ==============================

function drawAmbientGlow() {
  noStroke();

  let int1 = map(smoothHr1, 60, 130, 0.12, 0.28);
  let g1 = drawingContext.createRadialGradient(
    width * 0.25, height * 0.5, 0,
    width * 0.25, height * 0.5, width * 0.28
  );
  g1.addColorStop(0, `rgba(${C.p1a[0]},${C.p1a[1]},${C.p1a[2]},${int1})`);
  g1.addColorStop(1, `rgba(${C.bg[0]},${C.bg[1]},${C.bg[2]},0)`);
  drawingContext.fillStyle = g1;
  drawingContext.fillRect(0, 0, width, height);

  let int2 = map(smoothHr2, 60, 130, 0.12, 0.28);
  let g2 = drawingContext.createRadialGradient(
    width * 0.75, height * 0.5, 0,
    width * 0.75, height * 0.5, width * 0.28
  );
  g2.addColorStop(0, `rgba(${C.p2a[0]},${C.p2a[1]},${C.p2a[2]},${int2})`);
  g2.addColorStop(1, `rgba(${C.bg[0]},${C.bg[1]},${C.bg[2]},0)`);
  drawingContext.fillStyle = g2;
  drawingContext.fillRect(0, 0, width, height);
}


// ==============================
// CENTER MERGE GLOW
// ==============================

function drawMergeZone() {
  let diff = abs(smoothHr1 - smoothHr2);
  let connection = map(diff, 0, 30, 1, 0, true);
  let glow = connection * 0.22 + sin(t * 2) * 0.03;

  let gc = drawingContext.createRadialGradient(
    width * 0.5, height * 0.5, 0,
    width * 0.5, height * 0.5, width * 0.16
  );
  gc.addColorStop(0, `rgba(${C.cream[0]},${C.cream[1]},${C.cream[2]},${glow})`);
  gc.addColorStop(0.5, `rgba(${C.p1b[0]},${C.p1b[1]},${C.p1b[2]},${glow * 0.3})`);
  gc.addColorStop(1, `rgba(${C.bg[0]},${C.bg[1]},${C.bg[2]},0)`);
  drawingContext.fillStyle = gc;
  drawingContext.fillRect(0, 0, width, height);
}


// ==============================
// HIGH-AMPLITUDE ECG RIBBONS
// ==============================

function drawRibbons() {
  let amp1 = map(smoothHr1, 60, 130, 100, 220);
  let amp2 = map(smoothHr2, 60, 130, 100, 220);

  let freq1 = map(smoothHr1, 60, 130, 1.2, 2.8);
  let freq2 = map(smoothHr2, 60, 130, 1.2, 2.8);

  let cy = height * 0.5;
  let nPts = 400;

  let pts1 = [];
  let pts2 = [];

  for (let i = 0; i <= nPts; i++) {
    let x = (i / nPts) * width;
    let phase = (x / width) * TWO_PI * freq1 - t * freq1 * 1.4;
    let ecg = ecgWave(phase);
    let y1 = cy - ecg * amp1 - sin(t * 0.7 + x * 0.002) * 18;
    pts1.push({ x, y: y1 });

    let phase2 = (x / width) * TWO_PI * freq2 - t * freq2 * 1.4 + PI;
    let ecg2 = ecgWave(phase2);
    let y2 = cy + ecg2 * amp2 + sin(t * 0.8 + x * 0.002) * 18;
    pts2.push({ x, y: y2 });
  }

  // Multi-pass glow ribbons
  let thicknesses = [36, 22, 11, 4];
  let alphas1 =     [14,  40, 85, 160];
  let alphas2 =     [12,  34, 75, 140];

  noStroke();

  for (let pass = 0; pass < thicknesses.length; pass++) {
    let thickness = thicknesses[pass];

    for (let i = 0; i < pts1.length - 1; i++) {
      let prog = i / pts1.length;
      let edgeFade = sin(prog * PI);
      let alpha = alphas1[pass] * edgeFade;

      let cx_frac = abs((pts1[i].x / width) - 0.5) * 2;
      let r = lerp(C.p1b[0], C.p1a[0], cx_frac);
      let g = lerp(C.p1b[1], C.p1a[1], cx_frac);
      let b = lerp(C.p1b[2], C.p1a[2], cx_frac);
      fill(r, g, b, alpha);

      let dy = pts1[i+1].y - pts1[i].y;
      let nx = -dy, ny = pts1[i+1].x - pts1[i].x;
      let len = sqrt(nx*nx + ny*ny);
      if (len > 0) { nx /= len; ny /= len; }
      quad(
        pts1[i].x   + nx * thickness, pts1[i].y   + ny * thickness,
        pts1[i].x   - nx * thickness, pts1[i].y   - ny * thickness,
        pts1[i+1].x - nx * thickness, pts1[i+1].y - ny * thickness,
        pts1[i+1].x + nx * thickness, pts1[i+1].y + ny * thickness
      );
    }

    for (let i = 0; i < pts2.length - 1; i++) {
      let prog = i / pts2.length;
      let edgeFade = sin(prog * PI);
      let alpha = alphas2[pass] * edgeFade;

      let cx_frac = abs((pts2[i].x / width) - 0.5) * 2;
      let r = lerp(C.p2b[0], C.p2a[0], cx_frac);
      let g = lerp(C.p2b[1], C.p2a[1], cx_frac);
      let b = lerp(C.p2b[2], C.p2a[2], cx_frac);
      fill(r, g, b, alpha);

      let dy = pts2[i+1].y - pts2[i].y;
      let nx = -dy, ny = pts2[i+1].x - pts2[i].x;
      let len = sqrt(nx*nx + ny*ny);
      if (len > 0) { nx /= len; ny /= len; }
      quad(
        pts2[i].x   + nx * thickness, pts2[i].y   + ny * thickness,
        pts2[i].x   - nx * thickness, pts2[i].y   - ny * thickness,
        pts2[i+1].x - nx * thickness, pts2[i+1].y - ny * thickness,
        pts2[i+1].x + nx * thickness, pts2[i+1].y + ny * thickness
      );
    }
  }

  // Bright spine
  stroke(C.p1a[0], C.p1a[1], C.p1a[2], 190);
  strokeWeight(1.8);
  noFill();
  beginShape();
  for (let pt of pts1) curveVertex(pt.x, pt.y);
  endShape();

  stroke(C.p2a[0], C.p2a[1], C.p2a[2], 190);
  beginShape();
  for (let pt of pts2) curveVertex(pt.x, pt.y);
  endShape();
}


// ==============================
// ECG WAVE SHAPE
// ==============================

function ecgWave(phase) {
  let p = ((phase % TWO_PI) + TWO_PI) % TWO_PI;
  let norm = p / TWO_PI;

  if (norm < 0.1)       return sin(norm / 0.1 * PI) * 0.18;
  else if (norm < 0.35) return 0;
  else if (norm < 0.38) return -0.3  * sin((norm - 0.35) / 0.03 * PI);
  else if (norm < 0.43) return        sin((norm - 0.38) / 0.05 * PI);
  else if (norm < 0.46) return -0.22 * sin((norm - 0.43) / 0.03 * PI);
  else if (norm < 0.65) return  0.32 * sin((norm - 0.46) / 0.19 * PI);
  return 0;
}


// ==============================
// SOFT PULSATING HEARTS
// ==============================

function drawHearts() {
  let x1 = width * 0.25;
  let x2 = width * 0.75;
  let cy = height * 0.5;

  // Sharp expand on beat, ease back smoothly
  let beatScale1 = 1 + easeOutCubic(1 - beatPhase1) * 0.3;
  let beatScale2 = 1 + easeOutCubic(1 - beatPhase2) * 0.3;

  let base1 = map(smoothHr1, 60, 130, 85, 130);
  let base2 = map(smoothHr2, 60, 130, 85, 130);

  drawSoftHeart(x1, cy, base1 * beatScale1, C.p1a, C.p1b);
  drawSoftHeart(x2, cy, base2 * beatScale2, C.p2a, C.p2b);
}

function drawSoftHeart(cx, cy, size, colInner, colOuter) {
  let layers = [
    { scale: 3.0,  alpha: 7  },
    { scale: 2.2,  alpha: 14 },
    { scale: 1.6,  alpha: 28 },
    { scale: 1.2,  alpha: 55 },
    { scale: 1.0,  alpha: 120},
    { scale: 0.55, alpha: 195},
  ];

  noStroke();

  for (let layer of layers) {
    let sz = size * layer.scale;
    let progress = 1 - (layer.scale - 0.55) / 2.45;
    let r = lerp(colOuter[0], colInner[0], progress);
    let g = lerp(colOuter[1], colInner[1], progress);
    let b = lerp(colOuter[2], colInner[2], progress);
    fill(r, g, b, layer.alpha);
    heartShape(cx, cy, sz);
  }

  // Tiny white specular highlight
  fill(255, 255, 255, 70);
  heartShape(cx, cy, size * 0.16);
}

function heartShape(cx, cy, size) {
  let s = size * 0.5;
  beginShape();
  for (let a = 0; a < TWO_PI; a += 0.03) {
    let x = s * 16 * pow(sin(a), 3) / 16;
    let y = -s * (13 * cos(a) - 5 * cos(2*a) - 2 * cos(3*a) - cos(4*a)) / 16;
    vertex(cx + x, cy + y);
  }
  endShape(CLOSE);
}

function easeOutCubic(x) {
  return 1 - pow(1 - x, 3);
}


// ==============================
// PULSE RINGS (heart-shaped)
// ==============================

function spawnRing(x, y, col) {
  rings.push({ x, y, r: 20, maxR: random(160, 280), alpha: 150, col });
}

function updateRings() {
  for (let i = rings.length - 1; i >= 0; i--) {
    let rg = rings[i];
    rg.r = lerp(rg.r, rg.maxR, 0.07);
    rg.alpha -= 2.8;

    noFill();
    strokeWeight(1.2);
    stroke(rg.col[0], rg.col[1], rg.col[2], rg.alpha);

    push();
    translate(rg.x, rg.y);
    let sc = rg.r / 80;
    scale(sc);
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.05) {
      let x = 16 * pow(sin(a), 3);
      let y = -(13 * cos(a) - 5 * cos(2*a) - 2 * cos(3*a) - cos(4*a));
      vertex(x, y);
    }
    endShape(CLOSE);
    pop();

    if (rg.alpha <= 0) rings.splice(i, 1);
  }
}


// ==============================
// PARTICLES
// ==============================

function spawnParticles(x, y, cola, colb) {
  let n = floor(random(5, 12));
  for (let i = 0; i < n; i++) {
    let angle = random(TWO_PI);
    let speed = random(1, 4);
    let col = random() > 0.5 ? cola : colb;
    particles.push({
      x, y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed - 1,
      size: random(4, 11),
      alpha: random(150, 220),
      col,
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.vx *= 0.97;
    p.alpha -= 3;
    p.size *= 0.97;

    noStroke();
    fill(p.col[0], p.col[1], p.col[2], p.alpha);
    ellipse(p.x, p.y, p.size, p.size);

    if (p.alpha <= 0 || p.size < 0.5) particles.splice(i, 1);
  }
}


// ==============================
// LABELS
// ==============================

function drawLabels() {
  noStroke();
  textSize(13);

  textAlign(LEFT);
  fill(C.p1b[0], C.p1b[1], C.p1b[2], 210);
  text("♥  " + Math.round(smoothHr1) + " bpm", 28, 36);

  textAlign(RIGHT);
  fill(C.p2b[0], C.p2b[1], C.p2b[2], 210);
  text(Math.round(smoothHr2) + " bpm  ♥", width - 28, 36);

  let diff = abs(smoothHr1 - smoothHr2);
  let connection = map(diff, 0, 30, 100, 0, true);
  textAlign(CENTER);
  let pulse = sin(t * 3) * 0.5 + 0.5;
  fill(
    lerp(C.p1b[0], C.cream[0], pulse),
    lerp(C.p1b[1], C.cream[1], pulse),
    lerp(C.p1b[2], C.cream[2], pulse),
    180
  );
  text("sync " + Math.round(connection) + "%", width / 2, 36);
}