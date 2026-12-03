const library = new Library({ books, users, loans });

const state = {
    query: "",
    genre: "",
    sortKey: null,
    sortDir: 1
};

//Вспомогательные функции
function showMessage(text, isError = false) {
    const msgBox = document.getElementById("global-message");
    msgBox.textContent = text;
    msgBox.className = isError ? "message error" : "message";
    msgBox.classList.remove("hidden");
    setTimeout(() => msgBox.classList.add("hidden"), 3000);
}

function act(fn) {
    try {
        fn();
        renderAuth();
        refresh();
    } catch (e) {
        showMessage(e.message, true);
    }
}

//Отрисовка
function renderAuth() {
    const authBox = document.getElementById("auth");
    const loginSection = document.getElementById("login");
    const loginBtn = document.getElementById("login-btn");

    if (library.currentUser) {
        authBox.innerHTML = `${library.currentUser.name}. <button id="logout-btn" type="button">Выйти</button>`;
        loginSection.classList.add("hidden");

        document.getElementById("logout-btn").addEventListener("click", () => {
            act(() => {
                library.logout();
                document.getElementById("login-error").textContent = "";
            });
        });
    } else {
        authBox.innerHTML = `Гость. <button id="login-btn" type="button">Войти</button>`;

        document.getElementById("login-btn").addEventListener("click", () => {
            const isHidden = loginSection.classList.toggle("hidden");
            document.getElementById("login-btn").textContent = isHidden ? "Войти" : "Закрыть";
        });
    }
}

function createRow(book) {
    const tr = document.createElement("tr");
    tr.className = "book";
    tr.dataset.id = book.id;

    const cells = [
        { className: "title", text: book.title },
        { className: "author", text: book.author },
        { className: "year", text: book.year },
        { className: "genre", text: book.genre },
        { className: "rating", text: book.rating }
    ];

    cells.forEach(({ className, text }) => {
        const td = document.createElement("td");
        td.className = className;
        td.textContent = text;
        tr.append(td);
    });

    const actionTd = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "take";

    if (book.available) {
        btn.textContent = "Взять";
    } else {
        btn.textContent = "Выдана";
        btn.disabled = true;
    }

    actionTd.append(btn);
    tr.append(actionTd);
    return tr;
}

function renderCatalog(books) {
    const tbody = document.querySelector("#books tbody");
    tbody.innerHTML = "";
    const fragment = document.createDocumentFragment();
    books.forEach(book => fragment.append(createRow(book)));
    tbody.append(fragment);
}

function renderMyBooks() {
    const list = document.getElementById("my-list");
    list.innerHTML = "";
    if (!library.currentUser) return;

    const activeLoans = library.loans.filter(l => l.userId === library.currentUser.id && l.returnedAt === null);
    const template = document.getElementById("my-book-template");
    const fragment = document.createDocumentFragment();

    activeLoans.forEach(loan => {
        const book = library.books.find(b => b.id === loan.bookId);
        if (!book) return;

        const clone = template.content.cloneNode(true);
        clone.querySelector("li").dataset.bookId = book.id;
        clone.querySelector(".title").textContent = book.title;
        clone.querySelector(".due").textContent = `взята ${loan.takenAt}`;
        fragment.append(clone);
    });
    list.append(fragment);
}

function renderHistory() {
    const list = document.getElementById("history-list");
    list.innerHTML = "";
    if (!library.currentUser) return;

    const history = library.getHistory();
    const template = document.getElementById("history-template");
    const fragment = document.createDocumentFragment();

    history.forEach(loan => {
        const book = library.books.find(b => b.id === loan.bookId);
        if (!book) return;

        const clone = template.content.cloneNode(true);
        clone.querySelector(".history-item").dataset.loanId = loan.id;
        clone.querySelector(".title").textContent = book.title;
        clone.querySelector(".taken").textContent = loan.takenAt;
        clone.querySelector(".returned").textContent = loan.returnedAt || "—";

        const ratingSpan = clone.querySelector(".rating");
        ratingSpan.textContent = loan.rating ? "★".repeat(loan.rating) : "—";

        const btn = clone.querySelector(".return-btn");
        if (loan.returnedAt) {
            btn.remove();
        }

        const select = clone.querySelector(".rating-select");
        if (loan.rating || !loan.returnedAt) {
            select.remove();
        } else {
            select.value = loan.rating || "";
        }

        fragment.append(clone);
    });
    list.append(fragment);
}

function refresh() {
    renderCatalog(library.find(state));
    renderMyBooks();
    renderHistory();
}

// Делегирование событий и обработчики

// 4.2. Делегирование для сортировки
document.querySelector("thead").addEventListener("click", (e) => {
    const th = e.target.closest("th[data-sort]");
    if (!th) return;

    const key = th.dataset.sort;
    if (state.sortKey === key) {
        state.sortDir *= -1;
    } else {
        state.sortKey = key;
        state.sortDir = 1;
    }
    refresh();
});

// Делегирование для кнопок "Взять"
document.querySelector("#books tbody").addEventListener("click", (e) => {
    const btn = e.target.closest(".take");
    if (!btn || btn.disabled) return;

    const tr = btn.closest("tr");
    const bookId = Number(tr.dataset.id);

    act(() => {
        library.takeBook(bookId);
        showMessage("Книга успешно взята");
    });
});

// Делегирование для истории (Вернуть и Оценка)
document.getElementById("history-list").addEventListener("click", (e) => {
    if (e.target.classList.contains("return-btn")) {
        const loanId = Number(e.target.closest(".history-item").dataset.loanId);
        act(() => {
            library.returnBook(loanId);
            showMessage("Книга возвращена");
        });
    }
});

document.getElementById("history-list").addEventListener("change", (e) => {
    if (e.target.classList.contains("rating-select")) {
        const loanId = Number(e.target.closest(".history-item").dataset.loanId);
        const rating = e.target.value;
        if (!rating) return;

        act(() => {
            library.rateLoan(loanId, rating);
            showMessage("Оценка сохранена");
        });
    }
});

// Поиск и фильтры
document.getElementById("search-form").addEventListener("submit", e => e.preventDefault());
document.querySelector('#search-form input[name="q"]').addEventListener("input", e => {
    state.query = e.target.value;
    refresh();
});
document.querySelector('#search-form select[name="genre"]').addEventListener("change", e => {
    state.genre = e.target.value;
    refresh();
});

// 4.3. Форма входа
document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorBox = document.getElementById("login-error");
    errorBox.textContent = "";

    const formData = new FormData(e.target);
    const login = formData.get("login");
    const password = formData.get("password");

    try {
        library.login(login, password);
        e.target.reset();
        document.getElementById("login").classList.add("hidden");
        renderAuth();
        refresh();
        showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
    } catch (err) {
        errorBox.textContent = err.message;
    }
});

// Esc закрывает форму входа
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        const loginSection = document.getElementById("login");
        if (!loginSection.classList.contains("hidden")) {
            loginSection.classList.add("hidden");
            const loginBtn = document.getElementById("login-btn");
            if (loginBtn) loginBtn.textContent = "Войти";
        }
    }
});

// 4.4. Добавление книги
document.getElementById("add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorBox = document.getElementById("add-error");
    errorBox.textContent = "";

    const formData = Object.fromEntries(new FormData(e.target));

    try {
        library.addBook(formData);
        e.target.reset();
        refresh();
        showMessage("Книга успешно добавлена");
    } catch (err) {
        errorBox.textContent = err.message;
    }
});


renderAuth();
refresh();