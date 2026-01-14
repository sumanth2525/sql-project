// Advanced ML Question & Fun Facts Generator
// Generates unlimited SQL questions and fun facts using advanced templates and AI

const OpenAI = require('openai');

// Initialize OpenAI (optional - will use templates if API key not provided)
let openai = null;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });
}

// Expanded question templates with more variations
const questionTemplates = {
    beginner: [
        {
            pattern: "SELECT",
            templates: [
                {
                    question_text: "Write a SQL query to select all columns from a table named '{table}'.",
                    sql_query: "SELECT * FROM {table};",
                    category: "basics"
                },
                {
                    question_text: "Write a SQL query to select only the '{column}' column from the '{table}' table.",
                    sql_query: "SELECT {column} FROM {table};",
                    category: "basics"
                },
                {
                    question_text: "Write a SQL query to select '{col1}' and '{col2}' from the '{table}' table.",
                    sql_query: "SELECT {col1}, {col2} FROM {table};",
                    category: "basics"
                },
                {
                    question_text: "Write a SQL query to select all records from '{table}' where '{column}' equals '{value}'.",
                    sql_query: "SELECT * FROM {table} WHERE {column} = '{value}';",
                    category: "filtering"
                },
                {
                    question_text: "Write a SQL query to select distinct values of '{column}' from '{table}'.",
                    sql_query: "SELECT DISTINCT {column} FROM {table};",
                    category: "basics"
                }
            ]
        },
        {
            pattern: "WHERE",
            templates: [
                {
                    question_text: "Write a SQL query to find all records in '{table}' where '{column}' is greater than {value}.",
                    sql_query: "SELECT * FROM {table} WHERE {column} > {value};",
                    category: "filtering"
                },
                {
                    question_text: "Write a SQL query to find records in '{table}' where '{column}' is between {value1} and {value2}.",
                    sql_query: "SELECT * FROM {table} WHERE {column} BETWEEN {value1} AND {value2};",
                    category: "filtering"
                },
                {
                    question_text: "Write a SQL query to find records in '{table}' where '{column}' is not null.",
                    sql_query: "SELECT * FROM {table} WHERE {column} IS NOT NULL;",
                    category: "filtering"
                },
                {
                    question_text: "Write a SQL query to find records in '{table}' where '{column}' contains '{value}'.",
                    sql_query: "SELECT * FROM {table} WHERE {column} LIKE '%{value}%';",
                    category: "filtering"
                },
                {
                    question_text: "Write a SQL query to find records in '{table}' where '{column}' is in ('{value1}', '{value2}', '{value3}').",
                    sql_query: "SELECT * FROM {table} WHERE {column} IN ('{value1}', '{value2}', '{value3}');",
                    category: "filtering"
                }
            ]
        },
        {
            pattern: "ORDER BY",
            templates: [
                {
                    question_text: "Write a SQL query to select all records from '{table}' ordered by '{column}' in ascending order.",
                    sql_query: "SELECT * FROM {table} ORDER BY {column} ASC;",
                    category: "sorting"
                },
                {
                    question_text: "Write a SQL query to select all records from '{table}' ordered by '{column}' in descending order.",
                    sql_query: "SELECT * FROM {table} ORDER BY {column} DESC;",
                    category: "sorting"
                }
            ]
        }
    ],
    intermediate: [
        {
            pattern: "JOIN",
            templates: [
                {
                    question_text: "Write a SQL query to join '{table1}' and '{table2}' tables on '{column}'.",
                    sql_query: "SELECT * FROM {table1} INNER JOIN {table2} ON {table1}.{column} = {table2}.{column};",
                    category: "joins"
                },
                {
                    question_text: "Write a SQL query to get '{col1}' from '{table1}' and '{col2}' from '{table2}' using a LEFT JOIN.",
                    sql_query: "SELECT {table1}.{col1}, {table2}.{col2} FROM {table1} LEFT JOIN {table2} ON {table1}.id = {table2}.{table1}_id;",
                    category: "joins"
                },
                {
                    question_text: "Write a SQL query to join three tables: '{table1}', '{table2}', and '{table3}'.",
                    sql_query: "SELECT * FROM {table1} JOIN {table2} ON {table1}.id = {table2}.{table1}_id JOIN {table3} ON {table2}.id = {table3}.{table2}_id;",
                    category: "joins"
                },
                {
                    question_text: "Write a SQL query using RIGHT JOIN to get all records from '{table2}' and matching records from '{table1}'.",
                    sql_query: "SELECT * FROM {table1} RIGHT JOIN {table2} ON {table1}.id = {table2}.{table1}_id;",
                    category: "joins"
                }
            ]
        },
        {
            pattern: "GROUP BY",
            templates: [
                {
                    question_text: "Write a SQL query to count the number of records grouped by '{column}' in the '{table}' table.",
                    sql_query: "SELECT {column}, COUNT(*) as count FROM {table} GROUP BY {column};",
                    category: "aggregation"
                },
                {
                    question_text: "Write a SQL query to find the average '{column}' grouped by '{group_column}' in the '{table}' table.",
                    sql_query: "SELECT {group_column}, AVG({column}) as avg_{column} FROM {table} GROUP BY {group_column};",
                    category: "aggregation"
                },
                {
                    question_text: "Write a SQL query to find the maximum '{column}' grouped by '{group_column}' in the '{table}' table.",
                    sql_query: "SELECT {group_column}, MAX({column}) as max_{column} FROM {table} GROUP BY {group_column};",
                    category: "aggregation"
                },
                {
                    question_text: "Write a SQL query to find the sum of '{column}' grouped by '{group_column}' in the '{table}' table.",
                    sql_query: "SELECT {group_column}, SUM({column}) as total FROM {table} GROUP BY {group_column};",
                    category: "aggregation"
                },
                {
                    question_text: "Write a SQL query to count records grouped by '{group_column}' where the count is greater than {value}.",
                    sql_query: "SELECT {group_column}, COUNT(*) as count FROM {table} GROUP BY {group_column} HAVING COUNT(*) > {value};",
                    category: "aggregation"
                }
            ]
        },
        {
            pattern: "UNION",
            templates: [
                {
                    question_text: "Write a SQL query to combine results from '{table1}' and '{table2}' using UNION.",
                    sql_query: "SELECT {column} FROM {table1} UNION SELECT {column} FROM {table2};",
                    category: "set_operations"
                }
            ]
        }
    ],
    advanced: [
        {
            pattern: "WINDOW",
            templates: [
                {
                    question_text: "Write a SQL query using a window function to rank records by '{column}' within each '{group_column}' group.",
                    sql_query: "SELECT *, RANK() OVER (PARTITION BY {group_column} ORDER BY {column} DESC) as rank FROM {table};",
                    category: "window_functions"
                },
                {
                    question_text: "Write a SQL query using ROW_NUMBER() to assign row numbers partitioned by '{group_column}'.",
                    sql_query: "SELECT *, ROW_NUMBER() OVER (PARTITION BY {group_column} ORDER BY id) as row_num FROM {table};",
                    category: "window_functions"
                },
                {
                    question_text: "Write a SQL query using LAG() to get the previous '{column}' value for each record.",
                    sql_query: "SELECT *, LAG({column}) OVER (ORDER BY id) as prev_{column} FROM {table};",
                    category: "window_functions"
                },
                {
                    question_text: "Write a SQL query using SUM() as a window function to calculate running total of '{column}'.",
                    sql_query: "SELECT *, SUM({column}) OVER (ORDER BY id) as running_total FROM {table};",
                    category: "window_functions"
                }
            ]
        },
        {
            pattern: "SUBQUERY",
            templates: [
                {
                    question_text: "Write a SQL query using a subquery to find records in '{table1}' where '{column}' is greater than the average '{column}' in '{table2}'.",
                    sql_query: "SELECT * FROM {table1} WHERE {column} > (SELECT AVG({column}) FROM {table2});",
                    category: "subqueries"
                },
                {
                    question_text: "Write a SQL query using EXISTS to find records in '{table1}' that have matching records in '{table2}'.",
                    sql_query: "SELECT * FROM {table1} WHERE EXISTS (SELECT 1 FROM {table2} WHERE {table2}.{table1}_id = {table1}.id);",
                    category: "subqueries"
                },
                {
                    question_text: "Write a SQL query using IN with a subquery to find records in '{table1}' where id is in the list of ids from '{table2}'.",
                    sql_query: "SELECT * FROM {table1} WHERE id IN (SELECT {table1}_id FROM {table2});",
                    category: "subqueries"
                }
            ]
        },
        {
            pattern: "CTE",
            templates: [
                {
                    question_text: "Write a SQL query using a Common Table Expression (CTE) to calculate the total '{column}' grouped by '{group_column}'.",
                    sql_query: "WITH totals AS (SELECT {group_column}, SUM({column}) as total FROM {table} GROUP BY {group_column}) SELECT * FROM totals;",
                    category: "cte"
                },
                {
                    question_text: "Write a SQL query using a recursive CTE to generate numbers from 1 to {value}.",
                    sql_query: "WITH RECURSIVE numbers AS (SELECT 1 as n UNION ALL SELECT n + 1 FROM numbers WHERE n < {value}) SELECT * FROM numbers;",
                    category: "cte"
                }
            ]
        },
        {
            pattern: "CASE",
            templates: [
                {
                    question_text: "Write a SQL query using CASE to categorize '{column}' values in '{table}'.",
                    sql_query: "SELECT {column}, CASE WHEN {column} > {value} THEN 'High' WHEN {column} > {value2} THEN 'Medium' ELSE 'Low' END as category FROM {table};",
                    category: "conditional"
                }
            ]
        }
    ]
};

