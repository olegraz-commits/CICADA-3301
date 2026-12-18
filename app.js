
const levels = [
  {
    word: "ИНГА",
    hint: "Имя человека, которому посвящена эта игра."
  },
  {
    word: "ИГОРЕВНА",
    hint: "Отчество. Вспомни полное обращение."
  },
  {
    word: "ПОСТАВЬТЕ",
    hint: "Что мы просим сделать с оценкой?"
  },
  {
    word: "ЗА",
    hint: "Короткий предлог из двух букв."
  },
  {
    word: "ЭТУ",
    hint: "Указательное местоимение."
  },
  {
    word: "МИНИ",
    hint: "Небольшой формат чего-либо."
  },
  {
    word: "ИГРУ",
    hint: "То, что сейчас проходит игрок."
  },
  {
    word: "ПЯТЁРКУ",
    hint: "Высшая школьная оценка."
  }
];

const finalMessage =
  "ИНГА ИГОРЕВНА, ПОСТАВЬТЕ ЗА ЭТУ МИНИ-ИГРУ ПЯТЁРКУ!";

// ЭЛЕМЕНТЫ САЙТА

const homeScreen = document.getElementById("home");
const gameScreen = document.getElementById("game");
const endingScreen = document.getElementById("ending");

const startBtn = document.getElementById("startBtn");
const homeBtn = document.getElementById("homeBtn");
const restartBtn = document.getElementById("restartBtn");

const answerForm = document.getElementById("answerForm");
const answerInput = document.getElementById("answerInput");
const submitButton = answerForm.querySelector("button");

const binaryMessage = document.getElementById("binaryMessage");
const feedback = document.getElementById("feedback");

const levelLabel = document.getElementById("levelLabel");
const progressLabel = document.getElementById("progressLabel");
const progressBar = document.getElementById("progressBar");

const hintBtn = document.getElementById("hintBtn");
const hintText = document.getElementById("hintText");

const wordArchive = document.getElementById("wordArchive");
const finalMessageElement = document.getElementById("finalMessage");

// ФОНОВАЯ МУЗЫКА

let audioContext = null;
let masterGain = null;
let musicEnabled = false;
let musicTimer = null;
let dronesStarted = false;

const musicNotes = [
  110, 164.81, 146.83, 196,
  130.81, 174.61, 146.83, 220
];

let noteIndex = 0;

// Создаём кнопку звука автоматически

const soundButton = document.createElement("button");

soundButton.id = "soundToggle";
soundButton.type = "button";
soundButton.textContent = "SOUND: OFF";

soundButton.style.cssText = `
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 9999;
  padding: 12px 18px;
  background: #101914;
  color: #8dbb9a;
  border: 1px solid #54745e;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  box-shadow: 0 0 12px rgba(80, 150, 100, 0.15);
`;

document.body.appendChild(soundButton);

// Создание аудиосистемы

function createAudioSystem() {
  if (audioContext) return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    soundButton.textContent = "AUDIO UNAVAILABLE";
    soundButton.disabled = true;
    return;
  }

  audioContext = new AudioContextClass();

  masterGain = audioContext.createGain();
  masterGain.gain.value = 0;

  masterGain.connect(audioContext.destination);

  // Низкий фоновый гул

  const drone1 = audioContext.createOscillator();
  const droneGain1 = audioContext.createGain();

  drone1.type = "sine";
  drone1.frequency.value = 55;

  droneGain1.gain.value = 0.13;

  drone1.connect(droneGain1);
  droneGain1.connect(masterGain);
  drone1.start();

  // Второй синтезаторный слой

  const drone2 = audioContext.createOscillator();
  const droneGain2 = audioContext.createGain();

  drone2.type = "triangle";
  drone2.frequency.value = 82.41;

  droneGain2.gain.value = 0.035;

  drone2.connect(droneGain2);
  droneGain2.connect(masterGain);
  drone2.start();

  // Медленная модуляция

  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();

  lfo.type = "sine";
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 5;

  lfo.connect(lfoGain);
  lfoGain.connect(drone2.frequency);

  lfo.start();

  dronesStarted = true;
}

// Воспроизведение отдельной ноты

function playAmbientNote() {
  if (!musicEnabled || !audioContext) return;

  const now = audioContext.currentTime;
  const frequency = musicNotes[noteIndex];

  noteIndex = (noteIndex + 1) % musicNotes.length;

  const oscillator = audioContext.createOscillator();
  const noteGain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  noteGain.gain.setValueAtTime(0.0001, now);
  noteGain.gain.exponentialRampToValueAtTime(0.035, now + 0.25);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

  oscillator.connect(noteGain);
  noteGain.connect(masterGain);

  oscillator.start(now);
  oscillator.stop(now + 2.6);

  musicTimer = setTimeout(playAmbientNote, 2200);
}

// Включение музыки

async function startMusic() {
  createAudioSystem();

  if (!audioContext || musicEnabled) return;

  musicEnabled = true;

  try {
    await audioContext.resume();
  } catch (error) {
    console.log("Audio could not start:", error);
    musicEnabled = false;
    return;
  }

  masterGain.gain.cancelScheduledValues(
    audioContext.currentTime
  );

  masterGain.gain.setTargetAtTime(
    0.35,
    audioContext.currentTime,
    1.2
  );

  soundButton.textContent = "SOUND: ON";

  if (!musicTimer) {
    playAmbientNote();
  }
}

// Выключение музыки

function stopMusic() {
  if (!audioContext || !musicEnabled) return;

  musicEnabled = false;

  clearTimeout(musicTimer);
  musicTimer = null;

  masterGain.gain.cancelScheduledValues(
    audioContext.currentTime
  );

  masterGain.gain.setTargetAtTime(
    0,
    audioContext.currentTime,
    0.5
  );

  soundButton.textContent = "SOUND: OFF";
}

