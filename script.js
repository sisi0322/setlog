```javascript
"use strict";

/* =========================
   保存設定
========================= */

const ENTRY_STORAGE_KEY = "penguin-diary-entries-v1";
const WORD_STORAGE_KEY = "penguin-diary-word-settings-v1";

const moodInfo = {
  good: {
    label: "良い日"
  },
  normal: {
    label: "まぁまぁの日"
  },
  bad: {
    label: "悪い日"
  }
};

let entries = loadEntries();

let wordSettings = loadWordSettings();

let selectedMood = null;


/* =========================
   HTML要素
========================= */

const diaryDateInput = document.getElementById("diary-date");
const diaryTextInput = document.getElementById("diary-text");
const moodButtons = document.querySelectorAll(".mood-button");
const selectedMoodLabel = document.getElementById("selected-mood-label");
const saveButton = document.getElementById("save-diary");
const clearEditorButton = document.getElementById("clear-editor");
const saveMessage = document.getElementById("save-message");

const rankingMonthSelect = document.getElementById("ranking-month");
const rankingMoodSelect = document.getElementById("ranking-mood");
const rankingList = document.getElementById("word-ranking");

const searchInput = document.getElementById("diary-search");
const searchButton = document.getElementById("search-button");
const clearSearchButton = document.getElementById("clear-search");
const searchResults = document.getElementById("search-results");

const trackedWordInput = document.getElementById("tracked-word-input");
const addTrackedWordButton = document.getElementById("add-tracked-word");
const trackedWordList = document.getElementById("tracked-word-list");

const excludedWordInput = document.getElementById("excluded-word-input");
const addExcludedWordButton = document.getElementById("add-excluded-word");
const excludedWordList = document.getElementById("excluded-word-list");

const toggleExcludedWordsButton =
  document.getElementById("toggle-excluded-words");

const excludedWordsContent =
  document.getElementById("excluded-words-content");

const excludedWordsArrow =
  document.getElementById("excluded-words-arrow");

const diaryHistory = document.getElementById("diary-history");

const exportBackupButton = document.getElementById("export-backup");
const importBackupInput = document.getElementById("import-backup");
const backupMessage = document.getElementById("backup-message");


/* =========================
   除外単語リストの開閉
========================= */

toggleExcludedWordsButton.addEventListener("click", () => {
  const isOpen =
    toggleExcludedWordsButton.getAttribute("aria-expanded") === "true";

  const nextOpen = !isOpen;

  toggleExcludedWordsButton.setAttribute(
    "aria-expanded",
    String(nextOpen)
  );

  excludedWordsContent.classList.toggle("open", nextOpen);

  excludedWordsArrow.textContent = nextOpen ? "▲" : "▼";
});


/* =========================
   日付
========================= */

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCurrentMonthString() {
  return getLocalDateString().slice(0, 7);
}

function formatDate(dateString) {
  const parts = dateString.split("-");

  if (parts.length !== 3) {
    return dateString;
  }

  return `${parts[0]}年${Number(parts[1])}月${Number(parts[2])}日`;
}


/* =========================
   localStorage
========================= */

function loadEntries() {
  try {
    const saved = localStorage.getItem(ENTRY_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(entry => {
      return (
        entry &&
        typeof entry.date === "string" &&
        typeof entry.text === "string" &&
        Object.hasOwn(moodInfo, entry.mood)
      );
    });
  } catch (error) {
    console.error("日記の読み込みに失敗しました", error);
    return [];
  }
}

function saveEntries() {
  try {
    localStorage.setItem(
      ENTRY_STORAGE_KEY,
      JSON.stringify(entries)
    );

    return true;
  } catch (error) {
    console.error("日記の保存に失敗しました", error);

    alert(
      "日記を保存できませんでした。ブラウザの保存容量を確認してください。"
    );

    return false;
  }
}

function loadWordSettings() {
  const defaultSettings = {
    trackedWords: [],
    excludedWords: []
  };

  try {
    const saved = localStorage.getItem(WORD_STORAGE_KEY);

    if (!saved) {
      return defaultSettings;
    }

    const parsed = JSON.parse(saved);

    return {
      trackedWords: Array.isArray(parsed.trackedWords)
        ? parsed.trackedWords.filter(word => typeof word === "string")
        : [],

      excludedWords: Array.isArray(parsed.excludedWords)
        ? parsed.excludedWords.filter(word => typeof word === "string")
        : []
    };
  } catch (error) {
    console.error("単語設定の読み込みに失敗しました", error);
    return defaultSettings;
  }
}

function saveWordSettings() {
  try {
    localStorage.setItem(
      WORD_STORAGE_KEY,
      JSON.stringify(wordSettings)
    );

    return true;
  } catch (error) {
    console.error("単語設定の保存に失敗しました", error);
    alert("単語設定を保存できませんでした。");
    return false;
  }
}


/* =========================
   気分選択
========================= */

function selectMood(mood) {
  if (!Object.hasOwn(moodInfo, mood)) {
    return;
  }

  selectedMood = mood;

  moodButtons.forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.mood === mood
    );
  });

  selectedMoodLabel.textContent = moodInfo[mood].label;
}

moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectMood(button.dataset.mood);
  });
});


/* =========================
   日記編集欄
========================= */

function loadEntryIntoEditor(date) {
  const entry = entries.find(item => item.date === date);

  diaryDateInput.value = date;

  if (entry) {
    diaryTextInput.value = entry.text;
    selectMood(entry.mood);

    saveMessage.textContent =
      `${formatDate(date)}の日記を編集中`;
  } else {
    diaryTextInput.value = "";
    selectedMood = null;

    moodButtons.forEach(button => {
      button.classList.remove("selected");
    });

    selectedMoodLabel.textContent = "気分を選んでね";

    saveMessage.textContent =
      `${formatDate(date)}の日記を書く`;
  }
}

function clearEditor() {
  diaryTextInput.value = "";
  selectedMood = null;

  moodButtons.forEach(button => {
    button.classList.remove("selected");
  });

  selectedMoodLabel.textContent = "気分を選んでね";
  saveMessage.textContent = "入力をクリアしました";
}


/* =========================
   日記保存
========================= */

function saveDiary() {
  const date = diaryDateInput.value;
  const text = diaryTextInput.value.trim();

  if (!date) {
    alert("日付を選んでください。");
    return;
  }

  if (!selectedMood) {
    alert("今日の気分を選んでください。");
    return;
  }

  if (!text) {
    alert("日記を書いてください。");
    return;
  }

  const existingIndex = entries.findIndex(
    entry => entry.date === date
  );

  const newEntry = {
    date,
    mood: selectedMood,
    text
  };

  if (existingIndex >= 0) {
    entries[existingIndex] = newEntry;
  } else {
    entries.push(newEntry);
  }

  if (!saveEntries()) {
    return;
  }

  saveMessage.textContent = "日記を保存しました";

  renderAll();
}

saveButton.addEventListener("click", saveDiary);

clearEditorButton.addEventListener("click", clearEditor);

diaryDateInput.addEventListener("change", () => {
  if (diaryDateInput.value) {
    loadEntryIntoEditor(diaryDateInput.value);
  }
});


/* =========================
   気分別集計
========================= */

function countMoods(entryList) {
  const result = {
    total: entryList.length,
    good: 0,
    normal: 0,
    bad: 0
  };

  entryList.forEach(entry => {
    if (Object.hasOwn(result, entry.mood)) {
      result[entry.mood]++;
    }
  });

  return result;
}

function renderStats() {
  const allStats = countMoods(entries);

  document.getElementById("total-days").textContent =
    allStats.total;

  document.getElementById("good-days").textContent =
    allStats.good;

  document.getElementById("normal-days").textContent =
    allStats.normal;

  document.getElementById("bad-days").textContent =
    allStats.bad;

  const currentMonth = getCurrentMonthString();

  const monthEntries = entries.filter(entry =>
    entry.date.startsWith(currentMonth)
  );

  const monthStats = countMoods(monthEntries);

  document.getElementById("month-total-days").textContent =
    monthStats.total;

  document.getElementById("month-good-days").textContent =
    monthStats.good;

  document.getElementById("month-normal-days").textContent =
    monthStats.normal;

  document.getElementById("month-bad-days").textContent =
    monthStats.bad;
}


/* =========================
   単語抽出
========================= */

const stopWords = new Set([
  "これ", "それ", "あれ", "ここ", "そこ", "あそこ",
  "こと", "もの", "ため", "よう", "ところ",
  "私", "わたし", "僕", "ぼく", "自分",
  "今日", "昨日", "明日", "今", "今回",
  "です", "ます", "でした", "ません",
  "する", "した", "して", "いる", "ある",
  "なる", "なった", "なって",
  "思う", "思った", "感じ", "感じた",
  "そして", "でも", "だから", "けど",
  "とか", "など", "まで", "から",
  "より", "だけ", "また", "もう",
  "とても", "少し", "ちょっと",
  "ない", "なく", "ある", "いる",
  "さん", "ちゃん", "くん",
  "笑", "www", "笑笑"
]);

function normalizeWord(word) {
  return String(word)
    .trim()
    .toLowerCase()
    .replace(/[。、！？!?「」『』（）()［］\[\]{}〈〉《》…・,.:;'"`~]/g, "");
}