// Expanded sample data for more variety
const sampleData = {
    tables: [
        'users', 'employees', 'orders', 'products', 'customers', 'departments', 
        'sales', 'invoices', 'payments', 'transactions', 'accounts', 'categories',
        'suppliers', 'warehouses', 'inventory', 'shipments', 'reviews', 'ratings'
    ],
    columns: [
        'name', 'email', 'age', 'salary', 'price', 'quantity', 'date', 'status', 
        'department', 'category', 'amount', 'total', 'balance', 'created_at',
        'updated_at', 'description', 'title', 'rating', 'score', 'type', 'level'
    ],
    values: [
        'active', 'pending', 'completed', 'cancelled', 'John', 'Jane', 'Admin', 
        'Sales', 'Marketing', 'IT', 'Finance', 'High', 'Medium', 'Low'
    ],
    numbers: [10, 25, 30, 50, 100, 500, 1000, 5000, 10000]
};

// Fun facts templates
const funFactsTemplates = [
    {
        category: "history",
        templates: [
            "SQL was originally called SEQUEL (Structured English Query Language) and was developed by IBM in the {year}.",
            "The first SQL standard was published in {year} by ANSI (American National Standards Institute).",
            "SQL was one of the first commercial languages to use Edgar F. Codd's relational model, proposed in {year}.",
            "PostgreSQL, one of the most advanced open-source databases, was first released in {year}.",
            "MySQL, the world's most popular open-source database, was created in {year} by Michael Widenius."
        ]
    },
    {
        category: "statistics",
        templates: [
            "SQL is used by over {percentage}% of all developers according to Stack Overflow surveys.",
            "More than {number} million websites use MySQL as their database management system.",
            "PostgreSQL supports over {number} data types, including arrays, JSON, and even custom types.",
            "The SQL language is used in over {percentage}% of all database operations worldwide.",
            "Some databases can process over {number} million queries per second with proper optimization!"
        ]
    },
    {
        category: "trivia",
        templates: [
            "The most expensive SQL query mistake in history cost a company ${amount} million due to a missing WHERE clause!",
            "SQL injection attacks are one of the top {number} web application security risks according to OWASP.",
            "The SQL language is declarative, meaning you describe what you want, not how to get it.",
            "Some SQL databases can handle tables with over {number} billion rows efficiently.",
            "The longest SQL query ever written was over {number} lines long!"
        ]
    },
    {
        category: "concepts",
        templates: [
            "SQL uses set theory and relational algebra as its mathematical foundation.",
            "ACID (Atomicity, Consistency, Isolation, Durability) properties ensure database reliability.",
            "Indexes in SQL can speed up queries by over {percentage}% in large databases.",
            "SQL transactions allow multiple operations to be treated as a single unit of work.",
            "Normalization in SQL helps reduce data redundancy and improve database efficiency."
        ]
    },
    {
        category: "performance",
        templates: [
            "Proper indexing can reduce query execution time from {time1} seconds to {time2} milliseconds.",
            "Query optimization in SQL can improve performance by up to {percentage}%.",
            "Using EXPLAIN in SQL helps developers understand how queries are executed.",
            "Database caching can reduce query response time by over {percentage}%.",
            "Partitioning large tables in SQL can improve query performance significantly."
        ]
    },
    {
        category: "security",
        templates: [
            "SQL injection attacks account for over {percentage}% of all database security breaches.",
            "Prepared statements in SQL prevent SQL injection attacks by separating code from data.",
            "Role-based access control (RBAC) in SQL databases enhances security.",
            "Encryption at rest and in transit protects SQL databases from unauthorized access.",
            "Regular SQL database backups are essential for disaster recovery."
        ]
    }
];

