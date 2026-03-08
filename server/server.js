const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));
app.use(express.json());

// ==============================
// CLAUDE API PROXY
// Keeps your API key server-side
// Set via: ANTHROPIC_API_KEY=sk-... node server.js
// ==============================

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";

app.post("/claude", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY not set" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",  // fast + cheap for real-time use
        max_tokens: 120,
        messages: req.body.messages,
        system: req.body.system,
      }),
    });

    const data = await response.json();

    if (data.error) {
      console.error("Claude error:", data.error);
      return res.status(500).json({ error: data.error.message });
    }

    const text = data.content?.[0]?.text || "";
    res.json({ text });
  } catch (err) {
    console.error("Claude fetch error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// SERIAL PORT CONFIG
// ==============================

const SERIAL_USER1 = process.env.PORT_USER1 || "/dev/tty.usbmodem1101";
const SERIAL_USER2 = process.env.PORT_USER2 || "/dev/tty.usbmodem1201";
const BAUD_RATE = 115200;

// ==============================
// STATE
// ==============================

let heartData = { user1: 70, user2: 75 };

let gameState = {
  phase: "idle",
  names: { user1: null, user2: null },
  baselines: { user1: 0, user2: 0 },
  peaks: { user1: 0, user2: 0 },
  round: 0,
  maxRounds: 5,
  score: 0,
};

let displaySockets = [];

// ==============================
// SERIAL — safe async connect
// ==============================

async function connectSerial(portPath, userId) {
  // Check if serialport package is even installed
  let SerialPort, ReadlineParser;
  try {
    ({ SerialPort } = require("serialport"));
    ({ ReadlineParser } = require("@serialport/parser-readline"));
  } catch (e) {
    console.warn(`serialport package not found — simulating ${userId}`);
    simulateHR(userId);
    return;
  }

  // Try to list ports first to confirm the device exists
  let ports;
  try {
    ports = await SerialPort.list();
  } catch (e) {
    console.warn(`Could not list serial ports — simulating ${userId}`);
    simulateHR(userId);
    return;
  }

  const found = ports.find(p => p.path === portPath);
  if (!found) {
    console.warn(`Port ${portPath} not found. Available ports:`);
    ports.forEach(p => console.warn(`  ${p.path} — ${p.manufacturer || "unknown"}`));
    console.warn(`→ Simulating HR for ${userId}`);
    simulateHR(userId);
    return;
  }

  // Port exists — open it
  const port = new SerialPort({ path: portPath, baudRate: BAUD_RATE, autoOpen: false });
  const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

  port.open((err) => {
    if (err) {
      console.warn(`Failed to open ${portPath}: ${err.message} — simulating ${userId}`);
      simulateHR(userId);
      return;
    }
    console.log(`Serial open: ${portPath} → ${userId}`);
  });

  parser.on("data", (line) => {
    line = line.trim();
    // Only process lines like "BPM:72.45"
    if (!line.startsWith("BPM:")) return;
    const bpm = parseFloat(line.split(":")[1]);
    if (isNaN(bpm)) return;

    io.emit("sensorStatus", { userId, fingerDetected: true });
    heartData[userId] = clamp(bpm, 40, 200);
    trackPeak(userId);
    io.emit("heartData", heartData);
  });

  port.on("error", (err) => {
    console.error(`Serial error on ${portPath}:`, err.message);
  });

  port.on("close", () => {
    console.warn(`${portPath} closed — retrying in 3s...`);
    setTimeout(() => connectSerial(portPath, userId), 3000);
  });
}

function simulateHR(userId) {
  let bpm = userId === "user1" ? 70 : 75;
  console.log(`Simulating HR for ${userId} (starting at ${bpm} bpm)`);
  setInterval(() => {
    bpm = clamp(bpm + (Math.random() * 4 - 2), 55, 120);
    heartData[userId] = bpm;
    trackPeak(userId);
    io.emit("heartData", heartData);
  }, 500);
}

function trackPeak(userId) {
  if (gameState.phase === "playing") {
    if (heartData[userId] > gameState.peaks[userId]) {
      gameState.peaks[userId] = heartData[userId];
    }
  }
}

// Connect both — falls back to simulation per-device if not found
connectSerial(SERIAL_USER1, "user1");
connectSerial(SERIAL_USER2, "user2");


// ==============================
// PROMPTS
// ==============================

const prompts = [
  "Say one word that describes the other person.",
  "Look into their eyes for five seconds.",
  "Tell them something kind.",
  "What emotion do you feel right now?",
  "Say the first thing you notice about them.",
  "When did you last feel truly seen by someone?",
  "Describe a moment that changed you.",
  "What's something you've never told a stranger?",
];

function pickPrompt() {
  return prompts[Math.floor(Math.random() * prompts.length)];
}


// ==============================
// SOCKET EVENTS
// ==============================

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId === "user1" || userId === "user2") {
    console.log(`${userId} connected`);
    socket.emit("gameState", gameState);
    socket.emit("heartData", heartData);

    socket.on("submitName", (name) => {
      gameState.names[userId] = name.trim();
      console.log(`${userId} name: "${name}"`);
      io.emit("nameUpdate", gameState.names);
      if (gameState.names.user1 && gameState.names.user2) startGame();
    });

    socket.on("submitResponse", ({ userId: uid, transcript }) => {
      console.log(`${uid} response: "${transcript}"`);
      const reaction = detectReaction(uid);
      const name = gameState.names[uid] || uid;
      const commentary = generateCommentary(name, reaction, transcript);

      if (reaction === "strong") gameState.score++;

      io.emit("roundResult", {
        userId: uid, transcript, reaction, commentary,
        peaks: { ...gameState.peaks },
        baselines: { ...gameState.baselines },
      });

      setTimeout(() => nextRound(), 3500);
    });

    socket.on("disconnect", () => console.log(`${userId} disconnected`));

  } else {
    // Laptop display
    displaySockets.push(socket);
    socket.emit("gameState", gameState);
    socket.emit("heartData", heartData);

    socket.on("startGame", () => {
      if (gameState.phase === "idle") beginNaming();
    });

    socket.on("disconnect", () => {
      displaySockets = displaySockets.filter(s => s !== socket);
    });
  }
});


