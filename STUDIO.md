# Canvas Studio

Use Python 3.12 and Node 22. Run these in separate PowerShell windows from the repository root.

```powershell
cd backend
python -m venv venv
venv/Scripts/python.exe -m pip install -r requirements.txt
venv/Scripts/python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000
```

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Open the printed local URL. Keep the same browser and port for local IndexedDB projects. Export a ZIP before clearing browser storage. Publish only index.html. The project.json file can contain your design brief and personal contact details.

## AI
Set at least one of GOOGLE_API_KEY, GROQ_API_KEY or OPENAI_API_KEY in backend/.env. Optional model overrides are GEMINI_MODEL, GROQ_MODEL and OPENAI_MODEL. Auto can send the brief and content to successive providers on failure. Reference images require Gemini or OpenAI. Guided mode requests a separate strategy before generation and falls back to quick generation if planning fails. The studio uses structured output with a static renderer. The old CLI workflow is separate.

## Cloud
Run studio.sql in the Supabase SQL editor. Enable email magic links and allow the application URL as an auth redirect. Set SUPABASE_URL and SUPABASE_ANON_KEY on the backend and VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY at frontend build time. Use a public anon key only. Restart and rebuild. Guests can use studio AI without signing in. Requests use server keys by default with a per-worker limit of six requests per client per minute. Configure provider spending limits before allowing public use. A personal Gemini key can instead be entered in Account and is held in memory until refresh. With Supabase configured, publishing also requires sign-in. Without it, publishing uses only the supplied hosting token. Configure usage limits at the host before public rollout.

## Delivery
Set real prices, contact details and links before sharing. Formspree needs a form ID. Email and WhatsApp open drafts. Appointments and orders are requests requiring human confirmation. Remote photos need an internet connection. Each publish creates a new deployment using the supplied personal hosting token. Use only a trusted HTTPS backend or localhost. Review custom HTML before publication. Custom HTML replaces the rendered document including interactions.

## Verification
From frontend run npm.cmd run lint, npm.cmd run build and node studio.test.mjs with Chrome installed. Test publishing on a staging account before production.
