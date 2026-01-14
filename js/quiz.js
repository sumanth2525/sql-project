// Quiz functionality module
// Handles daily quiz, streak tracking, and question generation

import { quizAPI, userAPI } from './api.js';
import { getCurrentUser, updateStreak, reloadStats } from './main.js';

let currentQuestion = null;
let quizStartTime = null;
let questionHistory = [];

// Initialize quiz section
export function initQuiz() {
    console.log('Initializing quiz module...');
    
    // Setup event listeners
    setupQuizListeners();
    
    // Also use event delegation as backup for buttons
    setupEventDelegation();
    
    // Load daily question
    loadDailyQuestion();
}

// Event delegation for quiz buttons (backup method)
function setupEventDelegation() {
    // Use event delegation on the quiz container
    const quizContainer = document.querySelector('.quiz-container');
    if (quizContainer) {
        quizContainer.addEventListener('click', (e) => {
            // Handle clicks on buttons or icons inside buttons
            let button = e.target.closest('button');
            if (!button) {
                // If clicking on an icon, find the parent button
                const icon = e.target.closest('i');
                if (icon) {
                    button = icon.closest('button');
                }
            }
            
            if (!button || !button.id) return;
            
            const id = button.id;
            console.log('Button clicked via delegation:', id, 'Target:', e.target);
            
            e.preventDefault();
            e.stopPropagation();
            
            switch(id) {
                case 'submit-answer':
                    handleSubmitAnswer();
                    break;
                case 'next-question':
                    hideResult();
                    loadDailyQuestion();
                    break;
                case 'hint-btn':
                    showHint();
                    break;
                case 'format-btn':
                    formatSQL();
                    break;
                case 'clear-btn':
                    clearEditor();
                    break;
                case 'generate-question':
                    generateAIQuestion();
                    break;
            }
        });
        console.log('Event delegation set up for quiz container');
    } else {
        console.error('Quiz container not found for event delegation!');
    }
}

// Setup quiz event listeners
function setupQuizListeners() {
    try {
        // Submit answer button
        const submitBtn = document.getElementById('submit-answer');
        if (submitBtn) {
            submitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                handleSubmitAnswer();
            });
            console.log('Submit button listener attached');
        } else {
            console.warn('Submit button not found');
        }
        
        // Next question button
        const nextBtn = document.getElementById('next-question');
        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                hideResult();
                loadDailyQuestion();
            });
            console.log('Next question button listener attached');
        } else {
            console.warn('Next question button not found');
        }
        
        // Hint button
        const hintBtn = document.getElementById('hint-btn');
        if (hintBtn) {
            hintBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showHint();
            });
            console.log('Hint button listener attached');
        } else {
            console.warn('Hint button not found');
        }
        
        // Format button
        const formatBtn = document.getElementById('format-btn');
        if (formatBtn) {
            formatBtn.addEventListener('click', (e) => {
                e.preventDefault();
                formatSQL();
            });
            console.log('Format button listener attached');
        } else {
            console.warn('Format button not found');
        }
        
        // Clear button
        const clearBtn = document.getElementById('clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', (e) => {
                e.preventDefault();
                clearEditor();
            });
            console.log('Clear button listener attached');
        } else {
            console.warn('Clear button not found');
        }
        
        // Generate AI question button
        const generateBtn = document.getElementById('generate-question');
        if (generateBtn) {
            generateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                generateAIQuestion();
            });
            console.log('Generate button listener attached');
        } else {
            console.warn('Generate button not found');
        }
        
        // Allow Enter+Ctrl/Cmd to submit
        const editor = document.getElementById('sql-editor');
        if (editor) {
            editor.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleSubmitAnswer();
                }
            });
        }
    } catch (error) {
        console.error('Error setting up quiz listeners:', error);
    }
}