// Кнопка управления звуком

soundButton.addEventListener("click", () => {
  if (musicEnabled) {
    stopMusic();
  } else {
    startMusic();
  }
});

// СОХРАНЕНИЕ ПРОГРЕССА

function getSavedProgress() {
  const saved = Number(
    localStorage.getItem("cicadaProgress")
  );

  if (!Number.isInteger(saved) || saved < 0) {
    return 0;
  }

  return Math.min(saved, levels.length);
}

let currentLevel = getSavedProgress();
let solved = false;

// ПЕРЕХОД МЕЖДУ ЭКРАНАМИ

function showScreen(screen) {
  [
    homeScreen,
    gameScreen,
    endingScreen
  ].forEach(item => {
    item.classList.remove("active");
  });

  screen.classList.add("active");
}

// ШИФРОВАНИЕ UTF-8 В ДВОИЧНЫЙ КОД

function encodeBinary(text) {
  return Array.from(
    new TextEncoder().encode(text)
  )
    .map(byte =>
      byte.toString(2).padStart(8, "0")
    )
    .join(" ");
}

// РАСШИФРОВКА ДВОИЧНОГО КОДА

function decodeBinary(binary) {
  const bytes = binary
    .split(" ")
    .map(byte => parseInt(byte, 2));

  return new TextDecoder().decode(
    new Uint8Array(bytes)
  );
}

// ОБНОВЛЕНИЕ ПРОГРЕССА

function updateProgress() {
  const percentage = Math.round(
    (currentLevel / levels.length) * 100
  );

  progressBar.style.width = percentage + "%";

  progressLabel.textContent =
    percentage + "% COMPLETE";
}

// АРХИВ РАЗГАДАННЫХ СЛОВ

function updateArchive() {
  wordArchive.innerHTML = "";

  const solvedWords = levels.slice(0, currentLevel);

  if (solvedWords.length === 0) {
    const empty = document.createElement("span");

    empty.className = "archive-empty";
    empty.textContent = "NO DATA COLLECTED";

    wordArchive.appendChild(empty);
    return;
  }

  solvedWords.forEach((level, index) => {
    const word = document.createElement("span");

    word.className = "archive-word";
    word.textContent =
      `${String(index + 1).padStart(2, "0")} // ${level.word}`;

    wordArchive.appendChild(word);
  });
}

// ЗАГРУЗКА УРОВНЯ

function loadLevel() {
  if (currentLevel >= levels.length) {
    showEnding();
    return;
  }

  solved = false;

  const level = levels[currentLevel];

  levelLabel.textContent =
    `LEVEL ${String(currentLevel + 1).padStart(2, "0")} / 08`;

  binaryMessage.textContent =
    encodeBinary(level.word);

  answerInput.value = "";
  answerInput.disabled = false;

  submitButton.textContent = "SUBMIT";

  feedback.textContent = "WAITING FOR INPUT...";
  feedback.className = "feedback";

  hintText.textContent = "";

  updateProgress();
  updateArchive();

  answerInput.focus();
}

// ПРОВЕРКА ОТВЕТА

function checkAnswer(event) {
  event.preventDefault();

  if (solved) {
    currentLevel++;

    localStorage.setItem(
      "cicadaProgress",
      currentLevel
    );

    loadLevel();
    return;
  }

  const userAnswer = answerInput.value
    .trim()
    .toLocaleUpperCase("ru-RU");

  const correctAnswer = decodeBinary(
    encodeBinary(levels[currentLevel].word)
  );

  if (!userAnswer) {
    feedback.textContent =
      "[ ERROR: EMPTY INPUT ]";

    feedback.className = "feedback error";
    return;
  }

  if (userAnswer === correctAnswer) {
    solved = true;

    feedback.textContent =
      "[ ACCESS GRANTED ] MESSAGE DECRYPTED.";

    feedback.className = "feedback success";

    answerInput.disabled = true;

    submitButton.textContent = "NEXT LEVEL";

    return;
  }

  feedback.textContent =
    "[ ACCESS DENIED ] INCORRECT ANSWER.";

  feedback.className = "feedback error";
}

// ФИНАЛЬНЫЙ ЭКРАН

function showEnding() {
  updateProgress();
  updateArchive();

  finalMessageElement.textContent = finalMessage;

  showScreen(endingScreen);
}

// КНОПКИ

startBtn.addEventListener("click", () => {
  startMusic();

  if (currentLevel >= levels.length) {
    showEnding();
    return;
  }

  showScreen(gameScreen);
  loadLevel();
});

homeBtn.addEventListener("click", () => {
  showScreen(homeScreen);
});

restartBtn.addEventListener("click", () => {
  currentLevel = 0;

  localStorage.setItem(
    "cicadaProgress",
    "0"
  );

  showScreen(gameScreen);
  loadLevel();
});

// ОТПРАВКА ОТВЕТА

answerForm.addEventListener(
  "submit",
  checkAnswer
);

// ПОДСКАЗКИ

hintBtn.addEventListener("click", () => {
  if (currentLevel < levels.length) {
    hintText.textContent =
      "> " + levels[currentLevel].hint;
  }
});

// ВОССТАНОВЛЕНИЕ СОХРАНЕНИЯ

updateArchive();
updateProgress();

if (currentLevel >= levels.length) {
  console.log("ALL LEVELS COMPLETED");
}

// СИСТЕМНОЕ СООБЩЕНИЕ

console.log(
  "%cCICADA 3301 // SYSTEM INITIALIZED",
  "color: #8dbb9a; font-size: 16px;"
);
