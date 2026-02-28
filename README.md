# GyanGuru – AI Powered ML Learning Assistant

GyanGuru is a production-ready AI learning platform that dynamically generates structured Machine Learning lessons based on user input.

## Features

- **Dynamic Lesson Generation**: Personalized content for any ML topic.
- **Difficulty Levels**: Beginner, Intermediate, and Advanced paths.
- **Interactive Quiz**: Tricky MCQs, conceptual, and debugging questions.
- **Python Sandbox**: Run and edit code directly in the browser using Pyodide.
- **Flashcards**: Flip-animated cards for key concept memorization.
- **Audio Summaries**: AI-generated audio overviews of each lesson.
- **Notebook Export**: Download lessons as `.ipynb` files for Jupyter.
- **History Tracking**: Save and revisit previous lessons.

## Tech Stack

- **Frontend**: React, Tailwind CSS, Motion, Lucide Icons.
- **Backend**: Node.js, Express, SQLite (better-sqlite3).
- **AI**: Gemini 2.0 Flash (Content), Gemini 2.5 Flash TTS (Audio).
- **Sandbox**: Pyodide.

## Setup Instructions

1. **Environment Variables**:
   Ensure `GEMINI_API_KEY` is set in your environment.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

## Deployment

### Local
Run `npm run dev` to start the Express server with Vite middleware.

### Render / Railway
1. Connect your repository.
2. Set the build command to `npm run build`.
3. Set the start command to `npm start`.
4. Add `GEMINI_API_KEY` to environment variables.
