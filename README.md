# 📊 LifeLedger - Smart Productivity Dashboard

A fully responsive productivity dashboard built with vanilla HTML, CSS, and JavaScript. Features task management, comprehensive expense analytics, habit tracking with insights, and theme customization.

![Dashboard Preview](https://img.shields.io/badge/Status-Ready-success?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## ✨ Features

### 📝 Todo Manager

- ✅ Add, edit, and delete tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Filter tasks (All / Completed / Pending)
- ✅ Inline editing with double-click
- ✅ Persistent storage with localStorage

### 💰 Expense Tracker with Advanced Analytics

- 💵 Track income and expenses
- 📊 Real-time balance calculation
- 📅 Date-based transaction logging
- 🏷️ Category organization (Food, Transport, Shopping, Bills, Entertainment, Health, Other)
- 💾 Automatic data persistence

**📈 Analytics Dashboard** :

- **Weekly View**: Stacked bar chart showing category-wise spending by week
- **Monthly View**:
  - Daily spending trend line chart with high-spending day highlights
  - Category breakdown horizontal bars
  - Insights: Highest category, Average daily spending, Lowest spending day
- **Yearly View**:
  - Monthly expense bars with gradient colors (green to red)
  - Summary cards: Total yearly expenses, Highest spending month

### 🎯 Habit Tracker with Analytics

- ✅ Create and manage daily habits
- 📅 Monthly calendar view for each habit
- 🔥 Streak tracking (current and best streaks)
- 💾 Persistent habit data

**📊 Habit Analytics Dashboard** :

- **Daily View**: GitHub-style calendar heatmap with streak intensity
- **Weekly View**: Bar chart showing weekly completion rates
- **Monthly View**:
  - Summary statistics (total completions, avg rate, most consistent habit)
  - Streak tracking with animated progress bars

### 🎨 Theme Customization

- 🌙 Dark mode / ☀️ Light mode
- 🎨 Smooth theme transitions
- 💾 Save theme preference
- 🌈 Modern color palette with gradients

### 📱 Responsive Design

- 📱 Mobile-first approach
- 💻 Tablet and desktop optimized
- 🎯 Collapsible sidebar for mobile
- 📐 CSS Grid and Flexbox layouts

## 📁 Project Structure

```
LifeLedger/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # All styles, animations, and responsive design
├── js/
│   ├── main.js            # App initialization and navigation
│   ├── todo.js            # Todo manager functionality
│   ├── expense.js         # Expense tracker with analytics
│   ├── habit.js           # Habit tracker with analytics
│   └── theme.js           # Theme switching logic
└── README.md              # This file
```

## 🎯 Usage Guide

### Todo Manager

1. Type your task in the input field
2. Click "Add" or press Enter
3. Click checkbox to mark complete
4. Double-click task text for inline editing
5. Use filter buttons to view All/Pending/Completed tasks
6. Click 🗑️ to delete a task

### Expense Tracker

1. Fill in transaction details (title, amount, category, date)
2. Select "Income" or "Expense" type
3. Click "Add Transaction"
4. View real-time balance updates
5. Click 🗑️ to delete a transaction

**Analytics Views**:

- Click **Weekly** to see stacked category breakdown by week
- Click **Monthly** to see daily trends, category bars, and insights
- Click **Yearly** to see monthly totals and summary cards

### Habit Tracker

1. Enter habit name and click "Add Habit"
2. Click on calendar days to mark habit as complete
3. View current streak counter for each habit
4. Delete habits using the 🗑️ button

**Analytics Views**:

- Click **Daily** to see calendar heatmap with streak intensity
- Click **Weekly** to see completion rate bar chart
- Click **Monthly** to see summary stats and streak progress bars

### Theme Toggle

- Click the 🌙/☀️ button in the header
- Theme preference is automatically saved
- Smooth transition between light and dark modes

## 🔧 Technical Details

### Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Grid, Flexbox, Custom Properties, Animations, Gradients
- **JavaScript (ES6+)**: Modules, Canvas API, LocalStorage API
- **Canvas API**: Used for all charts and visualizations (no external libraries)

### Performance

- No external frameworks or libraries
- Minimal HTTP requests
- Optimized animations with CSS transforms
- Efficient localStorage usage
- Native Canvas rendering for charts

### Chart Implementations

**Expense Analytics**:

- Stacked bar charts for weekly category breakdown
- Line charts with highlighted peaks for daily trends
- Horizontal bar charts for category comparison
- Gradient bar charts for yearly overview

**Habit Analytics**:

- Calendar heatmap with color intensity based on streaks
- Grouped bar charts for weekly completion rates
- Animated progress bars for streak tracking

## 📝 Data Storage

All data is stored locally in your browser using `localStorage`:

- **Todos**: `productivity_todos`
- **Expenses**: `productivity_expenses`
- **Habits**: `productivity_habits`
- **Theme**: `productivity_theme`

**Note**: Clearing browser data will reset all stored information.

## 🚀 Future Enhancements

- [X] ~~Add charts for expense visualization~~ ✅ Completed
- [X] ~~Habit tracker with analytics~~ ✅ Completed
- [ ] Export data to CSV/JSON
- [ ] Multiple todo lists with categories
- [ ] Recurring expenses
- [ ] Pomodoro timer widget
- [ ] Notes widget with rich text
- [ ] Calendar integration
- [ ] Budget goals and alerts
- [ ] Data backup and restore

## 📧 Contact

For questions or suggestions, feel free to reach out or create an issue.
