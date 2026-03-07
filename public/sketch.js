// ==============================
// HEART CONNECTION VISUALIZER
// Two-person abstract wave viz
// Palette: #ffdce5 #f7567c #6ea4bf #c2efeb #ecfee8
// ==============================

let socket;

let hr1 = 70;
let hr2 = 75;

let t = 0;

// Smoothed values
let smoothHr1 = 70;
let smoothHr2 = 75;

// Waveform history (for trailing ribbon effect)
let waveHistory1 = [];
let waveHistory2 = [];
const HISTORY_LEN = 180;

// Particle system
let particles = [];
const MAX_PARTICLES = 80;

// Pulse rings
let rings = [];

// Beat timers
let lastBeat1 = 0;
let lastBeat2 = 0;

// Colors
const C = {
  bg:     [10, 8, 14],
  p1a:    [247, 86, 124],   // #f7567c
  p1b:    [255, 220, 229],  // #ffdce5
  p2a:    [110, 164, 191],  // #6ea4bf
  p2b:    [194, 239, 235],  // #c2efeb
  cream:  [236, 254, 232],  // #ecfee8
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

// called from speech.js
function updatePeaks() {
  if (typeof peak1 !== "undefined") {
    if (hr1 > peak1) peak1 = hr1;
  }
  if (typeof peak2 !== "undefined") {
    if (hr2 > peak2) peak2 = hr2;
  }
}

function draw() {
  // Smooth heart rates
  smoothHr1 = lerp(smoothHr1, hr1, 0.05);
  smoothHr2 = lerp(smoothHr2, hr2, 0.05);

  // Beat detection (approximate BPM → seconds per beat)
  let bps1 = smoothHr1 / 60;
  let bps2 = smoothHr2 / 60;
  let now = millis() / 1000;

  if (now - lastBeat1 > 1 / bps1) {
    lastBeat1 = now;
    spawnRing(width * 0.28, height * 0.5, C.p1a);
    spawnParticles(width * 0.28, height * 0.5, C.p1a, C.p1b);
  }
  if (now - lastBeat2 > 1 / bps2) {
    lastBeat2 = now;
    spawnRing(width * 0.72, height * 0.5, C.p2a);
    spawnParticles(width * 0.72, height * 0.5, C.p2a, C.p2b);
  }

  // Dark background with fade
  noStroke();
  fill(C.bg[0], C.bg[1], C.bg[2], 30);
  rect(0, 0, width, height);

  drawBackgroundBlobs();
  drawMergeZone();
  updateRings();
  updateParticles();
  drawRibbons();
  drawPulseOrbs();
  drawLabels();

  t += 0.012;
}


// ==============================
// BACKGROUND AMBIENT BLOBS
// ==============================

function drawBackgroundBlobs() {
  noStroke();

  // Left ambient glow
  let intensity1 = map(smoothHr1, 60, 130, 0, 60);
  let g1 = drawingContext.createRadialGradient(
    width * 0.22, height * 0.5, 0,
    width * 0.22, height * 0.5, width * 0.35
  );
  g1.addColorStop(0, `rgba(${C.p1a[0]},${C.p1a[1]},${C.p1a[2]},${map(intensity1,0,60,0.08,0.18)})`);
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  drawingContext.fillStyle = g1;
  drawingContext.fillRect(0, 0, width, height);

  // Right ambient glow
  let intensity2 = map(smoothHr2, 60, 130, 0, 60);
  let g2 = drawingContext.createRadialGradient(
    width * 0.78, height * 0.5, 0,
    width * 0.78, height * 0.5, width * 0.35
  );
  g2.addColorStop(0, `rgba(${C.p2a[0]},${C.p2a[1]},${C.p2a[2]},${map(intensity2,0,60,0.08,0.18)})`);
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  drawingContext.fillStyle = g2;
  drawingContext.fillRect(0, 0, width, height);
}


// ==============================
// CENTER MERGE ZONE
// ==============================

function drawMergeZone() {
  // The closeness between the two heart rates = connection
  let diff = abs(smoothHr1 - smoothHr2);
  let connection = map(diff, 0, 30, 1, 0, true);

  let glow = connection * 0.25 + sin(t * 2) * 0.04;

  let gc = drawingContext.createRadialGradient(
    width * 0.5, height * 0.5, 0,
    width * 0.5, height * 0.5, width * 0.18
  );
  gc.addColorStop(0, `rgba(${C.cream[0]},${C.cream[1]},${C.cream[2]},${glow})`);
  gc.addColorStop(0.5, `rgba(${C.p1b[0]},${C.p1b[1]},${C.p1b[2]},${glow * 0.4})`);
  gc.addColorStop(1, 'rgba(0,0,0,0)');
  drawingContext.fillStyle = gc;
  drawingContext.fillRect(0, 0, width, height);
}


// ==============================
// WAVEFORM RIBBONS
// ==============================

function drawRibbons() {
  // Sample wave for each user
  let amp1 = map(smoothHr1, 60, 130, 20, 100);
  let amp2 = map(smoothHr2, 60, 130, 20, 100);

  let freq1 = map(smoothHr1, 60, 130, 1.5, 3.5);
  let freq2 = map(smoothHr2, 60, 130, 1.5, 3.5);

  let cy = height * 0.5;

  // Build wave points
  let pts1 = [];
  let pts2 = [];
  let nPts = 300;

  for (let i = 0; i <= nPts; i++) {
    let x = (i / nPts) * width;
    let phase = (x / width) * TWO_PI * freq1 - t * freq1 * 1.4;
    let ecg = ecgWave(phase);
    let y1 = cy - ecg * amp1 + sin(t + x * 0.004) * 12;
    pts1.push({ x, y: y1 });

    let phase2 = (x / width) * TWO_PI * freq2 - t * freq2 * 1.4 + PI;
    let ecg2 = ecgWave(phase2);
    let y2 = cy + ecg2 * amp2 - sin(t * 1.1 + x * 0.004) * 12;
    pts2.push({ x, y: y2 });
  }

  // Draw ribbon 1 with vertical thickness
  let thickness = 14;

  noStroke();
  for (let i = 0; i < pts1.length - 1; i++) {
    let prog = i / pts1.length;
    let alpha = sin(prog * PI) * 180;

    // Color shift from pink to cream toward center
    let cx_frac = abs((pts1[i].x / width) - 0.5) * 2; // 0=center, 1=edge
    let r = lerp(C.p1b[0], C.p1a[0], cx_frac);
    let g = lerp(C.p1b[1], C.p1a[1], cx_frac);
    let b = lerp(C.p1b[2], C.p1a[2], cx_frac);

    fill(r, g, b, alpha);
    let dy = pts1[i+1].y - pts1[i].y;
    let nx = -dy;
    let ny = pts1[i+1].x - pts1[i].x;
    let len = sqrt(nx*nx + ny*ny);
    if (len > 0) {
      nx /= len; ny /= len;
    }

    quad(
      pts1[i].x + nx * thickness,   pts1[i].y + ny * thickness,
      pts1[i].x - nx * thickness,   pts1[i].y - ny * thickness,
      pts1[i+1].x - nx * thickness, pts1[i+1].y - ny * thickness,
      pts1[i+1].x + nx * thickness, pts1[i+1].y + ny * thickness
    );
  }

  // Draw ribbon 2
  for (let i = 0; i < pts2.length - 1; i++) {
    let prog = i / pts2.length;
    let alpha = sin(prog * PI) * 160;

    let cx_frac = abs((pts2[i].x / width) - 0.5) * 2;
    let r = lerp(C.p2b[0], C.p2a[0], cx_frac);
    let g = lerp(C.p2b[1], C.p2a[1], cx_frac);
    let b = lerp(C.p2b[2], C.p2a[2], cx_frac);

    fill(r, g, b, alpha);
    let dy = pts2[i+1].y - pts2[i].y;
    let nx = -dy;
    let ny = pts2[i+1].x - pts2[i].x;
    let len = sqrt(nx*nx + ny*ny);
    if (len > 0) { nx /= len; ny /= len; }

    quad(
      pts2[i].x + nx * thickness,   pts2[i].y + ny * thickness,
      pts2[i].x - nx * thickness,   pts2[i].y - ny * thickness,
      pts2[i+1].x - nx * thickness, pts2[i+1].y - ny * thickness,
      pts2[i+1].x + nx * thickness, pts2[i+1].y + ny * thickness
    );
  }

  // Glowing center line on top
  stroke(C.p1a[0], C.p1a[1], C.p1a[2], 120);
  strokeWeight(1.5);
  noFill();
  beginShape();
  for (let pt of pts1) curveVertex(pt.x, pt.y);
  endShape();

  stroke(C.p2a[0], C.p2a[1], C.p2a[2], 120);
  beginShape();
  for (let pt of pts2) curveVertex(pt.x, pt.y);
  endShape();
}


// ==============================
// ECG WAVE SHAPE
// ==============================

function ecgWave(phase) {
  // Simplified ECG: sharp QRS spike + softer waves
  let p = ((phase % TWO_PI) + TWO_PI) % TWO_PI; // 0..2PI
  let norm = p / TWO_PI; // 0..1

  if (norm < 0.1) {
    // P wave (small bump)
    return sin(norm / 0.1 * PI) * 0.2;
  } else if (norm < 0.35) {
    // Flat
    return 0;
  } else if (norm < 0.38) {
    // Q dip
    return -0.3 * sin((norm - 0.35) / 0.03 * PI);
  } else if (norm < 0.43) {
    // R spike (sharp)
    return sin((norm - 0.38) / 0.05 * PI);
  } else if (norm < 0.46) {
    // S dip
    return -0.2 * sin((norm - 0.43) / 0.03 * PI);
  } else if (norm < 0.65) {
    // T wave (round)
    return 0.35 * sin((norm - 0.46) / 0.19 * PI);
  }
  return 0;
}


// ==============================
// PULSE ORBS
// ==============================

function drawPulseOrbs() {
  let pulse1 = sin(t * smoothHr1 / 10) * 0.15 + 1;
  let pulse2 = sin(t * smoothHr2 / 10) * 0.15 + 1;

  let r1 = map(smoothHr1, 60, 130, 55, 100) * pulse1;
  let r2 = map(smoothHr2, 60, 130, 55, 100) * pulse2;

  let x1 = width * 0.22;
  let x2 = width * 0.78;
  let cy = height * 0.5;

  // Orb 1 glow layers
  noStroke();
  for (let layer = 4; layer >= 0; layer--) {
    let alpha = map(layer, 0, 4, 80, 8);
    let size = r1 * (1 + layer * 0.35);
    fill(C.p1a[0], C.p1a[1], C.p1a[2], alpha);
    ellipse(x1, cy, size, size);
  }
  // Core
  fill(C.p1b[0], C.p1b[1], C.p1b[2], 200);
  ellipse(x1, cy, r1 * 0.5, r1 * 0.5);
  fill(255, 255, 255, 160);
  ellipse(x1, cy, r1 * 0.15, r1 * 0.15);

  // Orb 2 glow layers
  for (let layer = 4; layer >= 0; layer--) {
    let alpha = map(layer, 0, 4, 80, 8);
    let size = r2 * (1 + layer * 0.35);
    fill(C.p2a[0], C.p2a[1], C.p2a[2], alpha);
    ellipse(x2, cy, size, size);
  }
  fill(C.p2b[0], C.p2b[1], C.p2b[2], 200);
  ellipse(x2, cy, r2 * 0.5, r2 * 0.5);
  fill(255, 255, 255, 160);
  ellipse(x2, cy, r2 * 0.15, r2 * 0.15);
}


// ==============================
// PULSE RINGS
// ==============================

function spawnRing(x, y, col) {
  rings.push({ x, y, r: 10, maxR: random(120, 220), alpha: 180, col });
}

function updateRings() {
  for (let i = rings.length - 1; i >= 0; i--) {
    let rg = rings[i];
    rg.r = lerp(rg.r, rg.maxR, 0.08);
    rg.alpha -= 3.5;

    noFill();
    strokeWeight(1.5);
    stroke(rg.col[0], rg.col[1], rg.col[2], rg.alpha);
    ellipse(rg.x, rg.y, rg.r * 2, rg.r * 2);

    if (rg.alpha <= 0) rings.splice(i, 1);
  }
}


// ==============================
// PARTICLES
// ==============================

function spawnParticles(x, y, cola, colb) {
  let n = floor(random(4, 10));
  for (let i = 0; i < n; i++) {
    let angle = random(TWO_PI);
    let speed = random(0.8, 3.5);
    let col = random() > 0.5 ? cola : colb;
    particles.push({
      x, y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      size: random(3, 9),
      alpha: random(160, 220),
      col,
      life: 1
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04; // gentle gravity
    p.vx *= 0.97;
    p.alpha -= 2.8;
    p.size *= 0.98;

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

  // User 1
  fill(C.p1b[0], C.p1b[1], C.p1b[2], 200);
  text("♥  " + Math.round(smoothHr1) + " bpm", 28, 36);

  // User 2
  textAlign(RIGHT);
  fill(C.p2b[0], C.p2b[1], C.p2b[2], 200);
  text(Math.round(smoothHr2) + " bpm  ♥", width - 28, 36);

  // Center: connection indicator
  let diff = abs(smoothHr1 - smoothHr2);
  let connection = map(diff, 0, 30, 100, 0, true);
  let connStr = "sync " + Math.round(connection) + "%";
  textAlign(CENTER);
  let pulse = sin(t * 3) * 0.5 + 0.5;
  fill(
    lerp(C.p1b[0], C.cream[0], pulse),
    lerp(C.p1b[1], C.cream[1], pulse),
    lerp(C.p1b[2], C.cream[2], pulse),
    160
  );
  text(connStr, width / 2, 36);
}