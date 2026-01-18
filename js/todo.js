// Todo Manager Module
// Handles task creation, editing, deletion, completion, and filtering

(function () {
    'use strict';

    const TODO_KEY = 'productivity_todos';
    let todos = [];
    let currentFilter = 'all';

    // DOM Elements
    const todoForm = document.getElementById('todoForm');
    const todoInput = document.getElementById('todoInput');
    const todoList = document.getElementById('todoList');
    const taskCount = document.getElementById('taskCount');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // Initialize
    function init() {
        loadTodos();
        renderTodos();
        attachEventListeners();
    }

    // Load todos from localStorage
    function loadTodos() {
        const stored = localStorage.getItem(TODO_KEY);
        todos = stored ? JSON.parse(stored) : [];
    }

    // Save todos to localStorage
    function saveTodos() {
        localStorage.setItem(TODO_KEY, JSON.stringify(todos));
    }

    // Add new todo
    function addTodo(text) {
        const todo = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        todos.unshift(todo);
        saveTodos();
        renderTodos();

        // Success animation
        todoInput.style.transform = 'scale(1.05)';
        setTimeout(() => {
            todoInput.style.transform = '';
        }, 200);
    }

    // Delete todo
    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }

    // Toggle todo completion
    function toggleTodo(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            renderTodos();
        }
    }

    // Edit todo
    function editTodo(id, newText) {
        const todo = todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            saveTodos();
            renderTodos();
        }
    }

    // Filter todos
    function filterTodos() {
        switch (currentFilter) {
            case 'completed':
                return todos.filter(t => t.completed);
            case 'pending':
                return todos.filter(t => !t.completed);
            default:
                return todos;
        }
    }

    // Render todos
    function renderTodos() {
        const filteredTodos = filterTodos();

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `
                <li class="todo-item" style="justify-content: center; opacity: 0.6;">
                    <span>No tasks found</span>
                </li>
            `;
        } else {
            todoList.innerHTML = filteredTodos.map(todo => `
                <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <input 
                        type="checkbox" 
                        class="todo-checkbox" 
                        ${todo.completed ? 'checked' : ''}
                        onchange="TodoModule.toggle(${todo.id})"
                    >
                    <span class="todo-text" ondblclick="TodoModule.startEdit(${todo.id}, this)">${escapeHtml(todo.text)}</span>
                    <div class="todo-actions">
                        <button class="todo-btn" onclick="TodoModule.edit(${todo.id})" title="Edit">✏️</button>
                        <button class="todo-btn" onclick="TodoModule.delete(${todo.id})" title="Delete">🗑️</button>
                    </div>
                </li>
            `).join('');
        }

        updateTaskCount();
    }

    // Update task count
    function updateTaskCount() {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;
        const pending = total - completed;

        taskCount.textContent = `${total} task${total !== 1 ? 's' : ''} (${pending} pending)`;

        // Update overview section
        const overviewTaskCount = document.getElementById('overviewTaskCount');
        const overviewPending = document.getElementById('overviewPending');
        const overviewCompleted = document.getElementById('overviewCompleted');

        if (overviewTaskCount) {
            overviewTaskCount.textContent = `${total} task${total !== 1 ? 's' : ''}`;
        }
        if (overviewPending) {
            overviewPending.textContent = pending;
        }
        if (overviewCompleted) {
            overviewCompleted.textContent = completed;
        }
    }

    // Start editing a todo (inline)
    function startEdit(id, element) {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.value = todo.text;
        input.className = 'todo-text';
        input.style.border = '2px solid var(--color-primary)';
        input.style.borderRadius = 'var(--radius-sm)';
        input.style.padding = '0.25rem';

        element.replaceWith(input);
        input.focus();
        input.select();

        const saveEdit = () => {
            if (input.value.trim()) {
                editTodo(id, input.value);
            } else {
                renderTodos();
            }
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            }
        });
    }

    // Edit todo (button click)
    function editTodoButton(id) {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;

        const newText = prompt('Edit task:', todo.text);
        if (newText !== null && newText.trim()) {
            editTodo(id, newText);
        }
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Set filter
    function setFilter(filter) {
        currentFilter = filter;

        // Update active filter button
        filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        renderTodos();
    }

    // Attach event listeners
    function attachEventListeners() {
        // Form submission
        if (todoForm) {
            todoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = todoInput.value.trim();

                if (text) {
                    addTodo(text);
                    todoInput.value = '';
                    todoInput.focus();
                }
            });
        }

        // Filter buttons
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                setFilter(btn.dataset.filter);
            });
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export public methods
    window.TodoModule = {
        toggle: toggleTodo,
        delete: deleteTodo,
        edit: editTodoButton,
        startEdit: startEdit
    };
})();