// Generate question using templates with more variations
function generateFromTemplate(difficulty) {
    const templates = questionTemplates[difficulty] || questionTemplates.intermediate;
    
    // Select random pattern group
    const patternGroup = templates[Math.floor(Math.random() * templates.length)];
    
    // Select random template
    const template = patternGroup.templates[Math.floor(Math.random() * patternGroup.templates.length)];
    
    // Substitute placeholders
    let questionText = template.question_text;
    let sqlQuery = template.sql_query;
    
    // Get random data
    const table = sampleData.tables[Math.floor(Math.random() * sampleData.tables.length)];
    const table2 = sampleData.tables[Math.floor(Math.random() * sampleData.tables.length)];
    const table3 = sampleData.tables[Math.floor(Math.random() * sampleData.tables.length)];
    const column = sampleData.columns[Math.floor(Math.random() * sampleData.columns.length)];
    const col1 = sampleData.columns[Math.floor(Math.random() * sampleData.columns.length)];
    const col2 = sampleData.columns[Math.floor(Math.random() * sampleData.columns.length)];
    const value = sampleData.values[Math.floor(Math.random() * sampleData.values.length)];
    const value1 = sampleData.values[Math.floor(Math.random() * sampleData.values.length)];
    const value2 = sampleData.values[Math.floor(Math.random() * sampleData.values.length)];
    const value3 = sampleData.values[Math.floor(Math.random() * sampleData.values.length)];
    const number = sampleData.numbers[Math.floor(Math.random() * sampleData.numbers.length)];
    const number1 = sampleData.numbers[Math.floor(Math.random() * sampleData.numbers.length)];
    const number2 = sampleData.numbers[Math.floor(Math.random() * sampleData.numbers.length)];
    const groupColumn = sampleData.columns[Math.floor(Math.random() * sampleData.columns.length)];
    
    // Replace all placeholders
    const replacements = {
        '{table}': table,
        '{table1}': table,
        '{table2}': table2,
        '{table3}': table3,
        '{column}': column,
        '{col1}': col1,
        '{col2}': col2,
        '{value}': value,
        '{value1}': value1,
        '{value2}': value2,
        '{value3}': value3,
        '{number}': number,
        '{number1}': number1,
        '{number2}': number2,
        '{group_column}': groupColumn
    };
    
    for (const [placeholder, replacement] of Object.entries(replacements)) {
        questionText = questionText.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), replacement);
        sqlQuery = sqlQuery.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), replacement);
    }
    
    return {
        question_text: questionText,
        sql_query: sqlQuery,
        difficulty: difficulty,
        category: template.category,
        explanation: generateExplanation(template.category, difficulty),
        points: difficulty === 'beginner' ? 10 : difficulty === 'intermediate' ? 20 : 30
    };
}