function extractWords(text) {
  const normalizedText = String(text || "")
    .replace(/\n/g, " ")
    .trim();

  if (!normalizedText) {
    return [];
  }

  let words = [];

  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter("ja", {
      granularity: "word"
    });

    for (const segment of segmenter.segment(normalizedText)) {
      if (segment.isWordLike) {
        words.push(segment.segment);
      }
    }
  } else {
    words = normalizedText.match(
      /[一-龯々〆ヵヶ]+|[ぁ-ん]+|[ァ-ヶー]+|[a-zA-Z0-9]+/g
    ) || [];
  }

  return words
    .map(normalizeWord)
    .filter(word => {
      if (!word) return false;
      if (word.length < 2) return false;
      if (stopWords.has(word)) return false;
      if (wordSettings.excludedWords.includes(word)) return false;

      return true;
    });
}


/* =========================
   ランキングの月選択
========================= */

function renderRankingMonthOptions() {
  const currentValue = rankingMonthSelect.value;

  const months = [
    ...new Set(
      entries.map(entry => entry.date.slice(0, 7))
    )
  ].sort().reverse();

  rankingMonthSelect.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "全期間";

  rankingMonthSelect.appendChild(allOption);

  months.forEach(month => {
    const option = document.createElement("option");

    option.value = month;
    option.textContent =
      month.replace("-", "年") + "月";

    rankingMonthSelect.appendChild(option);
  });

  if (
    currentValue === "all" ||
    months.includes(currentValue)
  ) {
    rankingMonthSelect.value = currentValue;
  } else {
    rankingMonthSelect.value = "all";
  }
}


