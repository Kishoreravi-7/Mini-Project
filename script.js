// DOM Elements
const authScreen = document.getElementById('auth-screen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const tabs = document.querySelectorAll('.tab');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const userWelcome = document.getElementById('user-welcome');
const totalBalance = document.getElementById('total-balance');
const totalIncome = document.getElementById('total-income');
const totalExpenses = document.getElementById('total-expenses');
const monthIncome = document.getElementById('month-income');
const monthExpenses = document.getElementById('month-expenses');
const monthName = document.getElementById('month-name');
const transactionCount = document.getElementById('transaction-count');
const addIncomeBtn = document.getElementById('add-income-btn');
const addExpenseBtn = document.getElementById('add-expense-btn');
const notification = document.getElementById('notification');
const periods = document.querySelectorAll('.period');
const filters = document.querySelectorAll('.filter');
const noTransactions = document.getElementById('no-transactions');
const transactionsList = document.getElementById('transactions-list');
const addTransactionModal = document.getElementById('add-transaction-modal');
const closeModal = document.querySelector('.close-modal');
const cancelTransaction = document.getElementById('cancel-transaction');
const saveTransaction = document.getElementById('save-transaction');
const modalTitle = document.getElementById('modal-title');
const typeBtns = document.querySelectorAll('.type-btn');

// Data
let transactions = [];
let currentUser = '';
let currentTransactionType = 'expense';

// Filter states
let currentPeriod = 'all';
let currentTypeFilter = 'all';
let currentMonthFilter = 'all';
let currentCategoryFilter = 'all';

// Valid user credentials
const validUsers = [
    { email: 'kishore@example.com', password: 'password123', name: 'Kishore' },
    { email: 'admin@expensetracker.com', password: 'admin123', name: 'Admin' },
    { email: 'test@test.com', password: 'test123', name: 'Test User' }
];

// Auth Functions
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        if (tab.dataset.tab === 'login') {
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
        } else {
            loginForm.classList.remove('active');
            signupForm.classList.add('active');
        }
    });
});

loginBtn.addEventListener('click', () => {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showNotification('Please enter both email and password');
        return;
    }
    
    // Check if credentials are valid
    const user = validUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user.name;
        userWelcome.textContent = `Welcome back, ${currentUser}!`;
        
        // Hide auth screen and show dashboard
        authScreen.style.display = 'none';
        dashboard.style.display = 'block';
        
        // Load user's transactions
        loadTransactions();
        
        // Clear login form
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        
        showNotification(`Welcome back, ${currentUser}!`);
    } else {
        showNotification('Invalid email or password. Please try again.');
    }
});

signupBtn.addEventListener('click', () => {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address');
        return;
    }
    
    // Check if email already exists
    if (validUsers.find(u => u.email === email)) {
        showNotification('Email already registered. Please use a different email.');
        return;
    }
    
    // Add new user
    validUsers.push({ email, password, name });
    
    // Show success message
    showNotification('Account created successfully! You can now login.');
    
    // Switch to login tab
    setTimeout(() => {
        tabs.forEach(t => t.classList.remove('active'));
        tabs[0].classList.add('active');
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
        
        // Clear signup form
        document.getElementById('signup-name').value = '';
        document.getElementById('signup-email').value = '';
        document.getElementById('signup-password').value = '';
        document.getElementById('confirm-password').value = '';
    }, 2000);
});

// Email validation function
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Transaction Type Selection
typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        typeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTransactionType = btn.dataset.type;
        updateCategoryOptions();
    });
});

function updateCategoryOptions() {
    const categorySelect = document.getElementById('transaction-category');
    categorySelect.innerHTML = '';
    
    const categories = currentTransactionType === 'income' 
        ? ['Salary', 'Freelance', 'Investment', 'Other']
        : ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Other'];
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}

// Transaction Functions
addIncomeBtn.addEventListener('click', () => {
    openTransactionModal('income');
});

addExpenseBtn.addEventListener('click', () => {
    openTransactionModal('expense');
});

function openTransactionModal(type) {
    typeBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-type="${type}"]`).classList.add('active');
    currentTransactionType = type;
    updateCategoryOptions();
    
    modalTitle.textContent = `Add New ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('transaction-title').value = '';
    document.getElementById('transaction-amount').value = '';
    document.getElementById('transaction-notes').value = '';
    addTransactionModal.classList.add('show');
}

