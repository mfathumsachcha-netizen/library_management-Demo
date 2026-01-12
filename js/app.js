// -- MODAL SYSTEM --

function initModal() {
    if (document.getElementById('custom-modal')) return;

    const modalHTML = `
    <div class="modal-overlay" id="custom-modal">
        <div class="modal-box">
            <span class="modal-icon" id="modal-icon">🔔</span>
            <div class="modal-title" id="modal-title">Notification</div>
            <div class="modal-msg" id="modal-msg"></div>
            <button class="modal-btn" onclick="closeModal()">OK</button>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function showModal(message, title = 'Notification', icon = '🔔') {
    if (!document.getElementById('custom-modal')) initModal();
    
    // Convert newlines to <br> for HTML display
    const formattedMsg = message.replace(/\n/g, '<br>');
    
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-msg').innerHTML = formattedMsg;
    document.getElementById('modal-icon').innerText = icon;
    
    const overlay = document.getElementById('custom-modal');
    overlay.classList.add('active');
}

function closeModal() {
    const overlay = document.getElementById('custom-modal');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

// Initialize modal when DOM is ready
document.addEventListener('DOMContentLoaded', initModal);


// -- MOCK DATA INTIALIZATION --
const INITIAL_BOOKS = [
    { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "978-3-16-148410-0", year: 1925, genre: "Fiction", language: "English", quantity: 5, available: 3 },
    { id: 2, title: "Clean Code", author: "Robert C. Martin", isbn: "978-0-13-235088-4", year: 2008, genre: "Technology", language: "English", quantity: 3, available: 1 },
    { id: 3, title: "1984", author: "George Orwell", isbn: "978-0-45-152493-5", year: 1949, genre: "Sci-Fi", language: "English", quantity: 10, available: 9 },
    { id: 4, title: "Pride and Prejudice", author: "Jane Austen", isbn: "978-0-14-143951-8", year: 1813, genre: "Romance", language: "English", quantity: 4, available: 4 },
];

const INITIAL_TRANSACTIONS = [
     { id: 1, user: "u@gmail.com", bookTitle: "The Great Gatsby", issueDate: "2024-01-01", dueDate: "2024-01-08", status: "Returned" },
     { id: 2, user: "u@gmail.com", bookTitle: "Clean Code", issueDate: "2024-01-10", dueDate: "2024-01-17", status: "Active" }
];

function getBooks() {
    const data = localStorage.getItem('demo_books');
    return data ? JSON.parse(data) : INITIAL_BOOKS;
}

function saveBooks(books) {
    localStorage.setItem('demo_books', JSON.stringify(books));
}

function getTransactions() {
    const data = localStorage.getItem('demo_transactions');
    return data ? JSON.parse(data) : INITIAL_TRANSACTIONS;
}

function saveTransactions(txs) {
    localStorage.setItem('demo_transactions', JSON.stringify(txs));
}

// Ensure data exists
if (!localStorage.getItem('demo_books')) saveBooks(INITIAL_BOOKS);
if (!localStorage.getItem('demo_transactions')) saveTransactions(INITIAL_TRANSACTIONS);


// -- AUTHENTICATION & NAVIGATION --

let currentRole = '';

function enterLibrary() {
    document.getElementById('intro-screen').classList.add('hidden');
    document.getElementById('role-selection').classList.remove('hidden');
}

function selectRole(role) {
    currentRole = role;
    document.getElementById('role-selection').classList.add('hidden');
    
    if (role === 'librarian') {
        document.getElementById('admin-code-check').classList.remove('hidden');
    } else {
        document.getElementById('login-title').innerText = 'Member Login';
        document.getElementById('login-container').classList.remove('hidden');
    }
}

function verifyAdminCode() {
    const code = document.getElementById('admin-code-input').value;
    if (code === '0110') {
        document.getElementById('admin-code-check').classList.add('hidden');
        document.getElementById('login-title').innerText = 'Librarian Login';
        document.getElementById('login-container').classList.remove('hidden');
    } else {
        showModal('Invalid Admin Code! Hint: 0110', 'Access Denied', '❌');
    }
}

function resetAuth() {
    // Hide all forms
    document.getElementById('login-container').classList.add('hidden');
    document.getElementById('admin-code-check').classList.add('hidden');
    document.getElementById('register-container').classList.add('hidden');
    
    // BACK TO INTRO OR ROLE SELECTION? 
    // Usually a "Back" button goes to role selection if they were at login.
    // If they want to go all the way back to specific "intro", maybe refresh?
    // The user flow is typically Intro -> Role -> Login.
    // So 'resetAuth' returning to Role Selection is correct.
    
    document.getElementById('role-selection').classList.remove('hidden');
    document.getElementById('admin-code-input').value = '';
    currentRole = '';
}

function showRegister() {
    document.getElementById('login-container').classList.add('hidden');
    document.getElementById('register-container').classList.remove('hidden');
}

function cancelRegister() {
    document.getElementById('register-container').classList.add('hidden');
    document.getElementById('login-container').classList.remove('hidden');
}

function login(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;

    if (currentRole === 'librarian') {
        if (email === 'a@gmail.com' && pass === '212121') {
            localStorage.setItem('currentUser', JSON.stringify({ email: email, role: 'librarian', name: 'Admin User' }));
            window.location.href = 'librarian_dashboard.html';
        } else {
            showModal('Invalid Librarian Credentials! (a@gmail.com / 212121)', 'Login Failed', '❌');
        }
    } else {
        // Member
        if (email === 'u@gmail.com' && pass === '212121') {
            localStorage.setItem('currentUser', JSON.stringify({ email: email, role: 'member', name: 'Demo User' }));
            window.location.href = 'member_dashboard.html';
        } else {
            showModal('Invalid Member Credentials! (u@gmail.com / 212121)', 'Login Failed', '❌');
        }
    }
}

function register(event) {
    event.preventDefault();
    showModal('Registration simulated! You can now login with the demo credentials.', 'Registration Success', '✅');
    cancelRegister();
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function showDemoCredentials() {
    const msg = "DEMO CREDENTIALS:\n\n" +
                "MEMBER:\nEmail: u@gmail.com\nPass: 212121\n\n" +
                "LIBRARIAN:\nCode: 0110\nEmail: a@gmail.com\nPass: 212121";
    showModal(msg, 'Demo Access', '🔑');
}


// -- MEMBER DASHBOARD FUNCTIONS --

function loadBooks(isAdmin) {
    const books = getBooks();
    const container = document.getElementById('books-container');
    if (!container) return; // Guard clause

    container.innerHTML = '';

    books.forEach(book => {
        // Determine badge
        let stockBadge = '';
        if (book.available > 0) {
            stockBadge = `<span class="badge badge-stock">${book.available} Available</span>`;
        } else {
            stockBadge = `<span class="badge badge-out">Out of Stock</span>`;
        }

        const card = document.createElement('div');
        card.className = 'book-card';
        // Admin has different buttons (not implemented for simple view, using generic)
        // Member has 'Borrow' button
        
        let actionBtn = '';
        if (!isAdmin) {
             if (book.available > 0) {
                 actionBtn = `<button class="btn btn-sm" style="width:100%" onclick="borrowBook(${book.id})">Borrow</button>`;
             } else {
                 actionBtn = `<button class="btn btn-sm" style="width:100%; opacity:0.5; cursor:not-allowed">Unavailable</button>`;
             }
        } else {
            // Admin view in list
            actionBtn = `<div style="font-size:0.8rem; color:#777">ISBN: ${book.isbn}</div>`;
        }


        card.innerHTML = `
            <div class="card-header-spine"></div>
            <div class="card-body">
                <div class="card-title">${book.title}</div>
                <div class="card-author">by ${book.author}</div>
                <div class="card-meta">
                    <span class="badge badge-category">${book.genre}</span>
                    ${stockBadge}
                </div>
                <div class="card-actions">
                    ${actionBtn}
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function loadHistory(isAdmin) {
    const txs = getTransactions();
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const tbody = document.getElementById('history-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    
    // Filter if member
    const relevantTxs = isAdmin ? txs : txs.filter(t => t.user === user.email);

    relevantTxs.forEach(tx => {
        const row = document.createElement('tr');
        // Admin sees User column
        const userCol = isAdmin ? `<td>${tx.user}</td>` : '';
        // Same structure as HTML
        // Member: Book, Issue, Due, Status, Action
        // Admin: User, Book, Issue, Due, Status, Action
        
        // Construct row
        let html = '';
        if (isAdmin) html += `<td>${tx.user}</td>`;
        
        html += `<td>${tx.bookTitle}</td>
                 <td>${tx.issueDate}</td>
                 <td>${tx.dueDate}</td>
                 <td><span class="badge ${tx.status === 'Active' ? 'badge-stock' : 'badge-category'}">${tx.status}</span></td>`;
        
        if (tx.status === 'Active') {
            html += `<td><button class="btn-outline btn-sm" onclick="returnBook(${tx.id})">Return</button></td>`;
        } else {
            html += `<td>-</td>`;
        }
        
        row.innerHTML = html;
        tbody.appendChild(row);
    });
}

function borrowBook(bookId) {
    const books = getBooks();
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) return;
    
    if (books[bookIndex].available > 0) {
        books[bookIndex].available--;
        saveBooks(books);
        
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const txs = getTransactions();
        txs.push({
            id: Date.now(),
            user: user.email,
            bookTitle: books[bookIndex].title,
            issueDate: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
            status: 'Active'
        });
        saveTransactions(txs);
        
        showModal(`You have borrowed "${books[bookIndex].title}"`, 'Success', '📖');
        loadBooks(false);
        loadHistory(false);
    }
}

function returnBook(txId) {
    const txs = getTransactions();
    const txIndex = txs.findIndex(t => t.id === txId);
    if (txIndex !== -1) {
        txs[txIndex].status = 'Returned';
        
        // Restore stock
        const books = getBooks();
        const book = books.find(b => b.title === txs[txIndex].bookTitle);
        if (book) {
            book.available++;
            saveBooks(books);
        }
        saveTransactions(txs);
        showModal('Book returned successfully!', 'Return Complete', '✅');
        
        // Refresh based on role
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const isAdmin = user && user.role === 'librarian';
        loadBooks(isAdmin);
        loadHistory(isAdmin);
        if (isAdmin) {
             const available = books.reduce((acc, b) => acc + b.available, 0);
             const activeLoans = txs.filter(t => t.status === 'Active').length;
             document.getElementById('stat-active-loans').innerText = activeLoans;
             document.getElementById('stat-available-books').innerText = available;
        }
    }
}


// -- ADMIN DASHBOARD FUNCTIONS --

function adminInit() {
    const books = getBooks();
    const txs = getTransactions();
    
    // Stats
    const totalBooks = books.length; // Actually sum of quantities? Or titles? Let's use titles count for simplicity or sum quantities
    // Real logic usually sums quantities
    const totalQty = books.reduce((acc, b) => acc + b.quantity, 0);
    const available = books.reduce((acc, b) => acc + b.available, 0);
    const activeLoans = txs.filter(t => t.status === 'Active').length;
    
    if (document.getElementById('stat-total-books')) {
        document.getElementById('stat-total-books').innerText = totalQty;
        document.getElementById('stat-active-loans').innerText = activeLoans;
        document.getElementById('stat-available-books').innerText = available;
    }
    
    // Load lists
    loadBooks(true);
    loadHistory(true);
}

function addBook(event) {
    event.preventDefault();
    const books = getBooks();
    
    const newBook = {
        id: Date.now(),
        title: document.getElementById('book-title').value,
        isbn: document.getElementById('book-isbn').value,
        author: document.getElementById('new-author-name')?.value || "Unknown Author", // Hack to simplify
        year: parseInt(document.getElementById('book-year').value),
        genre: document.getElementById('book-genre').value,
        quantity: parseInt(document.getElementById('book-quantity').value),
        available: parseInt(document.getElementById('book-quantity').value) // All available initially
    };
    
    // Simple author logic demo
    if (!newBook.author && document.getElementById('author-id-check').value) {
         newBook.author = "Author #" + document.getElementById('author-id-check').value;
    }

    books.push(newBook);
    saveBooks(books);
    
    showModal('Book added successfully!', 'Success', '📚');
    adminInit();
    event.target.reset();
}

function checkAuthorId() {
    // Mock check
    const id = document.getElementById('author-id-check').value;
    const form = document.getElementById('new-author-form');
    const msg = document.getElementById('author-msg');
    
    if (id === '123') {
        msg.innerText = "Author: J.K. Rowling (Found)";
        msg.style.color = "green";
        form.style.display = 'none';
    } else {
        msg.innerText = "Author not found.";
        msg.style.color = "red";
        form.style.display = 'block';
    }
}

function filterBooks(isAdmin, isStrict) {
    const query = document.getElementById('search-box').value.toLowerCase();
    const books = getBooks();
    const container = document.getElementById('books-container');
    container.innerHTML = '';
    
    const filtered = books.filter(b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query));
    
    filtered.forEach(book => {
        // ... (Similar rendering logic as loadBooks, ideally refactored but copying for speed)
        let stockBadge = book.available > 0 ? `<span class="badge badge-stock">${book.available} Available</span>` : `<span class="badge badge-out">Out of Stock</span>`;
        
        let actionBtn = '';
        if (!isAdmin) {
             actionBtn = book.available > 0 ? `<button class="btn btn-sm" style="width:100%" onclick="borrowBook(${book.id})">Borrow</button>` : `<button class="btn btn-sm" style="width:100%; opacity:0.5; cursor:not-allowed">Unavailable</button>`;
        } else {
            actionBtn = `<div style="font-size:0.8rem; color:#777">ISBN: ${book.isbn}</div>`;
        }
        
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="card-header-spine"></div>
            <div class="card-body">
                <div class="card-title">${book.title}</div>
                <div class="card-author">by ${book.author}</div>
                <div class="card-meta">
                    <span class="badge badge-category">${book.genre}</span>
                    ${stockBadge}
                </div>
                <div class="card-actions">${actionBtn}</div>
            </div>`;
        container.appendChild(card);
    });
}
