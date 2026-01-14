// Database initialization script
// Creates SQLite database and populates with initial data

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'sqlmastery.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        return;
    }
    console.log('Connected to SQLite database.');
});

// Read and execute schema
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema, (err) => {
    if (err) {
        console.error('Error creating schema:', err.message);
        return;
    }
    console.log('Database schema created successfully.');
    
    // Insert initial data
    insertInitialData();
});

// Insert initial questions and fun facts
function insertInitialData() {
    // Sample questions
    const questions = [
        {
            question_text: "What SQL keyword is used to retrieve data from a database?",
            sql_query: "SELECT * FROM table_name;",
            difficulty: "beginner",
            category: "basics",
            explanation: "SELECT is the primary SQL keyword used to query and retrieve data from database tables.",
            points: 10
        },
        {
            question_text: "How do you filter results to show only rows where age is greater than 25?",
            sql_query: "SELECT * FROM users WHERE age > 25;",
            difficulty: "beginner",
            category: "filtering",
            explanation: "The WHERE clause is used to filter rows based on specified conditions using comparison operators like >.",
            points: 10
        },
        {
            question_text: "Write a query to find the average salary grouped by department.",
            sql_query: "SELECT department, AVG(salary) as avg_salary FROM employees GROUP BY department;",
            difficulty: "intermediate",
            category: "aggregation",
            explanation: "GROUP BY groups rows with the same values, and AVG() calculates the average of a numeric column.",
            points: 20
        },
        {
            question_text: "How do you join two tables to get employee names with their department names?",
            sql_query: "SELECT e.name, d.department_name FROM employees e INNER JOIN departments d ON e.dept_id = d.id;",
            difficulty: "intermediate",
            category: "joins",
            explanation: "INNER JOIN combines rows from two tables based on a related column between them.",
            points: 20
        },
        {
            question_text: "Write a query using a window function to rank employees by salary within each department.",
            sql_query: "SELECT name, department, salary, RANK() OVER (PARTITION BY department ORDER BY salary DESC) as rank FROM employees;",
            difficulty: "advanced",
            category: "window_functions",
            explanation: "Window functions perform calculations across a set of table rows related to the current row. RANK() assigns ranks with gaps for ties.",
            points: 30
        }
    ];

    // Sample fun facts
    const funFacts = [
        {
            fact_text: "SQL was originally called SEQUEL (Structured English Query Language) and was developed by IBM in the 1970s.",
            category: "history"
        },
        {
            fact_text: "The first SQL standard was published in 1986 by ANSI (American National Standards Institute).",
            category: "history"
        },
        {
            fact_text: "SQL is used by over 50% of all developers according to Stack Overflow surveys.",
            category: "statistics"
        },
        {
            fact_text: "The most expensive SQL query mistake in history cost a company $10 million due to a missing WHERE clause!",
            category: "trivia"
        },
        {
            fact_text: "PostgreSQL supports over 200 data types, including arrays, JSON, and even custom types.",
            category: "trivia"
        },
        {
            fact_text: "SQL injection attacks are one of the top 10 web application security risks according to OWASP.",
            category: "security"
        },
        {
            fact_text: "The SQL language is declarative, meaning you describe what you want, not how to get it.",
            category: "concepts"
        },
        {
            fact_text: "Some databases can process over 1 million queries per second with proper optimization!",
            category: "performance"
        }
    ];

    // Insert questions
    const insertQuestion = db.prepare(`
        INSERT INTO questions (question_text, sql_query, difficulty, category, explanation, points)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    questions.forEach(q => {
        insertQuestion.run(q.question_text, q.sql_query, q.difficulty, q.category, q.explanation, q.points);
    });
    insertQuestion.finalize();

    // Insert fun facts
    const insertFact = db.prepare(`
        INSERT INTO fun_facts (fact_text, category, display_order)
        VALUES (?, ?, ?)
    `);

    funFacts.forEach((fact, index) => {
        insertFact.run(fact.fact_text, fact.category, index);
    });
    insertFact.finalize();

    console.log('Initial data inserted successfully.');
    console.log(`Inserted ${questions.length} questions and ${funFacts.length} fun facts.`);
    
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database initialization complete!');
        }
    });
}