// Generate explanation based on category
function generateExplanation(category, difficulty) {
    const explanations = {
        basics: "This question tests fundamental SQL SELECT statements. SELECT is used to retrieve data from database tables.",
        filtering: "This question tests your understanding of WHERE clauses, which filter rows based on specified conditions.",
        joins: "This question tests JOIN operations, which combine data from multiple tables based on related columns.",
        aggregation: "This question tests aggregate functions and GROUP BY, which perform calculations on groups of rows.",
        sorting: "This question tests ORDER BY, which sorts query results in ascending or descending order.",
        window_functions: "This question tests window functions, which perform calculations across a set of table rows related to the current row.",
        subqueries: "This question tests subqueries, which are queries nested inside another SQL query.",
        cte: "This question tests Common Table Expressions (CTEs), which are temporary result sets defined within a query.",
        set_operations: "This question tests set operations like UNION, which combine results from multiple queries.",
        conditional: "This question tests conditional logic using CASE statements in SQL."
    };
    
    return explanations[category] || `This question tests your understanding of ${category.replace('_', ' ')} in SQL.`;
}

// Generate fun fact using templates
function generateFunFact() {
    const categoryGroup = funFactsTemplates[Math.floor(Math.random() * funFactsTemplates.length)];
    const template = categoryGroup.templates[Math.floor(Math.random() * categoryGroup.templates.length)];
    
    // Replace placeholders
    let factText = template;
    
    // Replace year placeholders (1970s-2000s)
    const years = [1970, 1974, 1986, 1995, 1996, 2000, 2003];
    factText = factText.replace(/{year}/g, years[Math.floor(Math.random() * years.length)]);
    
    // Replace percentage placeholders
    const percentages = [50, 60, 70, 80, 90, 95];
    factText = factText.replace(/{percentage}/g, percentages[Math.floor(Math.random() * percentages.length)]);
    
    // Replace number placeholders
    const numbers = [200, 500, 1000, 5000, 10000, 1000000];
    factText = factText.replace(/{number}/g, numbers[Math.floor(Math.random() * numbers.length)]);
    
    // Replace amount placeholder
    const amounts = [10, 50, 100, 500];
    factText = factText.replace(/{amount}/g, amounts[Math.floor(Math.random() * amounts.length)]);
    
    // Replace time placeholders
    const times = [5, 10, 30, 60];
    factText = factText.replace(/{time1}/g, times[Math.floor(Math.random() * times.length)]);
    factText = factText.replace(/{time2}/g, Math.floor(Math.random() * 100));
    
    return {
        fact_text: factText,
        category: categoryGroup.category
    };
}

