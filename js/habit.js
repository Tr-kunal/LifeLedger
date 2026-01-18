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
    const habitGraph = document.getElementById('habitGraph');
    const monthName = document.getElementById('monthName');

    // Initialize
    function init() {
        loadHabits();
        updateMonthName();
        renderHabits();
        drawGraph();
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

    // Update month name display
    function updateMonthName() {
        if (monthName) {
            monthName.textContent = getCurrentMonthName();
        }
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
        drawGraph();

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
            drawGraph();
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
        drawGraph();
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

    // Draw progress graph using Canvas (Line Graph)
    function drawGraph() {
        if (!habitGraph) return;

        const ctx = habitGraph.getContext('2d');
        const width = habitGraph.width;
        const height = habitGraph.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        if (habits.length === 0) {
            // Show empty state
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
            ctx.font = '16px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Add habits to see your monthly progress', width / 2, height / 2);
            return;
        }

        const monthDays = getCurrentMonthDays();
        const padding = 60;
        const graphWidth = width - padding * 2;
        const graphHeight = height - padding * 2;

        // Get colors from CSS variables
        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        const mutedColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
        const successColor = '#10b981';
        const warningColor = '#f59e0b';
        const dangerColor = '#ef4444';

        // Draw title
        ctx.fillStyle = textColor;
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getCurrentMonthName(), width / 2, 25);

        // Draw Y-axis
        ctx.strokeStyle = mutedColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();

        // Draw X-axis
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Draw Y-axis label
        ctx.save();
        ctx.translate(20, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = textColor;
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Completion Rate', 0, 0);
        ctx.restore();

        // Draw X-axis label
        ctx.fillStyle = textColor;
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Day of Month', width / 2, height - 15);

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

        // Draw Y-axis labels (100%, 75%, 50%, 25%, 0%)
        ctx.fillStyle = textColor;
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const y = padding + (graphHeight / 4) * i;
            const label = (100 - i * 25) + '%';
            ctx.fillText(label, padding - 10, y + 4);
        }

        // Draw X-axis labels (every 5 days)
        ctx.textAlign = 'center';
        for (let i = 0; i < monthDays.length; i += 5) {
            const x = padding + (graphWidth / (monthDays.length - 1)) * i;
            const dayNum = getDayNumber(monthDays[i]);
            ctx.fillText(dayNum.toString(), x, height - padding + 20);
        }

        // Draw lines for each habit
        const colors = [primaryColor, accentColor, successColor, warningColor, dangerColor];

        habits.forEach((habit, habitIndex) => {
            const color = colors[habitIndex % colors.length];

            // Calculate points
            const points = monthDays.map((day, dayIndex) => {
                const x = padding + (graphWidth / (monthDays.length - 1)) * dayIndex;
                const completed = isCompleted(habit, day) ? 1 : 0;
                const y = height - padding - (completed * graphHeight);
                return { x, y, completed };
            });

            // Draw line
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            points.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });
            ctx.stroke();

            // Draw points
            points.forEach(point => {
                ctx.fillStyle = point.completed ? color : mutedColor;
                ctx.globalAlpha = point.completed ? 1 : 0.3;
                ctx.beginPath();
                ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
        });

        // Draw legend
        const legendY = 45;
        let legendX = padding;
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'left';

        habits.forEach((habit, index) => {
            const color = colors[index % colors.length];

            // Draw color line
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(legendX, legendY);
            ctx.lineTo(legendX + 20, legendY);
            ctx.stroke();

            // Draw habit name
            ctx.fillStyle = textColor;
            const habitName = habit.name.length > 12 ? habit.name.substring(0, 12) + '...' : habit.name;
            ctx.fillText(habitName, legendX + 25, legendY + 4);

            legendX += ctx.measureText(habitName).width + 45;

            // Wrap to next line if needed
            if (legendX > width - padding - 100) {
                legendX = padding;
                legendY += 20;
            }
        });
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
                }
            });
        }

        // Redraw graph on window resize
        window.addEventListener('resize', () => {
            if (habitGraph && habitGraph.offsetParent !== null) {
                drawGraph();
            }
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export public methods
    window.HabitModule = {
        toggle: toggleHabit,
        delete: deleteHabit
    };
})();
