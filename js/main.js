// Main Application Module
// Handles initialization, navigation, and global functionality

(function () {
    'use strict';

    // DOM Elements
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const greeting = document.getElementById('greeting');
    const currentDate = document.getElementById('currentDate');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sections
    const overviewSection = document.getElementById('overview');
    const todosSection = document.getElementById('todos');
    const expensesSection = document.getElementById('expenses');
    const habitsSection = document.getElementById('habits');

    // Initialize
    function init() {
        updateGreeting();
        updateDate();
        attachEventListeners();
        handleNavigation();
        showSection('overview'); // Show overview by default

        // Update date every minute
        setInterval(updateDate, 60000);
    }

    // Update greeting based on time of day
    function updateGreeting() {
        if (!greeting) return;

        const hour = new Date().getHours();
        let greetingText = '';

        if (hour >= 5 && hour < 12) {
            greetingText = 'Good Morning';
        } else if (hour >= 12 && hour < 17) {
            greetingText = 'Good Afternoon';
        } else if (hour >= 17 && hour < 22) {
            greetingText = 'Good Evening';
        } else {
            greetingText = 'Good Night';
        }

        greeting.textContent = greetingText;
    }

    // Update current date
    function updateDate() {
        if (!currentDate) return;

        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };

        currentDate.textContent = now.toLocaleDateString('en-US', options);
    }

    // Toggle sidebar (mobile)
    function toggleSidebar() {
        if (sidebar) {
            sidebar.classList.toggle('active');
        }
    }

    // Show specific section
    function showSection(sectionId) {
        // Hide all sections
        if (overviewSection) overviewSection.style.display = 'none';
        if (todosSection) todosSection.style.display = 'none';
        if (expensesSection) expensesSection.style.display = 'none';
        if (habitsSection) habitsSection.style.display = 'none';

        // Show requested section
        if (sectionId === 'overview' && overviewSection) {
            overviewSection.style.display = 'block';
        } else if (sectionId === 'todos' && todosSection) {
            todosSection.style.display = 'block';
        } else if (sectionId === 'expenses' && expensesSection) {
            expensesSection.style.display = 'block';
        } else if (sectionId === 'habits' && habitsSection) {
            habitsSection.style.display = 'block';
        }
    }

    // Handle navigation
    function handleNavigation() {
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Update active state
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                // Get section ID from href
                const targetId = link.getAttribute('href').substring(1);
                showSection(targetId);

                // Close sidebar on mobile
                if (window.innerWidth <= 768) {
                    toggleSidebar();
                }
            });
        });

        // Handle summary card links
        const summaryLinks = document.querySelectorAll('.summary-link');
        summaryLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);

                // Update nav link active state
                navLinks.forEach(l => {
                    const linkId = l.getAttribute('href').substring(1);
                    l.classList.toggle('active', linkId === targetId);
                });

                showSection(targetId);
            });
        });
    }

    // Attach event listeners
    function attachEventListeners() {
        // Sidebar toggle
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', toggleSidebar);
        }

        // Close sidebar when clicking outside (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                if (sidebar && sidebar.classList.contains('active')) {
                    if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                        toggleSidebar();
                    }
                }
            }
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && sidebar) {
                sidebar.classList.remove('active');
            }
        });
    }

    // Add page load animation
    function addLoadAnimation() {
        document.body.style.opacity = '0';
        setTimeout(() => {
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '1';
        }, 100);
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            init();
            addLoadAnimation();
        });
    } else {
        init();
        addLoadAnimation();
    }

    // Export for use in other modules
    window.MainApp = {
        updateGreeting,
        updateDate,
        toggleSidebar,
        showSection
    };
})();
