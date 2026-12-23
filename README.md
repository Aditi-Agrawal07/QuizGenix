# QuizGenix

Upload a PDF, choose a topic (or let the app infer one), and take a multiple-choice quiz generated from the document.

Built with React, Vite, and Tailwind CSS on the frontend, and an Express API that reads the PDF and calls the AI model.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root. Any OpenAI-compatible API works. For example, with the free Google Gemini tier:

```
OPENAI_API_KEY=your-gemini-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
OPENAI_MODEL=gemini-3-flash-preview
PORT=3000
```

For OpenAI itself, set `OPENAI_API_KEY` and `OPENAI_MODEL` (for example `gpt-4o-mini`) and leave out `OPENAI_BASE_URL`.

## Development

```bash
npm run dev
```

This starts the API on port 3000 and the React app on [http://localhost:5173](http://localhost:5173). Requests to `/api` are proxied to the API.

## Production

```bash
npm run build
npm start
```

Express serves the built app and the API together at [http://localhost:3000](http://localhost:3000).

A sample PDF is included at `samples/photosynthesis-notes.pdf` if you want to try the flow quickly.

## Project structure

- `server.js`: Express API (`/api/health`, `/api/extract`, `/api/quiz`)
- `src/App.jsx`: app state and screen switching
- `src/components/`: upload form, loading, quiz, and results screens
- `src/index.css`: Tailwind import and theme colors and fonts

Scanned image-only PDFs will not work unless they already contain selectable text.
