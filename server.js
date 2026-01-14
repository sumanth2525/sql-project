// Express server for SQL Mastery Platform
// Handles API endpoints for quiz, problems, and user management

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { generateQuestion } = require('./ml/ml-generator');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files

// Database connection
const dbPath = path.join(__dirname, 'database', 'sqlmastery.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
    }
});

// Helper function to run database queries
function dbRun(query, params = []) {
    return new Promise((resolve, reject) => {
        db.run(query, params, function(err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

function dbGet(query, params = []) {
    return new Promise((resolve, reject) => {
        db.get(query, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function dbAll(query, params = []) {
    return new Promise((resolve, reject) => {
        db.all(query, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// ===== API Routes =====

// Root route - serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ===== User Routes =====

// Get or create user
app.post('/api/user', async (req, res) => {
    try {
        const { username } = req.body;
        
        // Check if user exists
        let user = await dbGet('SELECT * FROM users WHERE username = ?', [username]);
        
        if (!user) {
            // Create new user
            const result = await dbRun(
                'INSERT INTO users (username, current_streak, longest_streak, last_quiz_date) VALUES (?, 0, 0, ?)',
                [username, null]
            );
            user = await dbGet('SELECT * FROM users WHERE id = ?', [result.lastID]);
        }
        
        res.json(user);
    } catch (error) {
        console.error('Error in /api/user:', error);
        res.status(500).json({ error: 'Failed to get or create user' });
    }
});

// Get user stats
app.get('/api/user/:id/stats', async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Get user
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Get quiz statistics
        const attempts = await dbAll(
            'SELECT is_correct FROM quiz_attempts WHERE user_id = ?',
            [userId]
        );
        
        const totalQuizzes = attempts.length;
        const correctAnswers = attempts.filter(a => a.is_correct === 1).length;
        const accuracy = totalQuizzes > 0 ? (correctAnswers / totalQuizzes) * 100 : 0;
        
        res.json({
            ...user,
            total_quizzes: totalQuizzes,
            correct_answers: correctAnswers,
            accuracy_percentage: accuracy
        });
    } catch (error) {
        console.error('Error in /api/user/:id/stats:', error);
        res.status(500).json({ error: 'Failed to get user stats' });
    }
});

// Update streak
app.post('/api/user/:id/streak', async (req, res) => {
    try {
        const userId = req.params.id;
        const today = new Date().toISOString().split('T')[0];
        
        // Get user
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Check if already updated today
        if (user.last_quiz_date === today) {
            return res.json(user);
        }
        
        // Calculate new streak
        let newStreak = 1;
        if (user.last_quiz_date) {
            const lastDate = new Date(user.last_quiz_date);
            const todayDate = new Date(today);
            const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                // Consecutive day
                newStreak = (user.current_streak || 0) + 1;
            } else if (diffDays > 1) {
                // Streak broken
                newStreak = 1;
            }
        }
        
        // Update longest streak if needed
        const longestStreak = Math.max(user.longest_streak || 0, newStreak);
        
        // Update user
        await dbRun(
            'UPDATE users SET current_streak = ?, longest_streak = ?, last_quiz_date = ? WHERE id = ?',
            [newStreak, longestStreak, today, userId]
        );
        
        const updatedUser = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        res.json(updatedUser);
    } catch (error) {
        console.error('Error in /api/user/:id/streak:', error);
        res.status(500).json({ error: 'Failed to update streak' });
    }
});

// ===== Quiz Routes =====

// Get daily quiz question (generates new question on demand)
app.get('/api/quiz/daily/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        // Get user stats to determine difficulty
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        const attempts = await dbAll(
            'SELECT is_correct FROM quiz_attempts WHERE user_id = ? ORDER BY attempt_date DESC LIMIT 10',
            [userId]
        );
        
        // Determine difficulty based on recent performance
        let difficulty = 'beginner';
        if (attempts.length >= 5) {
            const recentCorrect = attempts.filter(a => a.is_correct === 1).length;
            const accuracy = recentCorrect / attempts.length;
            
            if (accuracy >= 0.8) {
                difficulty = 'advanced';
            } else if (accuracy >= 0.5) {
                difficulty = 'intermediate';
            }
        }
        
        // Generate a NEW question on demand using ML
        const generatedQuestion = await generateQuestion(difficulty);
        
        // Save generated question to database for tracking
        const result = await dbRun(
            'INSERT INTO questions (question_text, sql_query, difficulty, category, explanation, points, is_generated) VALUES (?, ?, ?, ?, ?, ?, 1)',
            [
                generatedQuestion.question_text,
                generatedQuestion.sql_query,
                generatedQuestion.difficulty,
                generatedQuestion.category || 'general',
                generatedQuestion.explanation || 'Generated question',
                generatedQuestion.points || 15
            ]
        );
        
        const savedQuestion = await dbGet('SELECT * FROM questions WHERE id = ?', [result.lastID]);
        
        res.json({ question: savedQuestion });
    } catch (error) {
        console.error('Error in /api/quiz/daily/:userId:', error);
        res.status(500).json({ error: 'Failed to get daily question' });
    }
});

// Submit quiz answer
app.post('/api/quiz/submit', async (req, res) => {
    try {
        const { userId, questionId, answer, timeTaken } = req.body;
        
        // Get question
        const question = await dbGet('SELECT * FROM questions WHERE id = ?', [questionId]);
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }
        
        // Simple answer validation (normalize and compare)
        const normalizedAnswer = answer.trim().toLowerCase().replace(/\s+/g, ' ');
        const normalizedCorrect = question.sql_query.trim().toLowerCase().replace(/\s+/g, ' ');
        
        // More sophisticated comparison could be added here
        const isCorrect = normalizedAnswer === normalizedCorrect || 
                         normalizedAnswer.includes(normalizedCorrect.split(' ')[0]); // Basic check
        
        // Record attempt
        await dbRun(
            'INSERT INTO quiz_attempts (user_id, question_id, is_correct, time_taken) VALUES (?, ?, ?, ?)',
            [userId, questionId, isCorrect ? 1 : 0, timeTaken]
        );
        
        // Update user total quizzes
        await dbRun(
            'UPDATE users SET total_quizzes = total_quizzes + 1 WHERE id = ?',
            [userId]
        );
        
        res.json({
            is_correct: isCorrect,
            explanation: question.explanation
        });
    } catch (error) {
        console.error('Error in /api/quiz/submit:', error);
        res.status(500).json({ error: 'Failed to submit answer' });
    }
});

// Generate AI question
app.post('/api/quiz/generate', async (req, res) => {
    try {
        const { difficulty, userId } = req.body;
        
        // Generate question using ML
        const generatedQuestion = await generateQuestion(difficulty || 'intermediate');
        
        // Save generated question to database
        const result = await dbRun(
            'INSERT INTO questions (question_text, sql_query, difficulty, category, explanation, points, is_generated) VALUES (?, ?, ?, ?, ?, ?, 1)',
            [
                generatedQuestion.question_text,
                generatedQuestion.sql_query,
                generatedQuestion.difficulty,
                generatedQuestion.category || 'general',
                generatedQuestion.explanation || 'AI-generated question',
                generatedQuestion.points || 15
            ]
        );
        
        const savedQuestion = await dbGet('SELECT * FROM questions WHERE id = ?', [result.lastID]);
        
        res.json({ question: savedQuestion });
    } catch (error) {
        console.error('Error in /api/quiz/generate:', error);
        res.status(500).json({ error: 'Failed to generate question' });
    }
});

// ===== Problems Routes =====

// Get all problems (generates new problems on demand)
app.get('/api/problems', async (req, res) => {
    try {
        const { difficulty } = req.query;
        
        // Get existing problems
        let query = 'SELECT * FROM questions';
        const params = [];
        
        if (difficulty && difficulty !== 'all') {
            query += ' WHERE difficulty = ?';
            params.push(difficulty);
        }
        
        query += ' ORDER BY created_at DESC';
        
        let problems = await dbAll(query, params);
        
        // Generate additional problems if needed (ensure at least 10 per difficulty)
        const targetCount = 10;
        const currentCount = problems.length;
        const problemsToGenerate = Math.max(0, targetCount - currentCount);
        
        if (problemsToGenerate > 0) {
            const targetDifficulty = difficulty && difficulty !== 'all' ? difficulty : 'intermediate';
            console.log(`Generating ${problemsToGenerate} new problems for ${targetDifficulty}...`);
            
            for (let i = 0; i < problemsToGenerate; i++) {
                const generatedProblem = await generateQuestion(targetDifficulty);
                
                // Save to database
                const result = await dbRun(
                    'INSERT INTO questions (question_text, sql_query, difficulty, category, explanation, points, is_generated) VALUES (?, ?, ?, ?, ?, ?, 1)',
                    [
                        generatedProblem.question_text,
                        generatedProblem.sql_query,
                        generatedProblem.difficulty,
                        generatedProblem.category || 'general',
                        generatedProblem.explanation || 'Generated problem',
                        generatedProblem.points || 15
                    ]
                );
                
                const savedProblem = await dbGet('SELECT * FROM questions WHERE id = ?', [result.lastID]);
                problems.push(savedProblem);
            }
        }
        
        res.json(problems);
    } catch (error) {
        console.error('Error in /api/problems:', error);
        res.status(500).json({ error: 'Failed to get problems' });
    }
});

// Get problem by ID
app.get('/api/problems/:id', async (req, res) => {
    try {
        const problem = await dbGet('SELECT * FROM questions WHERE id = ?', [req.params.id]);
        
        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }
        
        res.json(problem);
    } catch (error) {
        console.error('Error in /api/problems/:id:', error);
        res.status(500).json({ error: 'Failed to get problem' });
    }
});

// Submit problem solution
app.post('/api/problems/submit', async (req, res) => {
    try {
        const { userId, problemId, solution } = req.body;
        
        // Get problem
        const problem = await dbGet('SELECT * FROM questions WHERE id = ?', [problemId]);
        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }
        
        // Validate solution (similar to quiz validation)
        const normalizedSolution = solution.trim().toLowerCase().replace(/\s+/g, ' ');
        const normalizedCorrect = problem.sql_query.trim().toLowerCase().replace(/\s+/g, ' ');
        
        const isCorrect = normalizedSolution === normalizedCorrect ||
                         normalizedSolution.includes(normalizedCorrect.split(' ')[0]);
        
        res.json({ is_correct: isCorrect });
    } catch (error) {
        console.error('Error in /api/problems/submit:', error);
        res.status(500).json({ error: 'Failed to submit solution' });
    }
});

// ===== Fun Facts Routes =====

// Get all fun facts (generates new facts on demand)
app.get('/api/facts', async (req, res) => {
    try {
        // Get existing facts from database
        let facts = await dbAll('SELECT * FROM fun_facts ORDER BY display_order, id');
        
        // Generate additional facts to ensure we always have enough
        const targetCount = 20; // Always have at least 20 facts available
        const factsToGenerate = Math.max(0, targetCount - facts.length);
        
        if (factsToGenerate > 0) {
            console.log(`Generating ${factsToGenerate} new fun facts...`);
            const newFacts = [];
            
            for (let i = 0; i < factsToGenerate; i++) {
                const generatedFact = await generateFact();
                
                // Save to database
                const result = await dbRun(
                    'INSERT INTO fun_facts (fact_text, category, display_order) VALUES (?, ?, ?)',
                    [generatedFact.fact_text, generatedFact.category || 'general', facts.length + i]
                );
                
                const savedFact = await dbGet('SELECT * FROM fun_facts WHERE id = ?', [result.lastID]);
                newFacts.push(savedFact);
            }
            
            facts = [...facts, ...newFacts];
        }
        
        // Shuffle facts for variety
        facts = facts.sort(() => Math.random() - 0.5);
        
        res.json(facts);
    } catch (error) {
        console.error('Error in /api/facts:', error);
        res.status(500).json({ error: 'Failed to get fun facts' });
    }
});

// Generate a new fun fact on demand
app.post('/api/facts/generate', async (req, res) => {
    try {
        const generatedFact = await generateFact();
        
        // Save to database
        const result = await dbRun(
            'INSERT INTO fun_facts (fact_text, category, display_order) VALUES (?, ?, ?)',
            [generatedFact.fact_text, generatedFact.category || 'general', 0]
        );
        
        const savedFact = await dbGet('SELECT * FROM fun_facts WHERE id = ?', [result.lastID]);
        
        res.json(savedFact);
    } catch (error) {
        console.error('Error generating fun fact:', error);
        res.status(500).json({ error: 'Failed to generate fun fact' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 SQL Mastery Platform server running on http://localhost:${PORT}`);
    console.log(`📊 Database: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed.');
        }
        process.exit(0);
    });
});