// ==============================
// GAME FLOW
// ==============================

function beginNaming() {
  gameState.phase = "naming";
  gameState.names = { user1: null, user2: null };
  io.emit("phase", { phase: "naming" });
  console.log("→ Phase: naming");
}

function startGame() {
  gameState.phase = "playing";
  gameState.round = 0;
  gameState.score = 0;
  gameState.baselines.user1 = heartData.user1;
  gameState.baselines.user2 = heartData.user2;
  gameState.peaks.user1 = heartData.user1;
  gameState.peaks.user2 = heartData.user2;

  const { user1: n1, user2: n2 } = gameState.names;
  io.emit("phase", { phase: "playing", names: gameState.names });
  io.emit("announce", { text: `Welcome ${n1} and ${n2}. This is a test of connection.` });

  console.log(`→ Game started: ${n1} & ${n2}`);
  setTimeout(sendPrompt, 3500);
}

function sendPrompt() {
  if (gameState.phase !== "playing") return;

  gameState.peaks.user1 = heartData.user1;
  gameState.peaks.user2 = heartData.user2;

  const prompt = pickPrompt();
  io.emit("prompt", {
    text: prompt,
    round: gameState.round,
    maxRounds: gameState.maxRounds,
  });

  console.log(`→ Round ${gameState.round + 1}/${gameState.maxRounds}: "${prompt}"`);
}

function nextRound() {
  gameState.round++;
  if (gameState.round >= gameState.maxRounds) {
    endGame();
  } else {
    setTimeout(sendPrompt, 1500);
  }
}

function endGame() {
  gameState.phase = "done";
  const connection = Math.floor((gameState.score / gameState.maxRounds) * 100);
  const { user1: n1, user2: n2 } = gameState.names;

  const text = connection > 60
    ? `${n1} and ${n2}, your connection score is ${connection} percent. Something real happened here.`
    : `${n1} and ${n2}, your connection score is ${connection} percent. There is still more to discover.`;

  io.emit("phase", { phase: "done", score: connection });
  io.emit("announce", { text });
  console.log(`→ Game over. Connection: ${connection}%`);
}


// ==============================
// REACTION DETECTION
// ==============================

function detectReaction(userId) {
  const diff = gameState.peaks[userId] - gameState.baselines[userId];
  if (diff > 10) return "strong";
  if (diff > 5)  return "mild";
  return "calm";
}


// ==============================
// COMMENTARY
// (replace body with Gemini later)
// ==============================

function generateCommentary(name, reaction, transcript) {
  const strong = [
    `${name}'s heart rate spiked. That one landed.`,
    `Something about that moved ${name}. Their heart didn't lie.`,
    `${name} felt that. Heart rate up significantly.`,
  ];
  const mild = [
    `A small flutter from ${name}. Something stirred.`,
    `${name}'s pulse shifted — just a little.`,
  ];
  const calm = [
    `${name} stayed steady. Cool under pressure.`,
    `No reaction from ${name}. Or maybe they're just very calm.`,
  ];

  const pool = reaction === "strong" ? strong : reaction === "mild" ? mild : calm;
  return pool[Math.floor(Math.random() * pool.length)];
}


// ==============================
// UTILS
// ==============================

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}


// ==============================
// START
// ==============================

server.listen(3000, () => {
  console.log("\nServer on http://localhost:3000");
  console.log("To use real sensors, run:");
  console.log("  PORT_USER1=/dev/tty.usbmodemXXXX PORT_USER2=/dev/tty.usbmodemYYYY node server.js\n");
});