// Load daily quiz question
async function loadDailyQuestion() {
    try {
        const user = getCurrentUser();
        if (!user) {
            console.error('No user found, using fallback');
            // Use fallback question
            currentQuestion = {
                id: 1,
                question_text: "Write a SQL query to select all columns from a table named 'users'.",
                sql_query: "SELECT * FROM users;",
                difficulty: "beginner",
                explanation: "SELECT is used to retrieve data from database tables.",
                points: 10
            };
            displayQuestion(currentQuestion);
            quizStartTime = Date.now();
            hideResult();
            return;
        }
        
        // Show loading state
        const quizCard = document.getElementById('quiz-card');
        if (quizCard) {
            quizCard.style.opacity = '0.6';
        }
        
        // Get daily question from API
        const response = await quizAPI.getDailyQuestion(user.id);
        currentQuestion = response.question;
        
        // Reset quiz state
        quizStartTime = Date.now();
        const editor = document.getElementById('sql-editor');
        if (editor) {
            editor.value = '';
        }
        
        // Display question
        displayQuestion(currentQuestion);
        
        // Restore card opacity
        if (quizCard) {
            quizCard.style.opacity = '1';
        }
        
        // Hide result card if visible
        hideResult();
        
    } catch (error) {
        console.error('Error loading daily question:', error);
        // Use fallback question if API fails
        currentQuestion = {
            id: 1,
            question_text: "Write a SQL query to select all columns from a table named 'users'.",
            sql_query: "SELECT * FROM users;",
            difficulty: "beginner",
            explanation: "SELECT is used to retrieve data from database tables.",
            points: 10
        };
        displayQuestion(currentQuestion);
        quizStartTime = Date.now();
        hideResult();
        showError('Using offline mode. Server connection failed.');
    }
}

// Display question in UI
function displayQuestion(question) {
    // Update question text
    const questionTextEl = document.getElementById('question-text');
    if (questionTextEl) {
        questionTextEl.textContent = question.question_text;
    }
    
    // Update difficulty badge
    const difficultyBadge = document.getElementById('question-difficulty');
    if (difficultyBadge) {
        difficultyBadge.textContent = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
        difficultyBadge.className = `difficulty-badge ${question.difficulty}`;
    }
    
    // Update points badge
    const pointsBadge = document.getElementById('question-points');
    if (pointsBadge) {
        pointsBadge.textContent = `${question.points || 10} pts`;
    }
}

// Handle answer submission
async function handleSubmitAnswer() {
    const editor = document.getElementById('sql-editor');
    if (!editor || !editor.value.trim()) {
        showError('Please write a SQL query before submitting.');
        return;
    }
    
    if (!currentQuestion) {
        showError('No question loaded.');
        return;
    }
    
    try {
        const user = getCurrentUser();
        const userAnswer = editor.value.trim();
        const timeTaken = Math.floor((Date.now() - quizStartTime) / 1000);
        
        // Submit answer
        const response = await quizAPI.submitAnswer(
            user.id,
            currentQuestion.id,
            userAnswer,
            timeTaken
        );
        
        // Show result
        showResult(response.is_correct, response.explanation || currentQuestion.explanation);
        
        // Update streak if correct
        if (response.is_correct) {
            await handleCorrectAnswer();
        }
        
        // Reload stats
        await reloadStats();
        
    } catch (error) {
        console.error('Error submitting answer:', error);
        showError('Failed to submit answer. Please try again.');
    }
}

// Handle correct answer (update streak)
async function handleCorrectAnswer() {
    try {
        const user = getCurrentUser();
        if (!user) return;
        
        // Check if this is a new day
        const lastQuizDate = localStorage.getItem('sqlmastery_lastquiz');
        const today = new Date().toDateString();
        
        if (lastQuizDate !== today) {
            // Update streak via API
            const response = await userAPI.updateStreak(user.id);
            
            // Update local state
            const newStreak = response.current_streak || (user.current_streak || 0) + 1;
            updateStreak(newStreak);
            
            // Update last quiz date
            localStorage.setItem('sqlmastery_lastquiz', today);
            
            // Show streak celebration if streak increased
            if (newStreak > (user.current_streak || 0)) {
                celebrateStreak(newStreak);
            }
        }
    } catch (error) {
        console.error('Error updating streak:', error);
        // Fallback to local storage
        const currentStreak = parseInt(localStorage.getItem('sqlmastery_streak') || '0');
        const today = new Date().toDateString();
        const lastQuizDate = localStorage.getItem('sqlmastery_lastquiz');
        
        if (lastQuizDate !== today) {
            const newStreak = currentStreak + 1;
            updateStreak(newStreak);
            localStorage.setItem('sqlmastery_lastquiz', today);
        }
    }
}

