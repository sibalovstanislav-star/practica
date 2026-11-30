// 1.6. «Разведчик» (scout.js)

// 1 — Массив всех строк tr.book
function getBookRows() {
  return [...document.querySelectorAll("tr.book")];
}

// 2 — Строка по data-id или null
function getRowByBookId(id) {
  return document.querySelector(`tr.book[data-id="${id}"]`);
}

// 3 — Названия доступных книг
function getAvailableTitles() {
  return [...document.querySelectorAll('tr.book[data-available="true"] .title')].map(el => el.textContent);
}

// 4 — Названия книг, чей автор содержит text (без учёта регистра)
function findByAuthor(text) {
  return [...document.querySelectorAll("tr.book")].filter(tr => {
    const author = tr.querySelector(".author").textContent.toLowerCase();
    return author.includes(text.toLowerCase());
  }).map(tr => tr.querySelector(".title").textContent);
}

// 5 — Строка, в которой лежит кнопка (через closest)
function getRowFromButton(btn) {
  return btn.closest("tr.book");
}

// 6 — Массив объектов как в задаче 6 разбора (чтение данных из DOM)
function readBooks() {
  return getBookRows().map(tr => ({
    id: Number(tr.dataset.id),
    title: tr.querySelector(".title").textContent,
    author: tr.querySelector(".author").textContent,
    year: Number(tr.querySelector(".year").textContent),
    genre: tr.querySelector(".genre").textContent,
    rating: Number(tr.querySelector(".rating").textContent),
    available: tr.dataset.available === "true"
  }));
}