/* =========================
   単語ランキングTop 10
========================= */

function renderRanking() {
  rankingList.innerHTML = "";

  const selectedMonth = rankingMonthSelect.value;
  const selectedMood = rankingMoodSelect.value;

  const filteredEntries = entries.filter(entry => {
    const monthMatches =
      selectedMonth === "all" ||
      entry.date.startsWith(selectedMonth);

    const moodMatches =
      selectedMood === "all" ||
      entry.mood === selectedMood;

    return monthMatches && moodMatches;
  });

  const wordCounts = {};

  // 日記から単語を集計
  filteredEntries.forEach(entry => {
    const words = extractWords(entry.text);

    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });
  });

  // 登録単語もランキングに含める
  wordSettings.trackedWords.forEach(word => {
    const normalizedWord = normalizeWord(word);

    if (
      !normalizedWord ||
      wordSettings.excludedWords.includes(normalizedWord)
    ) {
      return;
    }

    let count = 0;

    filteredEntries.forEach(entry => {
      const text = entry.text.toLowerCase();
      const target = normalizedWord.toLowerCase();

      let position = 0;

      while (
        target &&
        (position = text.indexOf(target, position)) !== -1
      ) {
        count++;
        position += target.length;
      }
    });

    wordCounts[normalizedWord] = count;
  });

  // 除外単語を取り除く
  wordSettings.excludedWords.forEach(word => {
    delete wordCounts[normalizeWord(word)];
  });

  const ranking = Object.entries(wordCounts)
    .filter(([word]) => word.length > 0)
    .sort((a, b) => {
      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }

      return a[0].localeCompare(b[0], "ja");
    })
    .slice(0, 10);

  if (ranking.length === 0) {
    const empty = document.createElement("li");

    empty.className = "empty-message";
    empty.textContent =
      "まだランキングに表示できる単語がありません";

    rankingList.appendChild(empty);
    return;
  }

  ranking.forEach(([word, count], index) => {
    const item = document.createElement("li");

    const number = document.createElement("span");
    number.className = "ranking-number";
    number.textContent = index + 1;

    const wordElement = document.createElement("span");
    wordElement.className = "ranking-word";
    wordElement.textContent = word;

    const countElement = document.createElement("span");
    countElement.className = "ranking-count";
    countElement.textContent = `${count}回`;

    item.appendChild(number);
    item.appendChild(wordElement);
    item.appendChild(countElement);

    item.addEventListener("click", () => {
      searchDiariesByWord(word);
    });

    rankingList.appendChild(item);
  });
}

