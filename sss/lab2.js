// ===== 2.1. Текст и разметка =====

// 2.1.1 — заголовок h1 через textContent
document.querySelector("h1").textContent = "Библиотека колледжа";

// 2.1.2 — текущий год в подвал
document.querySelector("#year").textContent = new Date().getFullYear();

// 2.1.3 — приветствие через textContent + ссылка «Выйти» через insertAdjacentHTML
const auth = document.querySelector("#auth");
auth.textContent = "Здравствуйте, Анна!";
auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');

// 2.1.4 — имя <b>Анна</b>: два варианта
// Вариант 1: textContent — теги показываются буквально (безопасно, но разметка не работает)
auth.textContent = "Здравствуйте, <b>Анна</b>!";
// Вариант 2: innerHTML — тег <b> разбирается, «Анна» становится жирной (опасно для чужого текста)
auth.innerHTML = "Здравствуйте, <b>Анна</b>!";


// ===== 2.2. Атрибуты и data-* =====

// 2.2.1 — значения data-sort у заголовков, где он есть
document.querySelectorAll("th[data-sort]").forEach(th => {
  console.log(th.dataset.sort);
});

// 2.2.2 — title кнопкам .take
document.querySelectorAll(".take").forEach(btn => {
  btn.title = btn.disabled ? "Книга выдана" : "Взять книгу";
});

// 2.2.3 — «вернуть» книгу id=6
const row6 = document.querySelector('tr[data-id="6"]');
row6.dataset.available = "true";
const btn6 = row6.querySelector(".take");
btn6.disabled = false;
btn6.textContent = "Взять";


// ===== 2.3. Классы и стили =====

// 2.3.1 — подсветка строк с рейтингом >= 4.5
document.querySelectorAll("tr.book").forEach(tr => {
  const rating = Number(tr.querySelector(".rating").textContent);
  if (rating >= 4.5) tr.classList.add("highlight");
});

// 2.3.2 — показать/скрыть форму входа через classList
const login = document.querySelector("#login");
login.classList.remove("hidden"); // показать
login.classList.add("hidden");    // скрыть

// 2.3.3 — есть ли highlight у первой строки и её className
const firstRow = document.querySelector("tr.book");
console.log(firstRow.classList.contains("highlight"));
console.log(firstRow.className);

// 2.3.4 — прозрачность недоступным книгам, потом убрать
document.querySelectorAll('tr.book[data-available="false"]').forEach(tr => {
  tr.style.opacity = "0.5";
});
// убрать:
document.querySelectorAll('tr.book[data-available="false"]').forEach(tr => {
  tr.style.removeProperty("opacity");
});


// ===== 2.4. Создаём и перемещаем элементы =====

const list = document.querySelector("#my-list");

// 2.4.1 — в конец «Гиперион»
const li1 = document.createElement("li");
li1.textContent = "Гиперион";
list.append(li1);

// 2.4.2 — в начало «Война и мир»
const li2 = document.createElement("li");
li2.textContent = "Война и мир";
list.prepend(li2);

// 2.4.3 — после первого «Собачье сердце»
const li3 = document.createElement("li");
li3.textContent = "Собачье сердце";
list.firstElementChild.after(li3);

// 2.4.4 — удалить последний li
list.lastElementChild.remove();

// 2.4.5 — заменить второй li на «Солярис»
const li5 = document.createElement("li");
li5.textContent = "Солярис";
list.children[1].replaceWith(li5);

// 2.4.6 — копия первой строки каталога
const firstBook = document.querySelector("tr.book");
const clone = firstBook.cloneNode(true);
clone.dataset.id = "7";
clone.querySelector(".title").textContent = "Копия";
document.querySelector("#books tbody").append(clone);


// ===== 2.5. Каталог из массива =====

function createRow(book) {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = book.available;
  tr.innerHTML = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button"${book.available ? "" : " disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `;
  return tr;
}

function renderCatalog(booksList) { // переименовали параметр, чтобы избежать конфликта
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...booksList.map(createRow));
}

// Проверки
renderCatalog(books);
renderCatalog(books.filter(b => b.available));
renderCatalog(books.filter(b => b.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year)); // копия!
renderCatalog([]);
// Заменили длинное тире "—" на дефис "-", чтобы не ломалось при копировании
renderCatalog([{ id: 99, title: "<i>Тест</i>", author: "-", year: 2026, genre: "Роман", available: true, rating: 5 }]);


// ===== 2.6. «Мои книги» из loans =====

function renderMyBooks(userId) {
  const ul = document.querySelector("#my-list");
  const active = loans.filter(l => l.userId === userId && !l.returnedAt);
  if (!active.length) {
    ul.replaceChildren();
    ul.insertAdjacentHTML("beforeend", "<li>Нет активных книг</li>");
    return;
  }
  ul.replaceChildren(...active.map(l => {
    const book = books.find(b => b.id === l.bookId);
    const li = document.createElement("li");
    li.textContent = `${book.title} — взята ${l.takenAt}`;
    return li;
  }));
}

// Проверки
renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);