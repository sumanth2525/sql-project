# SQL Mastery Platform - Setup Instructions

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

This will install:
- Express (web server)
- SQLite3 (database)
- CORS (cross-origin resource sharing)
- OpenAI (optional - for AI question generation)

### 2. Initialize Database

```bash
npm run init-db
```

This will:
- Create the SQLite database
- Set up all tables (users, questions, quiz_attempts, fun_facts, etc.)
- Populate with initial sample data (5 questions and 8 fun facts)

### 3. (Optional) Configure AI Question Generation

If you want to use AI-powered question generation:

1. Get an OpenAI API key from https://platform.openai.com/api-keys
2. Create a `.env` file in the project root:
   ```
   OPENAI_API_KEY=your_api_key_here
   USE_AI=true
   ```

**Note:** The platform works perfectly without AI - it uses template-based question generation by default.

### 4. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

### 5. Open in Browser

Navigate to: **http://localhost:3000**

## Project Structure

```
SQL Project/
├── database/
│   ├── schema.sql          # Database schema
│   ├── init-db.js          # Database initialization script
│   └── sqlmastery.db       # SQLite database (created after init)
├── js/
│   ├── api.js              # API communication module
│   ├── main.js             # Main application controller
│   ├── quiz.js             # Quiz functionality
│   ├── problems.js         # Problems section
│   └── facts.js            # Fun facts slider
├── ml/
│   └── ml-generator.js     # AI question generator
├── styles/
│   └── main.css            # Main stylesheet
├── index.html              # Main HTML file
├── server.js               # Express server
├── package.json            # Dependencies
└── README.md               # Project documentation
```

## Features

### ✅ Daily Quiz
- Track your daily learning streak
- Progressive difficulty based on performance
- Instant feedback with explanations

### ✅ Practice Problems
- Filter by difficulty (Beginner, Intermediate, Advanced)
- Real-world SQL scenarios
- Solution checker with explanations

### ✅ Fun Facts Slider
- Interactive card slider
- SQL history and trivia
- Auto-slide functionality

### ✅ AI Question Generator
- Generate custom SQL questions
- Adapts to your skill level
- Template-based fallback (works without API key)

## Troubleshooting

### Database Errors
- Make sure you ran `npm run init-db` first
- Check that the `database/` folder exists and is writable

### Port Already in Use
- Change the PORT in `.env` or `server.js`
- Or stop the process using port 3000

### API Errors
- Check browser console for detailed error messages
- Ensure the server is running on port 3000
- Verify database was initialized correctly

## Next Steps

1. **Customize Questions**: Edit `database/init-db.js` to add more questions
2. **Add Fun Facts**: Modify the `funFacts` array in `database/init-db.js`
3. **Styling**: Customize colors and styles in `styles/main.css`
4. **AI Integration**: Add your OpenAI API key to enable AI question generation

## Support

For issues or questions, check:
- Browser console (F12) for JavaScript errors
- Server terminal for backend errors
- Database file: `database/sqlmastery.db`

Enjoy learning SQL! 🚀