rankingMonthSelect.addEventListener("change", renderRanking);
rankingMoodSelect.addEventListener("change", renderRanking);


/* =========================
   日記検索
========================= */

function renderSearchResults(results, searchWord) {
  searchResults.innerHTML = "";

  if (results.length === 0) {
    const empty = document.createElement("p");

    empty.className = "empty-message";
    empty.textContent =
      `「${searchWord}」を含む日記は見つかりませんでした`;

    searchResults.appendChild(empty);
    return;
  }

  results.forEach(entry => {
    const card = document.createElement("article");
    card.className = "search-result";

    const title = document.createElement("h3");
    title.textContent = formatDate(entry.date);

    const mood = document.createElement("p");
    mood.className = "result-mood";
    mood.textContent = moodInfo[entry.mood].label;

    const text = document.createElement("p");
    text.textContent = entry.text;

    card.appendChild(title);
    card.appendChild(mood);
    card.appendChild(text);

    searchResults.appendChild(card);
  });
}

function searchDiariesByWord(word) {
  const searchWord = String(word || "").trim();

  if (!searchWord) {
    return;
  }

  searchInput.value = searchWord;

  const results = entries
    .filter(entry =>
      entry.text.toLowerCase().includes(searchWord.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  renderSearchResults(results, searchWord);

  searchResults.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function runSearch() {
  const word = searchInput.value.trim();

  if (!word) {
    searchResults.innerHTML = "";
    return;
  }

  searchDiariesByWord(word);
}

searchButton.addEventListener("click", runSearch);

searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    runSearch();
  }
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchResults.innerHTML = "";
});


/* =========================
   単語設定
========================= */

function addWordToList(type, value) {
  const word = normalizeWord(value);

  if (!word) {
    alert("単語を入力してください。");
    return;
  }

  const list =
    type === "tracked"
      ? wordSettings.trackedWords
      : wordSettings.excludedWords;

  if (list.includes(word)) {
    alert("その単語はすでに登録されています。");
    return;
  }

  list.push(word);

  if (!saveWordSettings()) {
    list.pop();
    return;
  }

  renderAll();
}

function removeWordFromList(type, word) {
  const list =
    type === "tracked"
      ? wordSettings.trackedWords
      : wordSettings.excludedWords;

  const index = list.indexOf(word);

  if (index === -1) {
    return;
  }

  list.splice(index, 1);

  saveWordSettings();
  renderAll();
}

function renderWordSettings() {
  trackedWordList.innerHTML = "";
  excludedWordList.innerHTML = "";

  renderSettingWordList(
    wordSettings.trackedWords,
    trackedWordList,
    "tracked"
  );

  renderSettingWordList(
    wordSettings.excludedWords,
    excludedWordList,
    "excluded"
  );
}

function renderSettingWordList(words, container, type) {
  if (words.length === 0) {
    const empty = document.createElement("li");

    empty.textContent = "まだ登録されていません";
    container.appendChild(empty);

    return;
  }

  words.forEach(word => {
    const item = document.createElement("li");

    const wordText = document.createElement("span");
    wordText.textContent = word;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "×";

    removeButton.setAttribute(
      "aria-label",
      `${word}を削除`
    );

    removeButton.addEventListener("click", () => {
      removeWordFromList(type, word);
    });

    item.appendChild(wordText);
    item.appendChild(removeButton);

    container.appendChild(item);
  });
}

addTrackedWordButton.addEventListener("click", () => {
  addWordToList("tracked", trackedWordInput.value);
  trackedWordInput.value = "";
});

trackedWordInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    addTrackedWordButton.click();
  }
});

addExcludedWordButton.addEventListener("click", () => {
  addWordToList("excluded", excludedWordInput.value);
  excludedWordInput.value = "";
});

excludedWordInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    addExcludedWordButton.click();
  }
});


