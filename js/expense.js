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
        initExpenseAnalytics();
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
        updateExpenseAnalytics();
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

    // ===================================
    // EXPENSE ANALYTICS FUNCTIONS
    // ===================================

    // Category colors
    const categoryColors = {
        food: '#f59e0b',
        transport: '#06b6d4',
        shopping: '#ec4899',
        bills: '#ef4444',
        entertainment: '#a855f7',
        health: '#10b981',
        salary: '#10b981',
        other: '#94a3b8'
    };

    // Initialize Expense Analytics
    function initExpenseAnalytics() {
        const toggleBtns = document.querySelectorAll('.expense-toggle-btn');
        const views = document.querySelectorAll('.expense-view');

        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const viewType = btn.dataset.view;

                toggleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                views.forEach(v => v.classList.remove('active'));
                const targetView = document.querySelector(`.${viewType}-view`);
                if (targetView) {
                    targetView.classList.add('active');
                }

                updateExpenseAnalytics();
            });
        });

        // Initial render
        updateExpenseAnalytics();
    }

    // Update analytics based on active view
    function updateExpenseAnalytics() {
        const activeView = document.querySelector('.expense-view.active');
        if (!activeView) return;

        if (activeView.classList.contains('weekly-view')) {
            renderWeeklyExpenseChart();
        } else if (activeView.classList.contains('monthly-view')) {
            renderMonthlyExpenseChart();
            renderCategoryChart();
            calculateMonthlyInsights();
        } else if (activeView.classList.contains('yearly-view')) {
            renderYearlyExpenseChart();
            calculateYearlySummary();
        }
    }

    // Get weeks in current month
    function getWeeksInMonth() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const weeks = [];
        let currentWeek = [];
        let weekStart = null;

        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const dayOfWeek = date.getDay();

            if (currentWeek.length === 0) {
                weekStart = day;
            }

            currentWeek.push(day);

            if (dayOfWeek === 6 || day === lastDay.getDate()) {
                weeks.push({
                    start: weekStart,
                    end: day,
                    days: [...currentWeek]
                });
                currentWeek = [];
            }
        }

        return weeks;
    }

    // Group transactions by category
    function groupByCategory(transactionList) {
        const grouped = {};
        transactionList.forEach(t => {
            if (t.type === 'expense') {
                if (!grouped[t.category]) {
                    grouped[t.category] = 0;
                }
                grouped[t.category] += t.amount;
            }
        });
        return grouped;
    }

    // Render Weekly Stacked Bar Chart
    function renderWeeklyExpenseChart() {
        const canvas = document.getElementById('weeklyExpenseChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const weeks = getWeeksInMonth();
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        // Group transactions by week and category
        const weeklyData = weeks.map(week => {
            const weekTransactions = transactions.filter(t => {
                const tDate = new Date(t.date);
                return tDate.getFullYear() === year &&
                    tDate.getMonth() === month &&
                    tDate.getDate() >= week.start &&
                    tDate.getDate() <= week.end &&
                    t.type === 'expense';
            });
            return groupByCategory(weekTransactions);
        });

        if (transactions.filter(t => t.type === 'expense').length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Add expense transactions to see weekly breakdown', width / 2, height / 2);
            return;
        }

        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();

        // Find max total for scaling
        const maxTotal = Math.max(...weeklyData.map(week =>
            Object.values(week).reduce((sum, val) => sum + val, 0)
        ), 100);

        // Draw title
        ctx.fillStyle = textColor;
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Weekly Spending by Category', width / 2, 25);

        // Draw axes
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Draw Y-axis labels
        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            const value = maxTotal * (1 - i / 4);
            ctx.fillText('$' + Math.round(value), padding - 10, y + 4);
        }

        // Draw horizontal grid lines
        ctx.strokeStyle = mutedColor;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Draw stacked bars
        const barWidth = Math.min(graphWidth / (weeks.length * 2), 80);
        const categories = ['food', 'transport', 'shopping', 'bills', 'entertainment', 'health', 'other'];

        weeks.forEach((week, index) => {
            const x = padding + (graphWidth / weeks.length) * index + (graphWidth / weeks.length - barWidth) / 2;
            const weekData = weeklyData[index];
            let stackY = height - padding;

            categories.forEach(category => {
                const amount = weekData[category] || 0;
                if (amount > 0) {
                    const barHeight = (amount / maxTotal) * graphHeight;
                    stackY -= barHeight;

                    ctx.fillStyle = categoryColors[category];
                    ctx.fillRect(x, stackY, barWidth, barHeight);
                }
            });

            // Draw week label
            ctx.fillStyle = textColor;
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Week ${index + 1}`, x + barWidth / 2, height - padding + 20);
        });

        // Draw legend
        const legendY = 45;
        let legendX = padding;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'left';

        categories.forEach(category => {
            ctx.fillStyle = categoryColors[category];
            ctx.fillRect(legendX, legendY - 8, 12, 12);
            ctx.fillStyle = textColor;
            ctx.fillText(category.charAt(0).toUpperCase() + category.slice(1), legendX + 16, legendY + 2);
            legendX += ctx.measureText(category).width + 30;

            if (legendX > width - padding - 100) {
                legendX = padding;
                legendY += 18;
            }
        });
    }

    // Render Monthly Line Chart
    function renderMonthlyExpenseChart() {
        const canvas = document.getElementById('monthlyExpenseChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Group by day
        const dailyExpenses = {};
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dailyExpenses[dateStr] = 0;
        }

        transactions.forEach(t => {
            if (t.type === 'expense' && dailyExpenses.hasOwnProperty(t.date)) {
                dailyExpenses[t.date] += t.amount;
            }
        });

        const days = Object.keys(dailyExpenses).sort();
        const values = days.map(d => dailyExpenses[d]);

        if (transactions.filter(t => t.type === 'expense').length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Add expense transactions to see daily trend', width / 2, height / 2);
            return;
        }

        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
        const lineColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();

        const maxValue = Math.max(...values, 100);
        const avgValue = values.reduce((sum, v) => sum + v, 0) / values.length;

        // Draw axes
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Draw Y-axis labels
        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            const value = maxValue * (1 - i / 4);
            ctx.fillText('$' + Math.round(value), padding - 10, y + 4);
        }

        // Draw horizontal grid lines
        ctx.strokeStyle = mutedColor;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Draw line chart
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        values.forEach((value, index) => {
            const x = padding + (graphWidth / (days.length - 1)) * index;
            const y = height - padding - (value / maxValue) * graphHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw points and highlight high-spending days
        values.forEach((value, index) => {
            const x = padding + (graphWidth / (days.length - 1)) * index;
            const y = height - padding - (value / maxValue) * graphHeight;

            ctx.fillStyle = value > avgValue ? '#ef4444' : lineColor;
            ctx.beginPath();
            ctx.arc(x, y, value > avgValue ? 5 : 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw X-axis labels (every 5 days)
        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        for (let i = 0; i < days.length; i += 5) {
            const x = padding + (graphWidth / (days.length - 1)) * i;
            const dayNum = new Date(days[i]).getDate();
            ctx.fillText(dayNum.toString(), x, height - padding + 20);
        }
    }

    // Render Category Breakdown Chart
    function renderCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        const monthTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getFullYear() === year &&
                tDate.getMonth() === month &&
                t.type === 'expense';
        });

        const categoryData = groupByCategory(monthTransactions);
        const categories = Object.entries(categoryData).sort((a, b) => b[1] - a[1]);

        if (categories.length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('No expense data for category breakdown', width / 2, height / 2);
            return;
        }

        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const maxValue = Math.max(...categories.map(c => c[1]));

        const barHeight = Math.min(graphHeight / categories.length - 10, 40);

        categories.forEach(([category, amount], index) => {
            const y = padding + index * (barHeight + 10);
            const barWidth = (amount / maxValue) * graphWidth;

            // Draw bar
            ctx.fillStyle = categoryColors[category];
            ctx.fillRect(padding, y, barWidth, barHeight);

            // Draw category name
            ctx.fillStyle = textColor;
            ctx.font = '12px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(category.charAt(0).toUpperCase() + category.slice(1), padding + barWidth + 10, y + barHeight / 2 + 4);

            // Draw amount
            ctx.textAlign = 'right';
            ctx.fillText('$' + amount.toFixed(2), width - padding, y + barHeight / 2 + 4);
        });
    }

    // Calculate Monthly Insights
    function calculateMonthlyInsights() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        const monthTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getFullYear() === year &&
                tDate.getMonth() === month &&
                t.type === 'expense';
        });

        // Highest category
        const categoryData = groupByCategory(monthTransactions);
        const highestCat = Object.entries(categoryData).sort((a, b) => b[1] - a[1])[0];
        const highestCategoryEl = document.getElementById('highestCategory');
        if (highestCategoryEl) {
            highestCategoryEl.textContent = highestCat ?
                highestCat[0].charAt(0).toUpperCase() + highestCat[0].slice(1) : '-';
        }

        // Average daily spending
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const totalExpense = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
        const avgDaily = totalExpense / daysInMonth;
        const avgDailyEl = document.getElementById('avgDailySpending');
        if (avgDailyEl) {
            avgDailyEl.textContent = formatCurrency(avgDaily);
        }

        // Lowest spending day
        const dailyExpenses = {};
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dailyExpenses[dateStr] = 0;
        }
        monthTransactions.forEach(t => {
            if (dailyExpenses.hasOwnProperty(t.date)) {
                dailyExpenses[t.date] += t.amount;
            }
        });

        const lowestDay = Object.entries(dailyExpenses)
            .filter(([date]) => new Date(date) <= now)
            .sort((a, b) => a[1] - b[1])[0];

        const lowestDayEl = document.getElementById('lowestSpendingDay');
        if (lowestDayEl) {
            lowestDayEl.textContent = lowestDay ?
                new Date(lowestDay[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '-';
        }
    }

    // Render Yearly Bar Chart
    function renderYearlyExpenseChart() {
        const canvas = document.getElementById('yearlyExpenseChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const now = new Date();
        const year = now.getFullYear();

        // Group by month
        const monthlyData = {};
        for (let m = 0; m < 12; m++) {
            monthlyData[m] = 0;
        }

        transactions.forEach(t => {
            const tDate = new Date(t.date);
            if (tDate.getFullYear() === year && t.type === 'expense') {
                monthlyData[tDate.getMonth()] += t.amount;
            }
        });

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const values = Object.values(monthlyData);

        if (transactions.filter(t => t.type === 'expense').length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Add expense transactions to see yearly overview', width / 2, height / 2);
            return;
        }

        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();

        const maxValue = Math.max(...values, 100);

        // Draw axes
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Draw Y-axis labels
        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            const value = maxValue * (1 - i / 4);
            ctx.fillText('$' + Math.round(value), padding - 10, y + 4);
        }

        // Draw horizontal grid lines
        ctx.strokeStyle = mutedColor;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Draw bars with gradient
        const barWidth = Math.min(graphWidth / (months.length * 1.5), 60);

        months.forEach((monthName, index) => {
            const value = values[index];
            const x = padding + (graphWidth / months.length) * index + (graphWidth / months.length - barWidth) / 2;
            const barHeight = (value / maxValue) * graphHeight;
            const y = height - padding - barHeight;

            // Gradient color from green to red
            const ratio = value / maxValue;
            const r = Math.round(16 + (239 - 16) * ratio);
            const g = Math.round(185 - (185 - 68) * ratio);
            const b = Math.round(129 - (129 - 68) * ratio);

            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Draw month label
            ctx.fillStyle = textColor;
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(monthName, x + barWidth / 2, height - padding + 20);
        });
    }

    // Calculate Yearly Summary
    function calculateYearlySummary() {
        const now = new Date();
        const year = now.getFullYear();

        const yearTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getFullYear() === year && t.type === 'expense';
        });

        // Total yearly expenses
        const total = yearTransactions.reduce((sum, t) => sum + t.amount, 0);
        const yearlyTotalEl = document.getElementById('yearlyTotal');
        if (yearlyTotalEl) {
            yearlyTotalEl.textContent = formatCurrency(total);
        }

        // Highest spending month
        const monthlyData = {};
        for (let m = 0; m < 12; m++) {
            monthlyData[m] = 0;
        }
        yearTransactions.forEach(t => {
            const tDate = new Date(t.date);
            monthlyData[tDate.getMonth()] += t.amount;
        });

        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        const highestMonth = Object.entries(monthlyData).sort((a, b) => b[1] - a[1])[0];

        const highestMonthEl = document.getElementById('highestMonth');
        if (highestMonthEl) {
            highestMonthEl.textContent = highestMonth && highestMonth[1] > 0 ?
                months[parseInt(highestMonth[0])] : '-';
        }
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
