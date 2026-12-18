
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
