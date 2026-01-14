// API communication module
// Handles all backend API calls

const API_BASE_URL = 'http://localhost:3000/api';

// Generic fetch wrapper with error handling
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Call Error:', error);
        throw error;
    }
}

// User API functions
export const userAPI = {
    // Get or create user
    async getOrCreateUser(username = 'default') {
        return await apiCall('/user', {
            method: 'POST',
            body: JSON.stringify({ username })
        });
    },

    // Get user stats
    async getUserStats(userId) {
        return await apiCall(`/user/${userId}/stats`);
    },

    // Update streak
    async updateStreak(userId) {
        return await apiCall(`/user/${userId}/streak`, {
            method: 'POST'
        });
    }
};

// Quiz API functions
export const quizAPI = {
    // Get daily quiz question
    async getDailyQuestion(userId) {
        return await apiCall(`/quiz/daily/${userId}`);
    },

    // Submit quiz answer
    async submitAnswer(userId, questionId, answer, timeTaken) {
        return await apiCall('/quiz/submit', {
            method: 'POST',
            body: JSON.stringify({
                userId,
                questionId,
                answer,
                timeTaken
            })
        });
    },

    // Generate AI question
    async generateQuestion(difficulty, userId) {
        return await apiCall('/quiz/generate', {
            method: 'POST',
            body: JSON.stringify({
                difficulty,
                userId
            })
        });
    }
};

// Problems API functions
export const problemsAPI = {
    // Get all problems
    async getProblems(difficulty = 'all') {
        const endpoint = difficulty === 'all' 
            ? '/problems' 
            : `/problems?difficulty=${difficulty}`;
        return await apiCall(endpoint);
    },

    // Get problem by ID
    async getProblem(problemId) {
        return await apiCall(`/problems/${problemId}`);
    },

    // Submit problem solution
    async submitSolution(userId, problemId, solution) {
        return await apiCall('/problems/submit', {
            method: 'POST',
            body: JSON.stringify({
                userId,
                problemId,
                solution
            })
        });
    }
};

// Fun Facts API functions
export const factsAPI = {
    // Get all fun facts
    async getFacts() {
        return await apiCall('/facts');
    },
    
    // Generate a new fun fact
    async generateFact() {
        return await apiCall('/facts/generate', {
            method: 'POST'
        });
    }
};

