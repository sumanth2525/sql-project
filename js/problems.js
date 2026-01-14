// Problems section functionality
// Handles practice problems, filtering, and solutions

import { problemsAPI } from './api.js';
import { getCurrentUser } from './main.js';

let allProblems = [];
let currentFilter = 'all';
let currentProblem = null;

// Initialize problems section
export function initProblems() {
    console.log('Initializing problems module...');
    
    // Setup event listeners
    setupProblemsListeners();
    
    // Also use event delegation as backup
    setupEventDelegation();
    
    // Load problems
    loadProblems();
}

// Event delegation for problems buttons (backup method)
function setupEventDelegation() {
    // Use event delegation on the problems container
    const problemsContainer = document.querySelector('.problems-container');
    if (problemsContainer) {
        problemsContainer.addEventListener('click', (e) => {
            // Handle clicks on buttons or icons inside buttons
            let button = e.target.closest('button');
            if (!button) {
                const icon = e.target.closest('i');
                if (icon) {
                    button = icon.closest('button');
                }
            }
            
            if (!button) return;
            
            const id = button.id;
            const classList = button.classList;
            console.log('Button clicked via delegation:', id, 'Classes:', classList);
            
            e.preventDefault();
            e.stopPropagation();
            
            // Handle filter buttons
            if (classList.contains('filter-btn')) {
                const difficulty = button.getAttribute('data-difficulty');
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                button.classList.add('active');
                filterProblems(difficulty);
                return;
            }
            
            // Handle other buttons
            switch(id) {
                case 'submit-problem':
                    handleSubmitSolution();
                    break;
                case 'show-solution':
                    showSolution();
                    break;
            }
        });
        
        // Handle close modal (works for X button)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('close-modal') || e.target.closest('.close-modal')) {
                e.preventDefault();
                e.stopPropagation();
                closeProblemModal();
            }
        });
        
        console.log('Event delegation set up for problems container');
    } else {
        console.error('Problems container not found for event delegation!');
    }
}

// Setup problems event listeners
function setupProblemsListeners() {
    try {
        // Difficulty filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        if (filterButtons.length > 0) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    // Update active state
                    filterButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    
                    // Filter problems
                    const difficulty = btn.getAttribute('data-difficulty');
                    filterProblems(difficulty);
                });
            });
            console.log('Filter buttons listeners attached:', filterButtons.length);
        } else {
            console.warn('Filter buttons not found');
        }
        
        // Modal close button
        const closeModal = document.querySelector('.close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', (e) => {
                e.preventDefault();
                closeProblemModal();
            });
            console.log('Close modal button listener attached');
        } else {
            console.warn('Close modal button not found');
        }
        
        // Submit solution button
        const submitBtn = document.getElementById('submit-problem');
        if (submitBtn) {
            submitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                handleSubmitSolution();
            });
            console.log('Submit problem button listener attached');
        } else {
            console.warn('Submit problem button not found');
        }
        
        // Show solution button
        const showSolutionBtn = document.getElementById('show-solution');
        if (showSolutionBtn) {
            showSolutionBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showSolution();
            });
            console.log('Show solution button listener attached');
        } else {
            console.warn('Show solution button not found');
        }
        
        // Close modal on outside click
        const modal = document.getElementById('problem-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeProblemModal();
                }
            });
        }
    } catch (error) {
        console.error('Error setting up problems listeners:', error);
    }
}

// Load all problems
async function loadProblems() {
    try {
        const problems = await problemsAPI.getProblems();
        allProblems = problems;
        displayProblems(problems);
    } catch (error) {
        console.error('Error loading problems:', error);
        // Use fallback problems if API fails
        allProblems = [
            {
                id: 1,
                question_text: "Write a SQL query to select all columns from a table named 'users'.",
                sql_query: "SELECT * FROM users;",
                difficulty: "beginner",
                category: "basics",
                points: 10
            },
            {
                id: 2,
                question_text: "Write a SQL query to filter users where age is greater than 25.",
                sql_query: "SELECT * FROM users WHERE age > 25;",
                difficulty: "beginner",
                category: "filtering",
                points: 10
            }
        ];
        displayProblems(allProblems);
        showError('Using offline mode. Server connection failed.');
    }
}