// Show result
function showResult(isCorrect, explanation) {
    const resultCard = document.getElementById('result-card');
    const resultIcon = document.getElementById('result-icon');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const explanationBox = document.getElementById('explanation-box');
    
    if (!resultCard) return;
    
    // Hide quiz card
    const quizCard = document.getElementById('quiz-card');
    if (quizCard) {
        quizCard.classList.add('hidden');
    }
    
    // Show result card
    resultCard.classList.remove('hidden');
    
    // Set result content
    if (resultIcon) {
        resultIcon.className = `result-icon ${isCorrect ? 'success' : 'error'}`;
        resultIcon.innerHTML = isCorrect 
            ? '<i class="fas fa-check-circle"></i>'
            : '<i class="fas fa-times-circle"></i>';
    }
    
    if (resultTitle) {
        resultTitle.textContent = isCorrect ? 'Correct!' : 'Incorrect';
        resultTitle.style.color = isCorrect ? 'var(--success-color)' : 'var(--error-color)';
    }
    
    if (resultMessage) {
        resultMessage.textContent = isCorrect 
            ? 'Great job! You got it right!'
            : 'Not quite right. Check the explanation below.';
    }
    
    if (explanationBox && explanation) {
        explanationBox.innerHTML = `<strong>Explanation:</strong><br>${explanation}`;
    }
}

// Hide result and show quiz card
function hideResult() {
    const resultCard = document.getElementById('result-card');
    const quizCard = document.getElementById('quiz-card');
    
    if (resultCard) {
        resultCard.classList.add('hidden');
    }
    
    if (quizCard) {
        quizCard.classList.remove('hidden');
    }
}

// Show hint
function showHint() {
    if (!currentQuestion) {
        showError('No question loaded.');
        return;
    }
    
    // Show a hint based on the question
    const hint = generateHint(currentQuestion);
    alert(hint);
}

// Generate hint based on question
function generateHint(question) {
    const category = question.category || '';
    const difficulty = question.difficulty || '';
    
    if (category.includes('join')) {
        return 'Hint: You might need to combine data from multiple tables using JOIN.';
    } else if (category.includes('aggregation')) {
        return 'Hint: Consider using aggregate functions like COUNT, SUM, AVG, or GROUP BY.';
    } else if (category.includes('filter')) {
        return 'Hint: Use WHERE clause to filter rows based on conditions.';
    } else if (category.includes('window')) {
        return 'Hint: Window functions like RANK() or ROW_NUMBER() might be useful here.';
    }
    
    return 'Hint: Read the question carefully and think about what SQL keywords might be needed.';
}

// Format SQL code
function formatSQL() {
    const editor = document.getElementById('sql-editor');
    if (!editor) return;
    
    let sql = editor.value.trim();
    if (!sql) return;
    
    // Basic SQL formatting
    sql = sql
        .replace(/\s+/g, ' ')
        .replace(/\s*,\s*/g, ', ')
        .replace(/\s*\(\s*/g, ' (')
        .replace(/\s*\)\s*/g, ') ')
        .replace(/\bSELECT\b/gi, '\nSELECT')
        .replace(/\bFROM\b/gi, '\nFROM')
        .replace(/\bWHERE\b/gi, '\nWHERE')
        .replace(/\bJOIN\b/gi, '\nJOIN')
        .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
        .replace(/\bORDER BY\b/gi, '\nORDER BY')
        .replace(/\bHAVING\b/gi, '\nHAVING');
    
    editor.value = sql.trim();
}

// Clear editor
function clearEditor() {
    const editor = document.getElementById('sql-editor');
    if (editor) {
        editor.value = '';
        editor.focus();
    }
}

// Make function globally available for button-fix.js
window.generateAIQuestion = generateAIQuestion;
window.handleSubmitAnswer = handleSubmitAnswer;
window.loadDailyQuestion = loadDailyQuestion;
window.showHint = showHint;
window.formatSQL = formatSQL;
window.clearEditor = clearEditor;

