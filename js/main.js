// Main application controller
// Handles navigation, initialization, and global state

import { userAPI } from './api.js';
import { initQuiz } from './quiz.js';
import { initProblems } from './problems.js';
import { initFacts } from './facts.js';

// Global state
let currentUser = null;
let currentSection = 'quiz';

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    console.log('SQL Mastery Platform - Initializing...');
    
    try {
        // Initialize user (with error handling)
        await initializeUser();
        
        // Setup navigation
        setupNavigation();
        console.log('Navigation setup complete');
        
        // Initialize sections (these should work even if API fails)
        try {
            initQuiz();
            console.log('Quiz module initialized');
        } catch (error) {
            console.error('Error initializing quiz:', error);
        }
        
        try {
            initProblems();
            console.log('Problems module initialized');
        } catch (error) {
            console.error('Error initializing problems:', error);
        }
        
        try {
            initFacts();
            console.log('Facts module initialized');
        } catch (error) {
            console.error('Error initializing facts:', error);
        }
        
        // Load initial section
        showSection('quiz');
        
        console.log('Application initialized successfully!');
        console.log('All buttons should now be functional. Check console for any errors.');
    } catch (error) {
        console.error('Critical error during initialization:', error);
        alert('There was an error initializing the application. Please refresh the page.');
    }
});

// Initialize or get user
async function initializeUser() {
    try {
        // Try to get username from localStorage
        const username = localStorage.getItem('sqlmastery_username') || 'user_' + Date.now();
        localStorage.setItem('sqlmastery_username', username);
        
        // Get or create user
        const user = await userAPI.getOrCreateUser(username);
        currentUser = user;
        
        // Update streak display
        updateStreakDisplay(user.current_streak || 0);
        
        // Load user stats
        await loadUserStats();
        
        console.log('User initialized:', user);
    } catch (error) {
        console.error('Error initializing user:', error);
        // Fallback to local storage only
        currentUser = {
            id: localStorage.getItem('sqlmastery_userid') || 'local_user',
            username: localStorage.getItem('sqlmastery_username') || 'Guest',
            current_streak: parseInt(localStorage.getItem('sqlmastery_streak') || '0')
        };
        updateStreakDisplay(currentUser.current_streak);
    }
}

// Load user statistics
async function loadUserStats() {
    if (!currentUser || !currentUser.id) return;
    
    try {
        const stats = await userAPI.getUserStats(currentUser.id);
        
        // Update UI elements
        const totalQuizzesEl = document.getElementById('total-quizzes');
        const accuracyEl = document.getElementById('accuracy');
        
        if (totalQuizzesEl) {
            totalQuizzesEl.textContent = stats.total_quizzes || 0;
        }
        
        if (accuracyEl) {
            const accuracy = stats.accuracy_percentage || 0;
            accuracyEl.textContent = `${accuracy.toFixed(1)}%`;
        }
        
        // Update streak details
        const currentStreakEl = document.getElementById('current-streak');
        if (currentStreakEl) {
            currentStreakEl.textContent = stats.current_streak || 0;
        }
        
        // Update streak progress (assuming 30 days max)
        const progressBar = document.getElementById('streak-progress');
        if (progressBar) {
            const progress = Math.min((stats.current_streak / 30) * 100, 100);
            progressBar.style.width = `${progress}%`;
        }
    } catch (error) {
        console.error('Error loading user stats:', error);
    }
}

// Setup navigation
function setupNavigation() {
    // Use event delegation for more reliable button handling
    document.addEventListener('click', (e) => {
        // Handle navigation links (including clicks on text or icons inside)
        let link = e.target.closest('.nav-link');
        if (!link) {
            // If clicking on text node or icon, find parent link
            const parent = e.target.parentElement;
            if (parent && parent.classList.contains('nav-link')) {
                link = parent;
            }
        }
        
        if (link) {
            e.preventDefault();
            e.stopPropagation();
            const section = link.getAttribute('data-section');
            if (section) {
                console.log('Navigating to section:', section, 'Clicked element:', e.target);
                showSection(section);
            }
        }
    });
    
    // Also set up direct listeners as backup
    const navLinks = document.querySelectorAll('.nav-link');
    console.log('Found navigation links:', navLinks.length);
    
    if (navLinks.length === 0) {
        console.error('No navigation links found! Check HTML structure.');
    }
    
    navLinks.forEach((link, index) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const section = link.getAttribute('data-section');
            console.log('Nav link clicked (direct):', section, 'Index:', index);
            if (section) {
                showSection(section);
            }
        });
        console.log(`Navigation link ${index} listener attached for:`, link.getAttribute('data-section'));
    });
}

// Show specific section
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionName) {
            link.classList.add('active');
        }
    });
    
    currentSection = sectionName;
}

// Update streak display in navbar
function updateStreakDisplay(streak) {
    const streakCountEl = document.getElementById('streak-count');
    if (streakCountEl) {
        streakCountEl.textContent = streak;
    }
    
    // Save to localStorage
    localStorage.setItem('sqlmastery_streak', streak.toString());
}

// Export current user for use in other modules
export function getCurrentUser() {
    return currentUser;
}

// Export function to update streak
export function updateStreak(newStreak) {
    if (currentUser) {
        currentUser.current_streak = newStreak;
    }
    updateStreakDisplay(newStreak);
}

// Export function to reload stats
export async function reloadStats() {
    await loadUserStats();
}

// Test function to verify buttons are working (can be called from console)
window.testButtons = function() {
    console.log('=== Button Test ===');
    console.log('Navigation links:', document.querySelectorAll('.nav-link').length);
    console.log('Generate question button:', document.getElementById('generate-question') ? 'Found' : 'NOT FOUND');
    console.log('Submit answer button:', document.getElementById('submit-answer') ? 'Found' : 'NOT FOUND');
    console.log('Filter buttons:', document.querySelectorAll('.filter-btn').length);
    console.log('Prev fact button:', document.getElementById('prev-fact') ? 'Found' : 'NOT FOUND');
    console.log('Next fact button:', document.getElementById('next-fact') ? 'Found' : 'NOT FOUND');
    
    // Test navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const section = link.getAttribute('data-section');
        console.log(`Nav link "${section}":`, link);
    });
    
    return {
        navLinks: navLinks.length,
        generateBtn: document.getElementById('generate-question'),
        submitBtn: document.getElementById('submit-answer'),
        filterBtns: document.querySelectorAll('.filter-btn').length
    };
};

