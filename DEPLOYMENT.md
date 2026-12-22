# Smash Speed Deployment Guide (One Server)

Smash Speed now runs as one app on one server. Flask serves the API and the built Next.js site on the same address.

- Local: `run-one.bat`, or run `cd backend && python app.py`, then open `http://localhost:5000`.
- Production: one Render web service serves both the site and the API.

## 1. Commands

| Step | Command |
| :--- | :--- |
| Build frontend as static site | `cd frontend && npm ci && NEXT_OUTPUT=export npm run build` |
| Build output folder | `frontend/out` |
| Install backend | `pip install -r backend/requirements.txt` |
| Start server (local) | `cd backend && python app.py` (port 5000) |
| Start server (production) | `gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT --workers 1 --threads 4 --timeout 180` |

Do not run `next start` or `next dev` for the one-server setup. The built files in `frontend/out` go stale after frontend edits until you rebuild.

After any frontend change, run the build again:

```bash
cd frontend
NEXT_OUTPUT=export npm run build
```

Then restart the Flask server.

## 2. Deploy on Render

### Option A: Blueprint
1. Push the project to GitHub.
2. In Render: **New → Blueprint** and select the repository. Render reads `render.yaml`.
3. Enter `ROBOFLOW_API_KEY` if you have one (optional). Click **Apply**.

### Option B: Manual web service
Create **New → Web Service** with these exact settings:

| Setting | Value |
| :--- | :--- |
| Root Directory | leave empty (repository root) |
| Runtime | Python 3 |
| Build Command | `pip install -r backend/requirements.txt && cd frontend && npm ci && NEXT_OUTPUT=export npm run build` |
| Start Command | `gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT --workers 1 --threads 4 --timeout 180` |
| Health Check Path | `/api/health` |
| Instance Type | Free (or higher for faster analysis) |

Environment variables:

| Key | Value |
| :--- | :--- |
| `PYTHON_VERSION` | `3.12.7` |
| `NODE_VERSION` | `20` |
| `FLASK_DEBUG` | `False` |
| `CORS_ORIGINS` | `https://your-domain.com` (or `*`) |
| `ENABLE_CV_FALLBACK` | `True` |
| `MAX_CONTENT_LENGTH_MB` | `100` |
| `ROBOFLOW_API_KEY` | your key, or empty |
| `ROBOFLOW_MODEL_ID` | `badminton-shuttlecock-dv7zr-63ecq/1` |
| `ROBOFLOW_API_URL` | `https://serverless.roboflow.com` |

Do not set `PORT`. Render sets it. Do not commit `backend/.env`.

No frontend environment variable is needed. The site calls `/api/*` on its own address. Leave `NEXT_PUBLIC_API_URL` empty in the build.

After deploy, open `https://<your-service>.onrender.com`. The site loads at the root and `/api/health` returns `"status": "online"`.

## 3. Add your `.com` domain

1. In Render: open the service → **Settings → Custom Domains**.
2. Add `your-domain.com` and `www.your-domain.com`.
3. At your domain seller, add the DNS records Render shows. Usually:
   - `www`: `CNAME` to `<your-service>.onrender.com`
   - Apex `your-domain.com`: `A` or `ALIAS`/`ANAME` record to the Render address shown in the dashboard. Some sellers need a redirect instead.
4. Wait for Render to show **Verified**. HTTPS is automatic.
5. Set `CORS_ORIGINS` to `https://your-domain.com,https://www.your-domain.com` if you use more than one origin. For one origin, set only that one.

## 4. What works

- `/`, `/history`, and `/records` load on refresh, because Flask serves `history.html` and `records.html`.
- Video upload, sample video, analysis, recalibration, AI coach, and health check share the same server.
- The shuttle animation, design, scroll timing, blur, and sections are unchanged.

## 5. Limits and notes

- **Uploads are temporary on Render.** Files in `backend/uploads` and `backend/processed` can vanish on restart. Add a persistent disk at `/var/data` and set `DATA_DIR=/var/data`.
- **Recalibrate uses an in-memory cache.** Keep `--workers 1`. A restart clears the cache.
- **Free Render instances sleep** after about 15 minutes without traffic. The first request can take 30–60 seconds.
- **Gunicorn timeout is 180 seconds.** Very large videos can hit it.
- **No Roboflow key is set.** The backend uses the OpenCV fallback until you add `ROBOFLOW_API_KEY`.
- **Local `node_modules` are needed** for the build on Render. `npm ci` installs them during build.
- **Not tested on Render.** DNS, HTTPS, and real uploads on Render are not checked.
