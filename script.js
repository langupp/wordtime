// ================= DOM =================
const topLine1 = document.getElementById("topLine1");
const secondLine1 = document.getElementById("secondLine1");
const sentence1 = document.getElementById("sentence1");
const task1 = document.getElementById("task1");

const topLine2 = document.getElementById("topLine2");
const secondLine2 = document.getElementById("secondLine2");
const sentence2 = document.getElementById("sentence2");
const task2 = document.getElementById("task2");

const cardsElements = document.querySelectorAll(".card");

const langBtn = document.querySelector(".lang-btn");
const helpBtn = document.getElementById("futh");

const infoBtn = document.getElementById("futi");
const modal = document.getElementById("modal");
const closeBtn = document.getElementById("closeModal");
const modalText = document.getElementById("modalText");

const modalContent = document.querySelector(".modal-content");

// ================= SETTINGS =================
let currentLang = localStorage.getItem("lang") || "ru";
langBtn.textContent = currentLang === "ru" ? "🌐 RU" : "🌐 UA";

const hints = {
  ru: "🧠 Определи время слова свайпом",
  ua: "🧠 Визнач час слова свайпом"
};

const swipeMap = {
  left: "past",
  up: "present",
  right: "future"
};

// ================= DATA =================
let cards = [];
let currentIndex = 0;

// ================= LOAD =================
async function loadCards() {
  try {
    const res = await fetch("data.json");
    cards = await res.json();

    console.log("✅ CARDS LOADED:", cards);

    currentIndex = Math.floor(Math.random() * cards.length);
renderCard();
  } catch (err) {
    console.error("❌ LOAD ERROR:", err);
  }
}

// ================= RENDER =================
function renderCard() {
  if (!cards.length) return;

  const item = cards[currentIndex];

  // CARD 1
  topLine1.textContent = `${item.card1.base} → ${item.card1.past}`;
  secondLine1.textContent = item.card1.translation[currentLang];

  sentence1.innerHTML = item.card1.sentence.replace(
    item.card1.highlight,
    `<span class="highlight">${item.card1.highlight}</span>`
  );

  task1.textContent = hints[currentLang];

  // CARD 2
  topLine2.textContent = `${item.card2.base} → ${item.card2.past}`;
  secondLine2.textContent = item.card2.translation[currentLang];

  sentence2.innerHTML = item.card2.sentence.replace(
    item.card2.highlight,
    `<span class="highlight">${item.card2.highlight}</span>`
  );

  task2.textContent = hints[currentLang];
}

// ================= NEXT =================
function nextCard() {
  let newIndex;

  do {
    newIndex = Math.floor(Math.random() * cards.length);
  } while (newIndex === currentIndex);

  currentIndex = newIndex;
  renderCard();
}

// ================= SWIPE =================
cardsElements.forEach((card) => {
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;
  let isDragging = false;

  card.addEventListener("mousedown", startDrag);
  card.addEventListener("touchstart", startDrag);

  function startDrag(e) {
    isDragging = true;
    const point = e.touches ? e.touches[0] : e;

    startX = point.clientX;
    startY = point.clientY;

    card.style.transition = "none";
  }

  document.addEventListener("mousemove", moveDrag);
  document.addEventListener("touchmove", moveDrag);

  function moveDrag(e) {
    if (!isDragging) return;

    const point = e.touches ? e.touches[0] : e;

    currentX = point.clientX - startX;
    currentY = point.clientY - startY;

    const rotate = currentX * 0.05;

    card.style.transform =
      `translate(${currentX}px, ${currentY}px) rotate(${rotate}deg)`;
  }

  document.addEventListener("mouseup", endDrag);
  document.addEventListener("touchend", endDrag);

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;

    const threshold = 80;

    let direction = null;

    if (Math.abs(currentX) > Math.abs(currentY)) {
      direction = currentX > 0 ? "right" : "left";
    } else {
      direction = currentY < 0 ? "up" : "down";
    }

    if (Math.abs(currentX) < threshold && Math.abs(currentY) < threshold) {
      resetCard(card);
      return;
    }

    if (direction === "down") {
      resetCard(card);
      return;
    }

    const item = cards[currentIndex];
    const userAnswer = swipeMap[direction];

    if (userAnswer === item.answer) {
      flyCard(card, direction);

      setTimeout(() => {
        nextCard();
        resetCard(card);
      }, 400);

    } else {
      resetCard(card);

      card.style.boxShadow = "0 0 20px red";
      setTimeout(() => {
        card.style.boxShadow = "none";
      }, 300);
    }
  }
});

// ================= ANIMATION =================
function flyCard(card, direction) {
  let x = 0;
  let y = 0;

  const distance = 1000;

  if (direction === "right") x = distance;
  if (direction === "left") x = -distance;
  if (direction === "up") y = -distance;

  card.style.transition = "transform 0.4s ease";
  card.style.transform = `translate(${x}px, ${y}px)`;
}

function resetCard(card) {
  card.style.transition = "transform 0.3s ease";
  card.style.transform = "translate(0, 0) rotate(0)";
}

// ================= LANG =================
langBtn.addEventListener("click", () => {
  currentLang = currentLang === "ru" ? "ua" : "ru";
  localStorage.setItem("lang", currentLang);

  langBtn.textContent = currentLang === "ru" ? "🌐 RU" : "🌐 UA";

  renderCard();
});

infoBtn.addEventListener("click", () => {
  modal.style.display = "flex";

  if (currentLang === "ru") {
    modalText.innerHTML = `
      <h2>📘 Правила игры</h2>
      <p>⬅️ Свайп влево = Past (прошедшее время)</p>
      <p>⬆️ Свайп вверх = Present (настоящее время)</p>
      <p>➡️ Свайп вправо = Future (будущее время)</p>
      <br>
      <p>💡 Выбирай правильное время</p>
      <p>🎯 За правильные ответы получаешь очки</p>
    `;
  } else {
    modalText.innerHTML = `
      <h2>📘 Правила гри</h2>
      <p>⬅️ Свайп вліво = Past (минулий час)</p>
      <p>⬆️ Свайп вгору = Present (теперішній час)</p>
      <p>➡️ Свайп вправо = Future (майбутній час)</p>
      <br>
      <p>💡 Обирай правильний час</p>
      <p>🎯 За правильні відповіді отримуєш очки</p>
    `;
  }
  // Закрытие по кнопке X
closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

// Закрытие по клику вне модального окна
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
});
});

// ================= HELP =================
helpBtn.addEventListener("click", () => {
  const item = cards[currentIndex];

  let direction = null;

  if (item.answer === "past") direction = "left";
  if (item.answer === "present") direction = "up";
  if (item.answer === "future") direction = "right";

  if (!direction) return;

  const activeCard = document.querySelector(".card");

  flyCard(activeCard, direction);

  setTimeout(() => {
    nextCard();
    resetCard(activeCard);
  }, 400);
});

// ================= INIT =================
loadCards();