# AI Website Builder Agent

Turn a website brief into a design and code preview. The dashboard supports an initial review before files are written, feedback on the generated design, and optional deployment.

## Live Demo

[Open the demo listed on the portfolio](https://ai-website-builder-agent-v768.vercel.app).

## Tech Stack

- Interface: React, Vite, Tailwind CSS.
- Backend: Python, FastAPI, LangGraph, LangChain, and Gemini or Groq.
- Optional deployment: Netlify.

## Getting Started

Use Python 3.11+ and a Node.js LTS version supported by Vite 8. In a backend terminal:

```bash
git clone https://github.com/nomankhan0347893-web/ai-website-builder-agent.git
cd ai-website-builder-agent/backend
python -m venv .venv
```

Activate the virtual environment (`source .venv/bin/activate` on Bash or `.venv\Scripts\Activate.ps1` on PowerShell). Copy [backend/.env.example](backend/.env.example) to `backend/.env` and set at least one model provider key before running:

```bash
python -m pip install -r requirements.txt
python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

From the repository root in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Keep this service local and use a disposable development workspace with no production credentials. The initial build pauses for review, but the current feedback flow can apply and commit a refinement without a separate approval.

## Environment Variables

Set these on the backend only.

| Variable | Use |
| --- | --- |
| `GOOGLE_API_KEY` | Gemini provider. |
| `GROQ_API_KEY` | Groq provider if configured instead of Gemini or as a fallback. |
| `NETLIFY_AUTH_TOKEN` | Optional. Used only for authenticated Netlify deployment. |
| `VERCEL_TOKEN` | Optional. Present in the settings schema; not needed to run locally. |

## Screenshot

No application screenshot is included in this repository.

## License

The project’s existing documentation declares MIT. Created by the AI Website Builder Agent team.
