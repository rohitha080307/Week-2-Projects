

const feedButton = document.getElementById("feedButton");
const resetButton = document.getElementById("resetButton");

const countDisplay = document.getElementById("count");
const todayCountDisplay = document.getElementById("todayCount");
const levelDisplay = document.getElementById("level");
const monsterMessage = document.getElementById("monsterMessage");
const monster = document.getElementById("monster");
const historyList = document.getElementById("historyList");

const today = new Date().toLocaleDateString("en-CA");

let history = JSON.parse(localStorage.getItem("monsterHistory")) || {};

if (!history[today]) {
    history[today] = 0;
}

let count = history[today];

const messages = [
    "Yummy! Feed me more!",
    "That was delicious!",
    "I'm getting stronger!",
    "You're my favourite human!",
    "Wow! I'm so happy!",
    "Keep going! I love snacks!"
];

function saveData() {
    history[today] = count;
    localStorage.setItem("monsterHistory", JSON.stringify(history));
}

function updateDisplay() {
    countDisplay.textContent = count;
    todayCountDisplay.textContent = count;

    const level = Math.floor(count / 10) + 1;
    levelDisplay.textContent = level;

    if (count === 0) {
        monsterMessage.textContent = "Feed me some clicks!";
    } else {
        monsterMessage.textContent =
            messages[Math.floor(Math.random() * messages.length)];
    }

    if (count >= 30) {
        monster.textContent = "👹";
    } else if (count >= 10) {
        monster.textContent = "😈";
    } else {
        monster.textContent = "👾";
    }

    displayHistory();
}

function displayHistory() {
    historyList.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const dateKey = date.toLocaleDateString("en-CA");
        const clicks = history[dateKey] || 0;

        const formattedDate = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        const item = document.createElement("div");
        item.className = "history-item";

        const dateText = document.createElement("span");
        dateText.textContent = formattedDate;

        const countText = document.createElement("strong");
        countText.textContent = `${clicks} clicks`;

        item.appendChild(dateText);
        item.appendChild(countText);

        historyList.appendChild(item);
    }
}

feedButton.addEventListener("click", function () {
    count++;
    saveData();
    updateDisplay();
});

resetButton.addEventListener("click", function () {
    const confirmed = confirm("Reset today's monster count?");

    if (confirmed) {
        count = 0;
        saveData();
        updateDisplay();
    }
});

updateDisplay();
