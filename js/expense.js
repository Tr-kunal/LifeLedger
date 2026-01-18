// Expense Tracker Module
// Handles income/expense tracking, balance calculation, and transaction management

(function () {
    'use strict';

    const EXPENSE_KEY = 'productivity_expenses';
    let transactions = [];

    // DOM Elements
    const expenseForm = document.getElementById('expenseForm');
    const expenseTitle = document.getElementById('expenseTitle');
    const expenseAmount = document.getElementById('expenseAmount');
    const expenseCategory = document.getElementById('expenseCategory');
    const expenseDate = document.getElementById('expenseDate');
    const transactionList = document.getElementById('transactionList');
    const totalBalance = document.getElementById('totalBalance');
    const totalIncome = document.getElementById('totalIncome');
    const totalExpense = document.getElementById('totalExpense');

    // Initialize
    function init() {
        loadTransactions();
        setDefaultDate();
        renderTransactions();
        attachEventListeners();
    }

    // Set default date to today
    function setDefaultDate() {
        if (expenseDate) {
            const today = new Date().toISOString().split('T')[0];
            expenseDate.value = today;
        }
    }

    // Load transactions from localStorage
    function loadTransactions() {
        const stored = localStorage.getItem(EXPENSE_KEY);
        transactions = stored ? JSON.parse(stored) : [];
    }

    // Save transactions to localStorage
    function saveTransactions() {
        localStorage.setItem(EXPENSE_KEY, JSON.stringify(transactions));
    }

    // Add transaction
    function addTransaction(title, amount, category, date, type) {
        const transaction = {
            id: Date.now(),
            title: title.trim(),
            amount: parseFloat(amount),
            category: category,
            date: date,
            type: type
        };

        transactions.unshift(transaction);
        saveTransactions();
        renderTransactions();

        // Success feedback
        expenseForm.style.transform = 'scale(1.02)';
        setTimeout(() => {
            expenseForm.style.transform = '';
        }, 200);
    }

    // Delete transaction
    function deleteTransaction(id) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        renderTransactions();
    }

    // Calculate totals
    function calculateTotals() {
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const balance = income - expense;

        return { income, expense, balance };
    }

    // Update balance display
    function updateBalance() {
        const { income, expense, balance } = calculateTotals();

        if (totalBalance) {
            totalBalance.textContent = formatCurrency(balance);
            totalBalance.style.color = balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
        }

        if (totalIncome) {
            totalIncome.textContent = formatCurrency(income);
        }

        if (totalExpense) {
            totalExpense.textContent = formatCurrency(expense);
        }

        // Update overview section
        const overviewBalance = document.getElementById('overviewBalance');
        const overviewIncome = document.getElementById('overviewIncome');
        const overviewExpense = document.getElementById('overviewExpense');
        const overviewTransactionCount = document.getElementById('overviewTransactionCount');

        if (overviewBalance) {
            overviewBalance.textContent = formatCurrency(balance);
            overviewBalance.style.color = balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
        }
        if (overviewIncome) {
            overviewIncome.textContent = formatCurrency(income);
        }
        if (overviewExpense) {
            overviewExpense.textContent = formatCurrency(expense);
        }
        if (overviewTransactionCount) {
            overviewTransactionCount.textContent = `${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}`;
        }
    }

    // Format currency
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    // Format date
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    // Get category emoji
    function getCategoryEmoji(category) {
        const emojis = {
            food: '🍔',
            transport: '🚗',
            utilities: '💡',
            entertainment: '🎮',
            salary: '💼',
            other: '📦'
        };
        return emojis[category] || '📦';
    }

    // Render transactions
    function renderTransactions() {
        if (transactions.length === 0) {
            transactionList.innerHTML = `
                <div class="transaction-item" style="justify-content: center; opacity: 0.6; border-left: none;">
                    <span>No transactions yet</span>
                </div>
            `;
        } else {
            transactionList.innerHTML = transactions.map(t => `
                <div class="transaction-item ${t.type}" data-id="${t.id}">
                    <div class="transaction-info">
                        <h4>${getCategoryEmoji(t.category)} ${escapeHtml(t.title)}</h4>
                        <div class="transaction-meta">
                            ${t.category} • ${formatDate(t.date)}
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="transaction-amount ${t.type}">
                            ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
                        </span>
                        <button class="delete-btn" onclick="ExpenseModule.delete(${t.id})" title="Delete">
                            🗑️
                        </button>
                    </div>
                </div>
            `).join('');
        }

        updateBalance();
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Validate form
    function validateForm(amount) {
        if (amount <= 0) {
            alert('Amount must be greater than 0');
            return false;
        }
        return true;
    }

    // Attach event listeners
    function attachEventListeners() {
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const title = expenseTitle.value;
                const amount = parseFloat(expenseAmount.value);
                const category = expenseCategory.value;
                const date = expenseDate.value;
                const type = document.querySelector('input[name="type"]:checked').value;

                if (validateForm(amount)) {
                    addTransaction(title, amount, category, date, type);

                    // Reset form
                    expenseForm.reset();
                    setDefaultDate();
                    document.querySelector('input[name="type"][value="expense"]').checked = true;
                    expenseTitle.focus();
                }
            });
        }
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export public methods
    window.ExpenseModule = {
        delete: deleteTransaction
    };
})();
