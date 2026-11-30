//1.1. Паспорт страницы (BOM)

// 1.1.1
console.log("Адрес страницы:", location.href);
console.log("Имя файла:", location.pathname.split("/").pop());
console.log("Язык браузера:", navigator.language);
console.log("Ширина окна:", window.innerWidth);
console.log("Высота окна:", window.innerHeight);
console.log("Онлайн:", navigator.onLine);

// 1.1.2
const name = prompt("Как вас зовут?");
if (name === null) {
  console.log("Аноним");
} else {
  console.log("Привет, " + name);
}

// 1.1.3
setTimeout(() => {
  location.hash = "#my";
  setTimeout(() => {
    location.hash = "#catalog";
  }, 3000);
}, 3000);


//1.2. Карта страницы (дерево)

//1.2.1
const nav = document.querySelector("nav");
console.log("nav.childNodes:", nav.childNodes.length);
console.log("nav.children:", nav.children.length);

//1.2.2
// Разница: childNodes включает ВСЕ узлы (включая текстовые и переносы строк), 
// а children — только дочерние элементы (теги).
const myList = document.querySelector("#my-list");
const mySection = document.querySelector("#my");
const main = document.querySelector("main");

console.log("#my-list -> childNodes:", myList.childNodes.length, "| children:", myList.children.length);
console.log("#my -> childNodes:", mySection.childNodes.length, "| children:", mySection.children.length);
console.log("main -> childNodes:", main.childNodes.length, "| children:", main.children.length);

//1.2.3
console.log("Первый узел #my-list (nodeType):", myList.firstChild.nodeType);
console.log("Последний узел #my-list (nodeType):", myList.lastChild.nodeType);


//1.3. Навигация по таблице
// (Запрещены querySelector и getElementsBy..., используем только один раз getElementById)

const table = document.getElementById("books");

//1.3.2
// table.tBodies[0] — это tbody, .rows[2] — третья строка (индексы с 0), .cells[1] — вторая ячейка (автор)
console.log("Автор 3-й книги:", table.tBodies[0].rows[2].cells[1].textContent);

//1.3.3
const tbody = table.tBodies[0];
for (let i = 0; i < tbody.rows.length; i++) {
  const row = tbody.rows[i];
  console.log(`${row.cells[0].textContent} — ${row.cells[2].textContent}`);
}

//1.3.4
const lastRow = tbody.lastElementChild;
console.log("Последняя книга:", lastRow.cells[0].textContent);

//1.3.5
let currentRow = tbody.firstElementChild;
while (currentRow) {
  console.log("data-id:", currentRow.dataset.id);
  currentRow = currentRow.nextElementSibling;
}


//1.4. Поиск селекторами: десять запросов

// 1 — Все названия книг (массив строк)
const titles = [...document.querySelectorAll("tr.book .title")].map(el => el.textContent);
console.log("1. Все названия:", titles);

// 2 — Количество доступных книг
const availableCount = document.querySelectorAll('tr.book[data-available="true"]').length;
console.log("2. Доступных книг:", availableCount);

// 3 — Названия выданных книг
const issuedTitles = [...document.querySelectorAll('tr.book[data-available="false"] .title')].map(el => el.textContent);
console.log("3. Выданные книги:", issuedTitles);

// 4 — Все книги жанра «Фантастика»
const fantasyTitles = [...document.querySelectorAll('tr.book[data-genre="Фантастика"] .title')].map(el => el.textContent);
console.log("4. Фантастика:", fantasyTitles);

// 5 — Книги Булгакова (через фильтр массива)
const bulgakovBooks = [...document.querySelectorAll("tr.book")].filter(tr => {
  return tr.querySelector(".author").textContent.includes("Булгаков");
}).map(tr => tr.querySelector(".title").textContent);
console.log("5. Книги Булгакова:", bulgakovBooks);

// 6 — Последняя строка таблицы одним селектором
const lastRowSelector = document.querySelector("#books tbody tr:last-child .title").textContent;
console.log("6. Последняя строка:", lastRowSelector);

// 7 — Чётные строки tbody
const evenRows = [...document.querySelectorAll("#books tbody tr:nth-child(even) .title")].map(el => el.textContent);
console.log("7. Чётные строки:", evenRows);

// 8 — Заголовки th с data-sort
const sortHeaders = [...document.querySelectorAll("th[data-sort]")].map(el => el.textContent);
console.log("8. Заголовки для сортировки:", sortHeaders);

// 9 — Ссылки, ведущие на якорь
const anchorLinks = [...document.querySelectorAll('a[href^="#"]')].map(el => el.textContent);
console.log("9. Ссылки на якорь:", anchorLinks);

// 10 — Обязательные поля формы добавления
const requiredInputs = [...document.querySelectorAll("#add-form [required]")].map(el => el.name);
console.log("10. Обязательные поля:", requiredInputs);


//1.5. Очистка таблицы

// Способ 1: удаление строк по одной (через while)

const tb = document.querySelector("#books tbody");
while (tb.firstElementChild) {
  tb.firstElementChild.remove();
}
console.log("После очистки:", document.getElementsByName("book").length); // 0

// Способ 2: очистка через innerHTML
/*
document.querySelector("#books tbody").innerHTML = "";
console.log("После очистки:", document.getElementsByName("book").length); // 0
*/