// Generate AI question
async function generateAIQuestion() {
    console.log('Generate AI question button clicked');
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.classList.remove('hidden');
    }
    
    try {
        const user = getCurrentUser();
        const difficulty = determineDifficulty();
        console.log('Generating question with difficulty:', difficulty);
        
        // Try to generate question via API
        try {
            const response = await quizAPI.generateQuestion(difficulty, user?.id || 'local_user');
            
            // Set as current question
            currentQuestion = response.question;
            quizStartTime = Date.now();
            
            // Display question
            displayQuestion(currentQuestion);
            
            // Clear editor
            clearEditor();
            hideResult();
            
            console.log('AI question generated successfully');
        } catch (apiError) {
            console.warn('API generation failed, using template fallback:', apiError);
            // Fallback to template-based generation
            const fallbackQuestion = generateFallbackQuestion(difficulty);
            currentQuestion = fallbackQuestion;
            quizStartTime = Date.now();
            
            displayQuestion(currentQuestion);
            clearEditor();
            hideResult();
            
            showError('Using offline question generator. Server connection failed.');
        }
        
    } catch (error) {
        console.error('Error generating AI question:', error);
        // Use fallback even on error
        const difficulty = determineDifficulty();
        const fallbackQuestion = generateFallbackQuestion(difficulty);
        currentQuestion = fallbackQuestion;
        quizStartTime = Date.now();
        displayQuestion(currentQuestion);
        clearEditor();
        hideResult();
        showError('Generated question using offline mode.');
    } finally {
        if (loadingOverlay) {
            loadingOverlay.classList.add('hidden');
        }
    }
}

// Generate fallback question using templates
function generateFallbackQuestion(difficulty) {
    const templates = {
        beginner: [
            {
                question_text: "Write a SQL query to select all columns from a table named 'employees'.",
                sql_query: "SELECT * FROM employees;",
                difficulty: "beginner",
                explanation: "SELECT * retrieves all columns from the specified table.",
                points: 10
            },
            {
                question_text: "Write a SQL query to select only the 'name' and 'email' columns from the 'users' table.",
                sql_query: "SELECT name, email FROM users;",
                difficulty: "beginner",
                explanation: "You can specify specific columns after SELECT instead of using *.",
                points: 10
            }
        ],
        intermediate: [
            {
                question_text: "Write a SQL query to join 'employees' and 'departments' tables on the department_id column.",
                sql_query: "SELECT * FROM employees e INNER JOIN departments d ON e.department_id = d.id;",
                difficulty: "intermediate",
                explanation: "INNER JOIN combines rows from two tables based on a matching condition.",
                points: 20
            },
            {
                question_text: "Write a SQL query to count employees grouped by department.",
                sql_query: "SELECT department, COUNT(*) as employee_count FROM employees GROUP BY department;",
                difficulty: "intermediate",
                explanation: "GROUP BY groups rows with the same values, COUNT(*) counts rows in each group.",
                points: 20
            }
        ],
        advanced: [
            {
                question_text: "Write a SQL query using a window function to rank employees by salary within each department.",
                sql_query: "SELECT name, department, salary, RANK() OVER (PARTITION BY department ORDER BY salary DESC) as rank FROM employees;",
                difficulty: "advanced",
                explanation: "Window functions perform calculations across a set of rows. RANK() assigns ranks with gaps for ties.",
                points: 30
            }
        ]
    };
    
    const questions = templates[difficulty] || templates.beginner;
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    
    return {
        id: Date.now(), // Temporary ID
        ...randomQuestion
    };
}

// Determine difficulty based on user stats
function determineDifficulty() {
    const streak = parseInt(localStorage.getItem('sqlmastery_streak') || '0');
    const totalQuizzes = parseInt(localStorage.getItem('sqlmastery_totalquizzes') || '0');
    
    if (streak < 3 || totalQuizzes < 5) {
        return 'beginner';
    } else if (streak < 10 || totalQuizzes < 20) {
        return 'intermediate';
    } else {
        return 'advanced';
    }
}

// Celebrate streak milestone
function celebrateStreak(streak) {
    // Show celebration animation
    const celebration = document.createElement('div');
    celebration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--bg-card);
        padding: 2rem;
        border-radius: 1rem;
        z-index: 4000;
        text-align: center;
        border: 2px solid var(--success-color);
    `;
    celebration.innerHTML = `
        <h2 style="color: var(--success-color); margin-bottom: 1rem;">
            🔥 ${streak} Day Streak! 🔥
        </h2>
        <p>Keep up the amazing work!</p>
    `;
    
    document.body.appendChild(celebration);
    
    setTimeout(() => {
        celebration.remove();
    }, 3000);
}

// Show error message
function showError(message) {
    console.error('Quiz Error:', message);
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