// Display problems in grid
function displayProblems(problems) {
    const grid = document.getElementById('problems-grid');
    if (!grid) return;
    
    if (problems.length === 0) {
        grid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; color: var(--text-muted);">No problems available.</p>';
        return;
    }
    
    grid.innerHTML = problems.map(problem => `
        <div class="problem-card" data-problem-id="${problem.id}">
            <div class="problem-card-header">
                <span class="difficulty-badge ${problem.difficulty}">
                    ${problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                </span>
                <span class="points-badge">${problem.points || 10} pts</span>
            </div>
            <h3 class="problem-title">${problem.question_text}</h3>
            <p class="problem-description">
                ${problem.category ? `<strong>Category:</strong> ${problem.category.replace('_', ' ')}` : ''}
            </p>
        </div>
    `).join('');
    
    // Add click listeners to problem cards
    grid.querySelectorAll('.problem-card').forEach(card => {
        card.addEventListener('click', () => {
            const problemId = parseInt(card.getAttribute('data-problem-id'));
            openProblemModal(problemId);
        });
    });
}

// Filter problems by difficulty
function filterProblems(difficulty) {
    currentFilter = difficulty;
    
    let filtered = allProblems;
    if (difficulty !== 'all') {
        filtered = allProblems.filter(p => p.difficulty === difficulty);
    }
    
    displayProblems(filtered);
}

// Open problem modal
async function openProblemModal(problemId) {
    try {
        const problem = await problemsAPI.getProblem(problemId);
        currentProblem = problem;
        
        const modal = document.getElementById('problem-modal');
        if (!modal) return;
        
        // Populate modal
        const questionEl = document.getElementById('modal-question');
        const difficultyEl = document.getElementById('modal-difficulty');
        const pointsEl = document.getElementById('modal-points');
        const editor = document.getElementById('modal-sql-editor');
        const solutionBox = document.getElementById('solution-box');
        
        if (questionEl) {
            questionEl.textContent = problem.question_text;
        }
        
        if (difficultyEl) {
            difficultyEl.textContent = problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1);
            difficultyEl.className = `difficulty-badge ${problem.difficulty}`;
        }
        
        if (pointsEl) {
            pointsEl.textContent = `${problem.points || 10} pts`;
        }
        
        if (editor) {
            editor.value = '';
        }
        
        if (solutionBox) {
            solutionBox.classList.add('hidden');
            solutionBox.innerHTML = '';
        }
        
        // Show modal
        modal.classList.remove('hidden');
        
        // Focus editor
        if (editor) {
            setTimeout(() => editor.focus(), 100);
        }
        
    } catch (error) {
        console.error('Error opening problem:', error);
        showError('Failed to load problem. Please try again.');
    }
}

// Close problem modal
function closeProblemModal() {
    const modal = document.getElementById('problem-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    currentProblem = null;
}

// Make functions globally available
window.handleSubmitSolution = handleSubmitSolution;
window.showSolution = showSolution;
window.filterProblems = filterProblems;
window.closeProblemModal = closeProblemModal;

// Handle solution submission
async function handleSubmitSolution() {
    const editor = document.getElementById('modal-sql-editor');
    if (!editor || !editor.value.trim()) {
        showError('Please write a SQL query before submitting.');
        return;
    }
    
    if (!currentProblem) {
        showError('No problem loaded.');
        return;
    }
    
    try {
        const user = getCurrentUser();
        const solution = editor.value.trim();
        
        // Submit solution
        const response = await problemsAPI.submitSolution(
            user.id,
            currentProblem.id,
            solution
        );
        
        // Show result
        if (response.is_correct) {
            showSuccess('Correct! Great job!');
        } else {
            showError('Not quite right. Try again or view the solution.');
        }
        
    } catch (error) {
        console.error('Error submitting solution:', error);
        showError('Failed to submit solution. Please try again.');
    }
}

// Show solution
function showSolution() {
    if (!currentProblem) {
        showError('No problem loaded.');
        return;
    }
    
    const solutionBox = document.getElementById('solution-box');
    if (!solutionBox) return;
    
    // Show solution
    solutionBox.classList.remove('hidden');
    solutionBox.innerHTML = `
        <h4 style="margin-bottom: 1rem; color: var(--success-color);">
            <i class="fas fa-check-circle"></i> Solution
        </h4>
        <pre style="background: var(--bg-secondary); padding: 1rem; border-radius: 0.5rem; overflow-x: auto; margin-bottom: 1rem;"><code>${currentProblem.sql_query}</code></pre>
        ${currentProblem.explanation ? `<p><strong>Explanation:</strong> ${currentProblem.explanation}</p>` : ''}
    `;
}

// Show success message
function showSuccess(message) {
    // Create temporary success notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        z-index: 5000;
        box-shadow: var(--shadow-lg);
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Show error message
function showError(message) {
    console.error('Problems Error:', message);
    // Create a better error notification
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--error-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        z-index: 5000;
        box-shadow: var(--shadow-lg);
        max-width: 300px;
    `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