closeModal.addEventListener('click', () => addTransactionModal.classList.remove('show'));
cancelTransaction.addEventListener('click', () => addTransactionModal.classList.remove('show'));

saveTransaction.addEventListener('click', () => {
    const title = document.getElementById('transaction-title').value.trim();
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const category = document.getElementById('transaction-category').value;
    const date = document.getElementById('transaction-date').value;
    
    if (!title || !amount || amount <= 0 || !date) {
        showNotification('Please fill all required fields with valid data');
        return;
    }
    
    transactions.push({
        id: Date.now(),
        type: currentTransactionType,
        title,
        amount,
        category,
        date,
        notes: document.getElementById('transaction-notes').value.trim(),
        createdAt: new Date().toISOString()
    });
    
    saveTransactions();
    updateTransactionsList();
    updateTotals();
    addTransactionModal.classList.remove('show');
    showNotification(`${currentTransactionType.charAt(0).toUpperCase() + currentTransactionType.slice(1)} added successfully!`);
});

// Period Selector
periods.forEach(period => {
    period.addEventListener('click', () => {
        periods.forEach(p => p.classList.remove('active'));
        period.classList.add('active');
        
        // Set the current period filter
        currentPeriod = period.dataset.period;
        
        // Update the transactions list with the new filter
        updateTransactionsList();
        updateTotals();
    });
});

// Filter Functionality
filters.forEach(filter => {
    const dropdown = filter.querySelector('.dropdown-content');
    const filterText = filter.querySelector('span');
    
    filter.addEventListener('click', (e) => {
        e.stopPropagation();
        filters.forEach(f => f.querySelector('.dropdown-content').classList.remove('show'));
        dropdown.classList.toggle('show');
    });
    
    dropdown.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');
            filterText.textContent = item.textContent.replace(/[✓☐]/g, '').trim();
            filter.classList.toggle('active', !item.textContent.includes('All'));
            dropdown.classList.remove('show');
            
            // Update the appropriate filter based on which dropdown was used
            const filterType = filter.dataset.filter;
            const selectedValue = item.textContent.replace(/[✓☐]/g, '').trim().toLowerCase();
            
            if (filterType === 'type') {
                currentTypeFilter = selectedValue === 'all transactions' ? 'all' : selectedValue;
            } else if (filterType === 'months') {
                currentMonthFilter = selectedValue === 'all months' ? 'all' : selectedValue;
            } else if (filterType === 'categories') {
                currentCategoryFilter = selectedValue === 'all categories' ? 'all' : selectedValue;
            }
            
            // Update the transactions list with the new filters
            updateTransactionsList();
        });
    });
});

// Data Management
function loadTransactions() {
    const saved = localStorage.getItem(`transactions_${currentUser}`);
    if (saved) {
        transactions = JSON.parse(saved);
        resetFilters();
        updateTransactionsList();
        updateTotals();
    }
}

function saveTransactions() {
    localStorage.setItem(`transactions_${currentUser}`, JSON.stringify(transactions));
}

