// Habit Tracker Module - Redesigned UI
// Handles habit creation, deletion, daily tracking, and progress visualization

(function () {
    'use strict';

    const HABIT_KEY = 'productivity_habits';
    let habits = [];

    // DOM Elements
    const habitForm = document.getElementById('habitForm');
    const habitInput = document.getElementById('habitInput');
    const habitList = document.getElementById('habitList');

    // Initialize
    function init() {
        loadHabits();
        renderHabits();
        attachEventListeners();
    }

    // Load habits from localStorage
    function loadHabits() {
        const stored = localStorage.getItem(HABIT_KEY);
        habits = stored ? JSON.parse(stored) : [];
    }

    // Save habits to localStorage
    function saveHabits() {
        localStorage.setItem(HABIT_KEY, JSON.stringify(habits));
    }

    // Get today's date string (YYYY-MM-DD)
    function getTodayString() {
        return new Date().toISOString().split('T')[0];
    }

    // Get all days of current month
    function getCurrentMonthDays() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = [];

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            days.push(date.toISOString().split('T')[0]);
        }

        return days;
    }

    // Get day number from date string
    function getDayNumber(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        return date.getDate();
    }

    // Get current month name
    function getCurrentMonthName() {
        return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }

    // Add new habit
    function addHabit(name) {
        const habit = {
            id: Date.now(),
            name: name.trim(),
            completedDates: [],
            createdAt: new Date().toISOString()
        };

        habits.unshift(habit);
        saveHabits();
        renderHabits();

        // Success animation
        habitInput.style.transform = 'scale(1.05)';
        setTimeout(() => {
            habitInput.style.transform = '';
        }, 200);
    }

    // Delete habit
    function deleteHabit(id) {
        if (confirm('Are you sure you want to delete this habit?')) {
            habits = habits.filter(h => h.id !== id);
            saveHabits();
            renderHabits();
        }
    }

    // Toggle habit completion for a specific date
    function toggleHabit(id, dateString) {
        const habit = habits.find(h => h.id === id);
        if (!habit) return;

        const index = habit.completedDates.indexOf(dateString);
        if (index > -1) {
            habit.completedDates.splice(index, 1);
        } else {
            habit.completedDates.push(dateString);
        }

        saveHabits();
        renderHabits();
    }

    // Check if habit is completed on a specific date
    function isCompleted(habit, dateString) {
        return habit.completedDates.includes(dateString);
    }

    // Calculate completion percentage for current month
    function getCompletionPercentage(habit) {
        const monthDays = getCurrentMonthDays();
        const today = getTodayString();
        const daysUpToToday = monthDays.filter(day => day <= today);
        const completed = daysUpToToday.filter(day => isCompleted(habit, day)).length;
        return daysUpToToday.length > 0 ? Math.round((completed / daysUpToToday.length) * 100) : 0;
    }

    // Render habits
    function renderHabits() {
        if (habits.length === 0) {
            habitList.innerHTML = `
                <div class="habit-empty">
                    <p>🎯 No habits yet. Add your first habit to start tracking!</p>
                </div>
            `;
            return;
        }

        const monthDays = getCurrentMonthDays();
        const today = getTodayString();

        habitList.innerHTML = habits.map(habit => {
            const percentage = getCompletionPercentage(habit);
            const streak = getStreak(habit);

            return `
                <div class="habit-card" data-id="${habit.id}">
                    <div class="habit-card-header">
                        <div class="habit-title-section">
                            <h4 class="habit-name">
                                <span class="habit-icon">🎯</span>
                                ${escapeHtml(habit.name)}
                            </h4>
                            <div class="habit-stats-row">
                                <div class="habit-stat">
                                    <span class="stat-label">Progress</span>
                                    <span class="stat-value percentage">${percentage}%</span>
                                </div>
                                <div class="habit-stat">
                                    <span class="stat-label">Streak</span>
                                    <span class="stat-value streak">${streak} days</span>
                                </div>
                            </div>
                        </div>
                        <button class="habit-delete-btn" onclick="HabitModule.delete(${habit.id})" title="Delete Habit">
                            🗑️
                        </button>
                    </div>
                    
                    <div class="habit-calendar">
                        <div class="calendar-header">
                            <span class="calendar-title">📅 Daily Tracker</span>
                            <span class="calendar-scroll-hint">Scroll →</span>
                        </div>
                        <div class="habit-days-grid">
                            ${monthDays.map(day => {
                const dayNum = getDayNumber(day);
                const isFuture = day > today;
                const checked = isCompleted(habit, day);
                return `
                                <div class="habit-day-cell ${isFuture ? 'future-day' : ''}">
                                    <label class="habit-day-label ${checked ? 'checked' : ''}" onclick="HabitModule.toggle(${habit.id}, '${day}')">
                                        ${!checked ? `<input type="checkbox" class="habit-checkbox-input" ${isFuture ? 'disabled' : ''}>` : ''}
                                        <span class="habit-day-number">${dayNum}</span>
                                    </label>
                                </div>
                            `}).join('')}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Calculate current streak
    function getStreak(habit) {
        let streak = 0;
        const today = new Date();

        for (let i = 0; i < 365; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];

            if (isCompleted(habit, dateString)) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    }

    // Calculate best streak (longest consecutive streak ever)
    function getBestStreak(habit) {
        if (!habit.completedDates || habit.completedDates.length === 0) return 0;

        const sortedDates = habit.completedDates.map(d => new Date(d + 'T00:00:00')).sort((a, b) => a - b);

        let bestStreak = 1;
        let currentStreak = 1;

        for (let i = 1; i < sortedDates.length; i++) {
            const dayDiff = Math.floor((sortedDates[i] - sortedDates[i - 1]) / (1000 * 60 * 60 * 24));

            if (dayDiff === 1) {
                currentStreak++;
                bestStreak = Math.max(bestStreak, currentStreak);
            } else {
                currentStreak = 1;
            }
        }

        return bestStreak;
    }

    // Get streak count at a specific date
    function getStreakAtDate(habit, targetDate) {
        let streak = 0;
        const target = new Date(targetDate + 'T00:00:00');

        for (let i = 0; i < 365; i++) {
            const date = new Date(target);
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];

            if (isCompleted(habit, dateString)) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Attach event listeners
    function attachEventListeners() {
        if (habitForm) {
            habitForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = habitInput.value.trim();

                if (name) {
                    addHabit(name);
                    habitInput.value = '';
                    habitInput.focus();
                    updateAnalytics();
                }
            });
        }
    }

    // ===================================
    // ANALYTICS FUNCTIONS
    // ===================================

    // Initialize Analytics View Toggle
    function initAnalyticsToggle() {
        const toggleBtns = document.querySelectorAll('.view-toggle-btn');
        const views = document.querySelectorAll('.analytics-view');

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

                if (viewType === 'daily') {
                    renderCalendarHeatmap();
                } else if (viewType === 'weekly') {
                    renderWeeklyChart();
                } else if (viewType === 'monthly') {
                    renderMonthlySummary();
                    renderStreakTracking();
                }
            });
        });
    }

    // Render Calendar Heatmap
    function renderCalendarHeatmap() {
        const container = document.getElementById('calendarHeatmap');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = '<div class="analytics-empty"><p>🎯 Add habits to see your calendar heatmap</p></div>';
            return;
        }

        const monthDays = getCurrentMonthDays();
        const today = getTodayString();

        let html = '<div class="heatmap-grid">';

        habits.forEach(habit => {
            html += `
                <div class="heatmap-row">
                    <div class="heatmap-habit-name">${escapeHtml(habit.name)}</div>
                    <div class="heatmap-days">
            `;

            monthDays.forEach(day => {
                const dayNum = getDayNumber(day);
                const isFuture = day > today;
                const completed = isCompleted(habit, day);

                let intensity = 0;
                if (completed && !isFuture) {
                    const streak = getStreakAtDate(habit, day);
                    if (streak >= 7) intensity = 4;
                    else if (streak >= 5) intensity = 3;
                    else if (streak >= 3) intensity = 2;
                    else intensity = 1;
                }

                const cellClass = isFuture ? 'future' : (completed ? `completed-${intensity}` : 'missed');
                const status = isFuture ? 'Future' : (completed ? 'Completed' : 'Missed');

                html += `
                    <div class="heatmap-cell ${cellClass}" 
                         data-date="${day}" 
                         data-habit-id="${habit.id}"
                         data-status="${status}"
                         title="${day}: ${status}"
                         ${!isFuture ? `onclick="HabitModule.toggle(${habit.id}, '${day}')"` : ''}>
                        ${dayNum}
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    // Get weeks from days array
    function getWeeksFromDays(days) {
        const weeks = [];
        let currentWeek = [];

        days.forEach((day, index) => {
            currentWeek.push(day);

            const date = new Date(day + 'T00:00:00');
            const dayOfWeek = date.getDay();

            if (dayOfWeek === 0 || index === days.length - 1) {
                if (currentWeek.length > 0) {
                    weeks.push([...currentWeek]);
                    currentWeek = [];
                }
            }
        });

        return weeks;
    }

    // Render Weekly Chart
    function renderWeeklyChart() {
        const canvas = document.getElementById('weeklyChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        if (habits.length === 0) {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Add habits to see weekly progress', width / 2, height / 2);
            return;
        }

        const monthDays = getCurrentMonthDays();
        const weeks = getWeeksFromDays(monthDays);

        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
        const successColor = '#10b981';
        const warningColor = '#f59e0b';
        const dangerColor = '#ef4444';
        const colors = [primaryColor, accentColor, successColor, warningColor, dangerColor];

        ctx.fillStyle = textColor;
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Weekly Completion Rate', width / 2, 25);

        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            const label = (100 - i * 25) + '%';
            ctx.fillText(label, padding - 10, y + 4);
        }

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

        const barGroupWidth = graphWidth / weeks.length;
        const barWidth = Math.min(barGroupWidth / (habits.length + 1), 40);
        const barSpacing = 5;

        weeks.forEach((week, weekIndex) => {
            const groupX = padding + weekIndex * barGroupWidth;

            habits.forEach((habit, habitIndex) => {
                const completedDays = week.filter(day => isCompleted(habit, day)).length;
                const percentage = week.length > 0 ? (completedDays / week.length) * 100 : 0;

                const barHeight = (percentage / 100) * graphHeight;
                const barX = groupX + habitIndex * (barWidth + barSpacing);
                const barY = height - padding - barHeight;

                const color = colors[habitIndex % colors.length];
                ctx.fillStyle = color;
                ctx.fillRect(barX, barY, barWidth, barHeight);

                if (barHeight > 20) {
                    ctx.fillStyle = 'white';
                    ctx.font = 'bold 10px Inter, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(Math.round(percentage) + '%', barX + barWidth / 2, barY + 15);
                }
            });

            ctx.fillStyle = textColor;
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`W${weekIndex + 1}`, groupX + barGroupWidth / 2, height - padding + 20);
        });

        const legendY = 45;
        let legendX = padding;
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'left';

        habits.forEach((habit, index) => {
            const color = colors[index % colors.length];

            ctx.fillStyle = color;
            ctx.fillRect(legendX, legendY - 8, 15, 15);

            ctx.fillStyle = textColor;
            const habitName = habit.name.length > 12 ? habit.name.substring(0, 12) + '...' : habit.name;
            ctx.fillText(habitName, legendX + 20, legendY + 4);

            legendX += ctx.measureText(habitName).width + 35;

            if (legendX > width - padding - 100) {
                legendX = padding;
                legendY += 20;
            }
        });
    }

    // Render Monthly Summary
    function renderMonthlySummary() {
        const totalCompletionsEl = document.getElementById('monthlyTotalCompletions');
        const avgRateEl = document.getElementById('monthlyAvgRate');
        const mostConsistentEl = document.getElementById('mostConsistentHabit');

        if (!totalCompletionsEl || !avgRateEl || !mostConsistentEl) return;

        if (habits.length === 0) {
            totalCompletionsEl.textContent = '0';
            avgRateEl.textContent = '0%';
            mostConsistentEl.textContent = '-';
            return;
        }

        const monthDays = getCurrentMonthDays();
        const today = getTodayString();
        const daysUpToToday = monthDays.filter(day => day <= today);

        let totalCompletions = 0;
        habits.forEach(habit => {
            totalCompletions += daysUpToToday.filter(day => isCompleted(habit, day)).length;
        });

        const totalPossible = habits.length * daysUpToToday.length;
        const avgRate = totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0;

        let mostConsistent = null;
        let highestRate = -1;

        habits.forEach(habit => {
            const rate = getCompletionPercentage(habit);
            if (rate > highestRate) {
                highestRate = rate;
                mostConsistent = habit;
            }
        });

        totalCompletionsEl.textContent = totalCompletions;
        avgRateEl.textContent = avgRate + '%';
        mostConsistentEl.textContent = mostConsistent ? escapeHtml(mostConsistent.name) : '-';
    }

    // Render Streak Tracking
    function renderStreakTracking() {
        const container = document.getElementById('streakTrackingContainer');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = '<div class="analytics-empty"><p>🔥 Add habits to track your streaks</p></div>';
            return;
        }

        let html = '';

        habits.forEach(habit => {
            const currentStreak = getStreak(habit);
            const bestStreak = getBestStreak(habit);
            const maxStreak = Math.max(currentStreak, bestStreak, 1);

            const currentPercent = (currentStreak / maxStreak) * 100;
            const bestPercent = (bestStreak / maxStreak) * 100;

            html += `
                <div class="streak-item">
                    <div class="streak-header">
                        <span class="streak-habit-name">${escapeHtml(habit.name)}</span>
                        <div class="streak-badges">
                            <span class="streak-badge current">🔥 ${currentStreak} days</span>
                            <span class="streak-badge best">🏆 ${bestStreak} days</span>
                        </div>
                    </div>
                    <div class="streak-bars">
                        <div class="streak-bar-row">
                            <span class="streak-bar-label">Current</span>
                            <div class="streak-bar-track">
                                <div class="streak-bar-fill current" style="width: ${currentPercent}%"></div>
                            </div>
                            <span class="streak-bar-value">${currentStreak}</span>
                        </div>
                        <div class="streak-bar-row">
                            <span class="streak-bar-label">Best</span>
                            <div class="streak-bar-track">
                                <div class="streak-bar-fill best" style="width: ${bestPercent}%"></div>
                            </div>
                            <span class="streak-bar-value">${bestStreak}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    // Update all analytics views
    function updateAnalytics() {
        const activeView = document.querySelector('.analytics-view.active');
        if (!activeView) return;

        if (activeView.classList.contains('daily-view')) {
            renderCalendarHeatmap();
        } else if (activeView.classList.contains('weekly-view')) {
            renderWeeklyChart();
        } else if (activeView.classList.contains('monthly-view')) {
            renderMonthlySummary();
            renderStreakTracking();
        }
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Initialize analytics after main init
    setTimeout(() => {
        initAnalyticsToggle();
        renderCalendarHeatmap();
    }, 100);

    // Export public methods
    window.HabitModule = {
        toggle: (id, dateString) => {
            toggleHabit(id, dateString);
            updateAnalytics();
        },
        delete: (id) => {
            deleteHabit(id);
            updateAnalytics();
        }
    };
})();
