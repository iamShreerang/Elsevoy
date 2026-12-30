# Elsevoy Stage 10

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

Set OPENAI_API_KEY only in the FastAPI process environment. Optional OPENAI_MODEL defaults to gpt-5.4-mini. After sign-in the optional coach sends the displayed scenario and priority to OpenAI only when clicked. Requests may incur charges. The keyless path returns 503 and keeps local projections available. Live provider execution has not been tested. The relationship exercises are fictional shared-screen activities. Do not enter sensitive information.

## Verification

Run npm test and python -m unittest discover tests with dependencies installed. The projection pays upfront at the transition before the next paycheque and models the same 12-month horizon for each alternative. The twin is a confirmed snapshot, not model training. The previous sandbox runs independently in public/demo.

Before external account use, replace the single-process auth and local storage with managed identity and a durable database, verify the deployment proxy, set secure cookies and HTTPS, enforce rate and spend limits, implement account erasure and retention controls, and test consent isolation. Do not expose this development API publicly.
