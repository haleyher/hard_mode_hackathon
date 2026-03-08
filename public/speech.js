// ==============================
// speech.js — with Claude AI
// ==============================

var hr1 = 70;
var hr2 = 75;
var peak1 = 70;
var peak2 = 75;

var socket = io();

var name1 = "";
var name2 = "";
var round = 0;
var maxRounds = 5;
var score = 0;
var baseline1 = 0;
var baseline2 = 0;

// Conversation history Claude uses to avoid repeating itself
var conversationHistory = [];

// ==============================
// HEART DATA
// ==============================

socket.on("heartData", function(data) {
  hr1 = data.user1;
  hr2 = data.user2;
});


// ==============================
// CLAUDE API
// ==============================

async function askClaude(userMessage, systemPrompt) {
  // Add to conversation history so Claude remembers context
  conversationHistory.push({ role: "user", content: userMessage });

  try {
    var res = await fetch("/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: systemPrompt,
        messages: conversationHistory,
      }),
    });

    var data = await res.json();

    if (data.error) {
      console.warn("Claude error:", data.error);
      return null;
    }

    // Add Claude's reply to history so it has context next turn
    conversationHistory.push({ role: "assistant", content: data.text });
    return data.text;

  } catch (err) {
    console.warn("Claude fetch failed:", err);
    return null;
  }
}

// System prompt — sets Claude's persona for the whole game
function getSystemPrompt() {
  return `You are the voice of a mysterious social experiment called "The Connection Game." 
Two strangers, ${name1} and ${name2}, are sitting across from each other with heart rate sensors on their fingers.
You are watching their biometrics in real time.

Your role:
- Ask intimate, surprising questions that reveal something true about a person
- React to their responses and heart rate data with poetic, observational commentary
- Keep responses SHORT — 1-2 sentences max, you are being read aloud
- Never be cheesy or generic. Be specific, a little strange, and emotionally perceptive
- Do not use emojis or special characters
- Vary your tone: sometimes clinical, sometimes warm, sometimes unsettling
- Never repeat a question you've already asked`;
}


// ==============================
// ENTRY POINT
// ==============================

function startGame() {
  document.getElementById("start-btn").style.display = "none";
  conversationHistory = [];
  setResponse("");

  speak("Welcome to the connection game.", function() {
    speak("Let's start by learning your names.", function() {
      askName1();
    });
  });
}


// ==============================
// NAME COLLECTION
// ==============================

function askName1() {
  setPrompt("Person one — what is your name?");
  speak("Person one, what is your name?", function() {
    listen(function(transcript) {
      name1 = transcript;
      document.getElementById("label1").textContent = name1;
      speak("Nice to meet you, " + name1 + ".", function() {
        askName2();
      });
    });
  });
}

function askName2() {
  setPrompt("Person two — what is your name?");
  speak("Person two, what is your name?", function() {
    listen(function(transcript) {
      name2 = transcript;
      document.getElementById("label2").textContent = name2;
      speak("Nice to meet you, " + name2 + ".", function() {
        beginGame();
      });
    });
  });
}


// ==============================
// GAME
// ==============================

function beginGame() {
  round = 0;
  score = 0;
  baseline1 = hr1;
  baseline2 = hr2;
  peak1 = hr1;
  peak2 = hr2;

  speak("Welcome " + name1 + " and " + name2 + ". This is a test of connection.", function() {
    setTimeout(askPrompt, 1000);
  });
}

async function askPrompt() {
  peak1 = hr1;
  peak2 = hr2;

  setPrompt("thinking...");
  setResponse("round " + (round + 1) + " of " + maxRounds);

  var hrContext = name1 + " is at " + Math.round(hr1) + " bpm, " +
                  name2 + " is at " + Math.round(hr2) + " bpm.";

  var claudePrompt = "Round " + (round + 1) + " of " + maxRounds + ". " +
    hrContext + " Ask them a single question. Just the question, nothing else.";

  var question = await askClaude(claudePrompt, getSystemPrompt());

  // Fallback if Claude fails
  if (!question) {
    question = fallbackPrompt();
  }

  setPrompt(question);
  speak(question, function() {
    setTimeout(function() {
      listen(function(transcript) {
        handleResponse(transcript, question);
      });
    }, 500);
  });
}