// Generate question using OpenAI (if available)
async function generateWithAI(difficulty) {
    if (!openai) {
        return generateFromTemplate(difficulty);
    }
    
    try {
        const prompt = `Generate a unique SQL learning question for ${difficulty} level. 
        The question should:
        1. Be clear and educational
        2. Test practical SQL knowledge
        3. Include a correct SQL query as the answer
        4. Have a brief explanation
        5. Use realistic table and column names
        
        Return ONLY a JSON object with:
        {
            "question_text": "The question",
            "sql_query": "The correct SQL answer",
            "explanation": "Brief explanation",
            "category": "One of: basics, filtering, joins, aggregation, window_functions, subqueries, cte"
        }`;
        
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "You are a SQL education expert. Generate unique, educational SQL questions. Always return valid JSON." },
                { role: "user", content: prompt }
            ],
            temperature: 0.8,
            max_tokens: 500
        });
        
        const content = response.choices[0].message.content.trim();
        
        // Try to parse JSON
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const question = JSON.parse(jsonMatch[0]);
                return {
                    question_text: question.question_text,
                    sql_query: question.sql_query,
                    difficulty: difficulty,
                    category: question.category || 'general',
                    explanation: question.explanation || 'AI-generated question',
                    points: difficulty === 'beginner' ? 10 : difficulty === 'intermediate' ? 20 : 30
                };
            }
        } catch (parseError) {
            console.error('Error parsing AI response:', parseError);
        }
        
        return generateFromTemplate(difficulty);
        
    } catch (error) {
        console.error('Error generating question with AI:', error);
        return generateFromTemplate(difficulty);
    }
}

// Generate fun fact using AI (if available)
async function generateFunFactWithAI() {
    if (!openai) {
        return generateFunFact();
    }
    
    try {
        const prompt = `Generate an interesting, educational fun fact about SQL, databases, or database management systems. 
        Make it unique and engaging. Return ONLY a JSON object:
        {
            "fact_text": "The fun fact",
            "category": "One of: history, statistics, trivia, concepts, performance, security"
        }`;
        
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "You are a database expert. Generate interesting SQL/database facts. Always return valid JSON." },
                { role: "user", content: prompt }
            ],
            temperature: 0.9,
            max_tokens: 200
        });
        
        const content = response.choices[0].message.content.trim();
        
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (parseError) {
            console.error('Error parsing AI fact response:', parseError);
        }
        
        return generateFunFact();
        
    } catch (error) {
        console.error('Error generating fact with AI:', error);
        return generateFunFact();
    }
}

// Main export functions
async function generateQuestion(difficulty = 'intermediate') {
    // Use AI if available, otherwise use templates
    if (openai && process.env.USE_AI === 'true') {
        return await generateWithAI(difficulty);
    } else {
        return generateFromTemplate(difficulty);
    }
}

async function generateFact() {
    // Use AI if available, otherwise use templates
    if (openai && process.env.USE_AI === 'true') {
        return await generateFunFactWithAI();
    } else {
        return generateFunFact();
    }
}

module.exports = { generateQuestion, generateFact };
