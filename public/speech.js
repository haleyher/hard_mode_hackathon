// ==============================
// GAME STATE
// ==============================

let baseline1 = 0;
let baseline2 = 0;

let round = 0;
let maxRounds = 5;

let peak1 = 0;
let peak2 = 0;

let score = 0;


// ==============================
// PROMPTS
// ==============================

const prompts = [
  "Say one word describing the other person.",
  "Look into their eyes for five seconds.",
  "Tell them something kind.",
  "What emotion do you feel right now?",
  "Say the first thing you notice about them."
];


// ==============================
// BASELINE HEART RATE
// ==============================

function recordBaseline(){

  baseline1 = hr1;
  baseline2 = hr2;

  peak1 = hr1;
  peak2 = hr2;

  console.log("Baseline:", baseline1, baseline2);

}


// ==============================
// TEXT TO SPEECH
// ==============================

function speak(text){

  const msg = new SpeechSynthesisUtterance(text);
  msg.rate = 0.95;

  speechSynthesis.speak(msg);

}


// ==============================
// SPEECH RECOGNITION
// ==============================

function listen(){

  const recognition = new webkitSpeechRecognition();

  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = function(event){

    let transcript = event.results[0][0].transcript;

    document.getElementById("response").innerText =
      "You said: " + transcript;

    let reaction = detectReaction();

    console.log("Reaction:", reaction);

    if(reaction === "strong"){
      score += 1;
    }

    setTimeout(nextRound, 2000);

  }

  recognition.start();

}


// ==============================
// PROMPT SYSTEM
// ==============================

function askPrompt(){

  let prompt = prompts[Math.floor(Math.random()*prompts.length)];

  document.getElementById("prompt").innerText = prompt;

  speak(prompt);

  peak1 = hr1;
  peak2 = hr2;

  setTimeout(()=>{
    listen();
  },3000);

}


// ==============================
// HEART REACTION DETECTION
// ==============================

function detectReaction(){

  let diff1 = peak1 - baseline1;
  let diff2 = peak2 - baseline2;

  if(diff1 > 8 || diff2 > 8){
    return "strong";
  }

  return "calm";

}


// ==============================
// GAME FLOW
// ==============================

function startGame(){

  round = 0;
  score = 0;

  speak("Welcome. This test measures connection.");

  setTimeout(()=>{

    speak("Recording your baseline heart rate.");

    setTimeout(()=>{

      recordBaseline();

      askPrompt();

    },3000);

  },2000);

}


function nextRound(){

  round++;

  if(round >= maxRounds){
    endGame();
    return;
  }

  askPrompt();

}


// ==============================
// FINAL RESULT
// ==============================

function endGame(){

  let connection = Math.floor((score/maxRounds)*100);

  let message = "Connection level " + connection + " percent.";

  document.getElementById("prompt").innerText = message;

  speak(message);

}