class Library {
    constructor({ books, users, loans }) {
        this.books = books;
        this.users = users;
        this.loans = loans;
        this.currentUser = null;
    }

    find({ query = "", genre = "", sortKey = null, sortDir = 1 } = {}) {
        const q = query.trim().toLowerCase();
        let result = this.books.filter(book => {
            const matchesQuery = !q || book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
            const matchesGenre = !genre || book.genre === genre;
            return matchesQuery && matchesGenre;
        });

        if (sortKey) {
            result = [...result];
            result.sort((a, b) => {
                const va = a[sortKey],
                    vb = b[sortKey];
                let cmp = (typeof va === "string" && typeof vb === "string") ?
                    va.localeCompare(vb, "ru") :
                    va - vb;
                return cmp * sortDir;
            });
        }
        return result;
    }

    login(login, password) {
        const user = this.users.find(u => u.login === login && u.password === password);
        if (!user) throw new Error("Неверный логин или пароль");
        this.currentUser = user;
    }

    logout() {
        this.currentUser = null;
    }

    takeBook(bookId) {
        if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
        const book = this.books.find(b => b.id === bookId);
        if (!book) throw new Error("Книга не найдена");
        if (!book.available) throw new Error("Книга уже выдана");

        const maxId = this.loans.length ? Math.max(...this.loans.map(l => l.id)) : 0;
        const today = new Date().toISOString().slice(0, 10);
        const loan = { id: maxId + 1, userId: this.currentUser.id, bookId: book.id, takenAt: today, returnedAt: null, rating: null };

        this.loans.push(loan);
        book.available = false;
        return loan;
    }

    addBook(data) {
        if (!data.title || data.title.trim().length < 2) throw new Error("Название должно быть от 2 символов");
        if (!data.author || data.author.trim() === "") throw new Error("Автор не может быть пустым");

        const year = Number(data.year);
        if (!Number.isInteger(year) || year < 1450 || year > 2026) throw new Error("Год должен быть целым числом от 1450 до 2026");

        const genres = ["Роман", "Фантастика", "Повесть"];
        if (!genres.includes(data.genre)) throw new Error("Неверный жанр");

        const maxId = this.books.length ? Math.max(...this.books.map(b => b.id)) : 0;
        const newBook = {
            id: maxId + 1,
            title: data.title.trim(),
            author: data.author.trim(),
            year: year,
            genre: data.genre,
            available: data.available === "on",
            rating: 0
        };

        this.books.push(newBook);
        return newBook;
    }

    getHistory() {
        if (!this.currentUser) return [];
        return this.loans.filter(l => l.userId === this.currentUser.id);
    }

    returnBook(loanId) {
        const loan = this.loans.find(l => l.id === loanId);
        if (!loan || loan.userId !== this.currentUser.id) throw new Error("Выдача не найдена");
        if (loan.returnedAt) throw new Error("Книга уже возвращена");

        const today = new Date().toISOString().slice(0, 10);
        loan.returnedAt = today;

        const book = this.books.find(b => b.id === loan.bookId);
        if (book) book.available = true;
    }

    rateLoan(loanId, rating) {
        const loan = this.loans.find(l => l.id === loanId);
        if (!loan || loan.userId !== this.currentUser.id) throw new Error("Выдача не найдена");
        if (!loan.returnedAt) throw new Error("Сначала верните книгу");

        const numRating = Number(rating);
        if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
            throw new Error("Оценка должна быть целым числом от 1 до 5");
        }

        loan.rating = numRating;

        // Пересчет рейтинга книги
        const book = this.books.find(b => b.id === loan.bookId);
        if (book) {
            const bookLoans = this.loans.filter(l => l.bookId === book.id && l.rating !== null);
            if (bookLoans.length > 0) {
                const sum = bookLoans.reduce((acc, l) => acc + l.rating, 0);
                book.rating = Number((sum / bookLoans.length).toFixed(1));
            }
        }
    }
}