/* =========================
   日記一覧
========================= */

function renderDiaryHistory() {
  diaryHistory.innerHTML = "";

  const sortedEntries = [...entries].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  if (sortedEntries.length === 0) {
    const empty = document.createElement("p");

    empty.className = "empty-message";
    empty.textContent = "まだ日記がありません";

    diaryHistory.appendChild(empty);
    return;
  }

  sortedEntries.forEach(entry => {
    const item = document.createElement("article");
    item.className = "history-item";

    const content = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = formatDate(entry.date);

    const mood = document.createElement("p");
    mood.className = "history-mood";
    mood.textContent = moodInfo[entry.mood].label;

    const text = document.createElement("p");
    text.textContent = entry.text;

    content.appendChild(title);
    content.appendChild(mood);
    content.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "編集";

    editButton.addEventListener("click", () => {
      loadEntryIntoEditor(entry.date);

      document.querySelector(".diary-card").scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", () => {
      deleteDiary(entry.date);
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    item.appendChild(content);
    item.appendChild(actions);

    diaryHistory.appendChild(item);
  });
}

function deleteDiary(date) {
  const entry = entries.find(item => item.date === date);

  if (!entry) {
    return;
  }

  const confirmed = confirm(
    `${formatDate(date)}の日記を削除しますか？`
  );

  if (!confirmed) {
    return;
  }

  entries = entries.filter(item => item.date !== date);

  if (!saveEntries()) {
    return;
  }

  if (diaryDateInput.value === date) {
    clearEditor();
  }

  renderAll();
}


/* =========================
   バックアップ保存
========================= */

function exportBackup() {
  const backupData = {
    app: "penguin-diary",
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
    wordSettings
  };

  const json = JSON.stringify(backupData, null, 2);

  const blob = new Blob(
    [json],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download =
    `penguin-diary-backup-${getLocalDateString()}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  backupMessage.textContent = "バックアップを作成しました";
}

exportBackupButton.addEventListener("click", exportBackup);


/* =========================
   バックアップ読み込み
========================= */

importBackupInput.addEventListener("change", async event => {
  const file = event.target.files[0];

  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data || !Array.isArray(data.entries)) {
      throw new Error("バックアップの形式が正しくありません");
    }

    const importedEntries = data.entries.filter(entry => {
      return (
        entry &&
        typeof entry.date === "string" &&
        typeof entry.text === "string" &&
        Object.hasOwn(moodInfo, entry.mood)
      );
    });

    const confirmed = confirm(
      "バックアップの日記を読み込みます。\n" +
      "同じ日付の日記はバックアップの内容で上書きされます。\n" +
      "続けますか？"
    );

    if (!confirmed) {
      importBackupInput.value = "";
      return;
    }

    const mergedEntries = new Map();

    entries.forEach(entry => {
      mergedEntries.set(entry.date, entry);
    });

    importedEntries.forEach(entry => {
      mergedEntries.set(entry.date, entry);
    });

    entries = [...mergedEntries.values()];

    if (data.wordSettings) {
      wordSettings = {
        trackedWords: Array.isArray(data.wordSettings.trackedWords)
          ? data.wordSettings.trackedWords
              .map(normalizeWord)
              .filter(Boolean)
          : [],

        excludedWords: Array.isArray(data.wordSettings.excludedWords)
          ? data.wordSettings.excludedWords
              .map(normalizeWord)
              .filter(Boolean)
          : []
      };
    }

    const entriesSaved = saveEntries();
    const wordsSaved = saveWordSettings();

    if (entriesSaved && wordsSaved) {
      backupMessage.textContent =
        "バックアップを読み込みました";

      renderAll();
    }
  } catch (error) {
    console.error(error);

    backupMessage.textContent =
      "バックアップを読み込めませんでした。ファイルを確認してください。";
  }

  importBackupInput.value = "";
});


/* =========================
   全体の再描画
========================= */

function renderAll() {
  renderStats();
  renderRankingMonthOptions();
  renderRanking();
  renderWordSettings();
  renderDiaryHistory();
}


/* =========================
   初期化
========================= */

function initializeApp() {
  const today = getLocalDateString();

  diaryDateInput.value = today;
  diaryDateInput.max = today;

  rankingMonthSelect.value = "all";

  renderAll();
  loadEntryIntoEditor(today);
}

initializeApp();
```