function updateTransactionsList() {
    if (transactions.length === 0) {
        noTransactions.style.display = 'block';
        transactionsList.style.display = 'none';
        return;
    }
    
    // Apply filters to transactions
    const filteredTransactions = transactions.filter(transaction => {
        // Apply period filter
        const transactionDate = new Date(transaction.date);
        const now = new Date();
        
        if (currentPeriod === 'month') {
            if (transactionDate.getMonth() !== now.getMonth() || 
                transactionDate.getFullYear() !== now.getFullYear()) {
                return false;
            }
        } else if (currentPeriod === 'year') {
            if (transactionDate.getFullYear() !== now.getFullYear()) {
                return false;
            }
        }
        // For 'all' period, no date filtering needed
        
        // Apply type filter
        if (currentTypeFilter !== 'all' && transaction.type !== currentTypeFilter) {
            return false;
        }
        
        // Apply month filter
        if (currentMonthFilter !== 'all') {
            const monthNames = ["january", "february", "march", "april", "may", "june", 
                              "july", "august", "september", "october", "november", "december"];
            const transactionMonth = monthNames[transactionDate.getMonth()];
            if (transactionMonth !== currentMonthFilter) {
                return false;
            }
        }
        
        // Apply category filter
        if (currentCategoryFilter !== 'all' && 
            transaction.category.toLowerCase() !== currentCategoryFilter) {
            return false;
        }
        
        return true;
    });
    
    if (filteredTransactions.length === 0) {
        noTransactions.style.display = 'block';
        transactionsList.style.display = 'none';
        return;
    }
    
    noTransactions.style.display = 'none';
    transactionsList.style.display = 'block';
    transactionsList.innerHTML = '';
    
    // Sort and display filtered transactions
    filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        item.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-title">${transaction.title}</div>
                <div class="transaction-details">
                    <span class="transaction-category">${transaction.category}</span>
                    <span>${new Date(transaction.date).toLocaleDateString()}</span>
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}₹${transaction.amount.toFixed(2)}
            </div>
        `;
        transactionsList.appendChild(item);
    });
}

function updateTotals() {
    // Apply period filter to totals calculation
    const now = new Date();
    const filteredTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        
        if (currentPeriod === 'month') {
            return transactionDate.getMonth() === now.getMonth() && 
                   transactionDate.getFullYear() === now.getFullYear();
        } else if (currentPeriod === 'year') {
            return transactionDate.getFullYear() === now.getFullYear();
        }
        
        return true; // For 'all' period
    });
    
    const income = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expenses;
    
    totalBalance.textContent = `₹${balance.toFixed(2)}`;
    totalIncome.textContent = `₹${income.toFixed(2)}`;
    totalExpenses.textContent = `₹${expenses.toFixed(2)}`;
    
    // Month summary should always show current month regardless of period filter
    const monthIncomeTotal = transactions.filter(t => 
        t.type === 'income' && 
        new Date(t.date).getMonth() === now.getMonth() && 
        new Date(t.date).getFullYear() === now.getFullYear()
    ).reduce((sum, t) => sum + t.amount, 0);
    
    const monthExpensesTotal = transactions.filter(t => 
        t.type === 'expense' && 
        new Date(t.date).getMonth() === now.getMonth() && 
        new Date(t.date).getFullYear() === now.getFullYear()
    ).reduce((sum, t) => sum + t.amount, 0);
    
    monthIncome.textContent = `₹${monthIncomeTotal.toFixed(2)}`;
    monthExpenses.textContent = `₹${monthExpensesTotal.toFixed(2)}`;
    
    const monthCount = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    
    transactionCount.textContent = `${monthCount} this month`;
}

function resetFilters() {
    currentPeriod = 'all';
    currentTypeFilter = 'all';
    currentMonthFilter = 'all';
    currentCategoryFilter = 'all';
    
    // Reset UI elements
    periods.forEach(p => {
        if (p.textContent === 'All Time') p.classList.add('active');
        else p.classList.remove('active');
    });
    
    // Reset filter dropdowns to "All" options
    filters.forEach(filter => {
        const dropdown = filter.querySelector('.dropdown-content');
        const filterText = filter.querySelector('span');
        const allOption = dropdown.querySelector('.dropdown-item:first-child');
        
        dropdown.querySelectorAll('.dropdown-item').forEach(item => item.classList.remove('selected'));
        allOption.classList.add('selected');
        
        if (filter.dataset.filter === 'type') {
            filterText.textContent = 'All Transactions';
        } else if (filter.dataset.filter === 'months') {
            filterText.textContent = 'All Months';
        } else if (filter.dataset.filter === 'categories') {
            filterText.textContent = 'All Categories';
        }
        
        filter.classList.remove('active');
    });
}

// Utility Functions
function showNotification(message, isError = false) {
    notification.textContent = message;
    notification.className = 'notification';
    notification.classList.add('active');
    if (isError) {
        notification.classList.add('error');
    }
    setTimeout(() => notification.classList.remove('active'), 3000);
}

// Event Listeners
document.addEventListener('click', () => {
    filters.forEach(f => f.querySelector('.dropdown-content').classList.remove('show'));
});

addTransactionModal.addEventListener('click', (e) => {
    if (e.target === addTransactionModal) addTransactionModal.classList.remove('show');
});

// Initialize
function init() {
    const now = new Date();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthName.textContent = `${months[now.getMonth()]} ${now.getFullYear()}`;
    updateCategoryOptions();
    
    // Ensure auth screen is visible on load
    authScreen.style.display = 'flex';
    dashboard.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', init);