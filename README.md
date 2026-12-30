# Elsevoy Stage 11

Use Node 24 and Python 3.12. Run from the extracted project root. Use fictional inputs. This is a development build.

## Preview

Run npm ci, then npm run dev. Open http://localhost:3000. Without environment overrides, npm run build exports out/ for static hosting at the domain root. The separate Amplify ZIP already contains this output. Use HTTP, not file://. The browser saves one explicitly confirmed twin per origin. The older interactive sandbox at /demo/index.html retains its own records. Clearing the twin leaves sandbox data untouched. Start a fresh session after using a shared device.

## Account mode on Windows PowerShell

First terminal

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r api/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn api.main:app --host 127.0.0.1 --port 8000
```

Second terminal (after npm ci)

```powershell
$env:NEXT_PUBLIC_MODE="server"
npm run dev
```

For an optimized Node build keep the same environment for npm run build and npm start. Rebuild when switching modes. Next proxies /api to API_ORIGIN (default http://127.0.0.1:8000). Register through My twin using a test username and at least 12 password characters. Open the draft and explicitly save it. One profile per account. SQLite file stage10.sqlite3, configurable via ELSEVOY_DB. Local development only. No Cognito or PostgreSQL provisioning.

## Optional coach

For Groq run `python -m api.start_groq` instead of the uvicorn command. It prompts locally and sends one fictional test request before starting. GROQ_API_KEY takes priority with no automatic retries on another provider. For OpenAI set OPENAI_API_KEY only in the FastAPI process environment. Optional OPENAI_MODEL defaults to gpt-5.4-mini. After sign-in the optional coach sends the displayed scenario and priority to the configured provider only when clicked. Requests may incur charges. The keyless path returns 503 and keeps local projections available. Live provider execution has not been tested. The relationship exercises are fictional shared-screen activities. Do not enter sensitive information.

## Verification

Run npm test and python -m unittest discover tests with dependencies installed. The projection pays upfront at the transition before the next paycheque and models the same 12-month horizon for each alternative. The twin is a confirmed snapshot, not model training. The previous sandbox runs independently in public/demo.

Before external account use, replace the single-process auth and local storage with managed identity and a durable database, verify the deployment proxy, set secure cookies and HTTPS, enforce rate and spend limits, implement account erasure and retention controls, and test consent isolation. Do not expose this development API publicly.

## Stage 11 walkthrough

Enter “Should I move abroad?” on Home and choose an obstacle. Compare paths uses example numbers until you edit them. Topic detection uses local keywords. Cards still open the original calculator directly. Together opens a solo conversation exercise with editable wording. Its two-role mode is a fictional demonstration on one screen. Both roles must include a priority to compare. The shared exercise has no AI or save action. The original Together games remain available through the discovery link.

In server mode sign in first. Use the Groq launcher or set OPENAI_API_KEY on the API process to enable optional follow-ups. Clicking Ask sends the situation, priority and topic category through FastAPI to the configured provider. Never enter confidential information in this demo. Provider calls were mocked in tests. No separate partner accounts, automatic memory extraction or diagnosis.
