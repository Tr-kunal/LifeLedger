# 📊 Smart Productivity Dashboard

A fully responsive productivity dashboard built with vanilla HTML, CSS, and JavaScript. Features task management, expense tracking, weather updates, and theme customization.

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

### 💰 Expense Tracker

- 💵 Track income and expenses
- 📊 Real-time balance calculation
- 📅 Date-based transaction logging
- 🏷️ Category organization with emojis
- 💾 Automatic data persistence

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
Productivity_app/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # All styles and responsive design
├── js/
│   ├── main.js            # App initialization and navigation
│   ├── todo.js            # Todo manager functionality
│   ├── expense.js         # Expense tracker functionality
│   └── theme.js           # Theme switching logic
├── assets/                # Optional assets folder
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

### Theme Toggle

- Click the 🌙/☀️ button in the header
- Theme preference is automatically saved
- Smooth transition between light and dark modes

## 🎨 Customization

### Colors

Edit CSS variables in `css/style.css`:

```css
:root {
    --color-primary: #6366f1;
    --color-accent: #8b5cf6;
    /* Add your custom colors */
}
```

### Layout

Adjust grid breakpoints in `css/style.css`:

```css
@media (max-width: 768px) {
    /* Mobile styles */
}
```

## 🔧 Technical Details

### Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Grid, Flexbox, Custom Properties, Animations
- **JavaScript (ES6+)**: Modules, Async/Await, LocalStorage API

### Performance

- No external frameworks or libraries
- Minimal HTTP requests
- Optimized animations with CSS transforms
- Efficient localStorage usage

## 📝 Data Storage

All data is stored locally in your browser using `localStorage`:

- **Todos**: `productivity_todos`
- **Expenses**: `productivity_expenses`
- **Theme**: `productivity_theme`

**Note**: Clearing browser data will reset all stored information.

## 🚀 Future Enhancements

- [ ] Add charts for expense visualization (Canvas API)
- [ ] Export data to CSV/JSON
- [ ] Multiple todo lists with categories
- [ ] Recurring expenses
- [ ] Pomodoro timer widget
- [ ] Notes widget with rich text
- [ ] Calendar integration

## 📧 Contact

For questions or suggestions, feel free to reach out or create an issue.

---

**Made with ❤️ using Vanilla JavaScript**

*No frameworks, no dependencies, just pure web technologies!*