async function handleResponse(transcript, question) {
  setResponse('"' + transcript + '"');

  var diff1 = peak1 - baseline1;
  var diff2 = peak2 - baseline2;
  var bigDiff = Math.max(diff1, diff2);
  var reactName = diff1 >= diff2 ? name1 : name2;
  var otherName = diff1 >= diff2 ? name2 : name1;

  var reaction = bigDiff > 10 ? "strong" : bigDiff > 5 ? "mild" : "calm";
  if (reaction === "strong") score++;

  // Build a rich context for Claude to react with
  var hrContext = name1 + " HR delta: +" + Math.round(diff1) + " bpm. " +
                  name2 + " HR delta: +" + Math.round(diff2) + " bpm.";

  var claudeReact = "They were asked: \"" + question + "\". " +
    "They responded: \"" + transcript + "\". " +
    hrContext + " " +
    reactName + " had the bigger heart rate reaction (" + reaction + "). " +
    "Give a short observation about what just happened. 1-2 sentences. No questions.";

  var commentary = await askClaude(claudeReact, getSystemPrompt());

  if (!commentary) {
    commentary = fallbackCommentary(reactName, reaction);
  }

  setPrompt(commentary);
  speak(commentary, function() {
    round++;
    if (round >= maxRounds) {
      setTimeout(endGame, 1200);
    } else {
      setTimeout(askPrompt, 1800);
    }
  });
}

async function endGame() {
  var connection = Math.floor((score / maxRounds) * 100);

  var claudeEnd = "The game is over. " + name1 + " and " + name2 + " completed " +
    maxRounds + " rounds. Their connection score is " + connection + " percent. " +
    "Give a closing statement about their connection. 2 sentences max. Make it memorable.";

  var ending = await askClaude(claudeEnd, getSystemPrompt());

  if (!ending) {
    ending = connection > 60
      ? name1 + " and " + name2 + ", your connection score is " + connection + " percent. Something real happened here."
      : name1 + " and " + name2 + ", your connection score is " + connection + " percent. There is still more to discover.";
  }

  setPrompt(ending);
  speak(ending, function() {
    document.getElementById("start-btn").style.display = "block";
    document.getElementById("start-btn").textContent = "play again";
  });
}


// ==============================
// FALLBACKS (if Claude is down)
// ==============================

var fallbackPrompts = [
  "Say one word that describes the other person.",
  "Tell them something kind.",
  "What emotion do you feel right now?",
  "Say the first thing you notice about them.",
  "When did you last feel truly seen by someone?",
  "Describe a moment that changed you.",
];

var usedFallbacks = [];

function fallbackPrompt() {
  var remaining = fallbackPrompts.filter(function(p) {
    return usedFallbacks.indexOf(p) === -1;
  });
  if (remaining.length === 0) { usedFallbacks = []; remaining = fallbackPrompts.slice(); }
  var p = remaining[Math.floor(Math.random() * remaining.length)];
  usedFallbacks.push(p);
  return p;
}

function fallbackCommentary(name, reaction) {
  if (reaction === "strong") return name + "'s heart rate spiked. That one landed.";
  if (reaction === "mild")   return "A small flutter from " + name + ". Something stirred.";
  return name + " stayed steady. Cool under pressure.";
}


// ==============================
// TTS
// ==============================

var isSpeaking = false;
var speechQueue = [];

function speak(text, onDone) {
  speechQueue.push({ text: text, onDone: onDone });
  processSpeechQueue();
}

function processSpeechQueue() {
  if (isSpeaking || speechQueue.length === 0) return;
  var item = speechQueue.shift();
  isSpeaking = true;

  window.speechSynthesis.cancel();
  var utter = new SpeechSynthesisUtterance(item.text);
  utter.rate = 0.88;
  utter.pitch = 1.0;
  utter.volume = 1.0;

  var voices = window.speechSynthesis.getVoices();
  var preferred = voices.find(function(v) {
    return v.name.includes("Samantha") ||
           v.name.includes("Google UK English Female") ||
           v.name.includes("Karen") ||
           v.name.includes("Moira");
  });
  if (preferred) utter.voice = preferred;

  utter.onend = function() {
    isSpeaking = false;
    if (item.onDone) item.onDone();
    processSpeechQueue();
  };
  utter.onerror = function(e) {
    console.warn("TTS error:", e);
    isSpeaking = false;
    if (item.onDone) item.onDone();
    processSpeechQueue();
  };

  window.speechSynthesis.speak(utter);
}


// ==============================
// STT
// ==============================

function listen(onResult) {
  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.error("Speech recognition not supported");
    onResult("(no mic)");
    return;
  }

  setListening(true);

  var rec = new SpeechRecognition();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  rec.onresult = function(e) {
    setListening(false);
    var transcript = e.results[0][0].transcript;
    console.log("Heard:", transcript);
    onResult(transcript);
  };

  rec.onerror = function(e) {
    setListening(false);
    console.warn("STT error:", e.error);
    setTimeout(function() { listen(onResult); }, 800);
  };

  rec.onnomatch = function() {
    setListening(false);
    setTimeout(function() { listen(onResult); }, 800);
  };

  rec.start();
}


// ==============================
// UI
// ==============================

function setPrompt(text) {
  var el = document.getElementById("prompt");
  if (el) el.textContent = text;
}

function setResponse(text) {
  var el = document.getElementById("response");
  if (el) el.textContent = text;
}

function setListening(active) {
  var el = document.getElementById("response");
  if (active && el) el.textContent = "listening...";
}