# Frontend setup (GSS web app)

React 19 + Vite 8 + Tailwind 4 + ESLint 10. No TypeScript, no env file needed for
development.

> The dev server proxies API calls to the backend, so **start the backend first**
> (see `backend/docs/SETUP.md`) on `https://127.0.0.1:8000`.

---

## 1. What you need

| Tool | Tested version | Check |
|---|---|---|
| Node.js | 24.21.0 (>= 20.19) | `node -v` |
| npm | 11.19.0 | `npm -v` |
| Git | 2.54 | `git --version` |
| Backend API | running on `https://127.0.0.1:8000` | `backend\tools\symfony-server.ps1 status` |

Automated check:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\check-env.ps1
```

---

## 2. Install

```powershell
git clone git@github.com:Niainatahiry/gss-web-app-front-repo.git
cd gss-web-app-front-repo

npm ci          # uses package-lock.json - reproducible install
```

`npm ci` deletes and reinstalls `node_modules` (~155 MB). Use plain `npm install`
only when you intentionally change `package.json`.

---

## 3. Run

Terminal 1 - backend:

```powershell
cd ..\backend
gss start -Port 8000        # HTTPS on 8000 (one-time: .\tools\install-gss.ps1)
```

No `gss` yet? `.\tools\symfony-server.ps1 start -Port 8000` does the same.

Terminal 2 - frontend:

```powershell
npm run dev
```

Open <http://localhost:5173>.

### How the API connection works

`vite.config.js` proxies two prefixes to the backend, so the browser only ever
talks to `localhost:5173` (no CORS, no self-signed-cert prompt):

| Request | Proxied to |
|---|---|
| `/api/*` | `https://127.0.0.1:8000/api/*` |
| `/uploads/*` | `https://127.0.0.1:8000/uploads/*` |

`secure: false` makes the proxy accept the backend's self-signed certificate.

`src/services/api.js` uses `import.meta.env.VITE_API_URL` (empty in development,
so requests stay relative). For a production build point it at the real origin:

```powershell
$env:VITE_API_URL = 'https://api.example.com'
npm run build
```

---

## 4. Other commands

```powershell
npm run lint       # ESLint 10
npm run build      # production bundle in dist/
npm run preview    # serve dist/ locally
```

`dist/` is gitignored.

---

## 5. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `/api` returns 500/502, console shows `ECONNREFUSED` | backend not running, or not on 8000 | `..\backend\tools\symfony-server.ps1 start -Port 8000` |
| Proxy errors mentioning certificate | backend started with `--no-tls` | start it with TLS on 8000 (no `-NoTls` switch) |
| Blank page, `Failed to fetch` | backend on another port | check `target:` in `vite.config.js` and `..\backend\tools\check-env.ps1` |
| `EADDRINUSE 5173` | another Vite instance | close it, or accept the 5174 URL Vite prints |
| Very high CPU while typing | `server.watch.usePolling = true` in `vite.config.js` | remove polling on native Windows (keep it only for WSL/Docker/network drives) |
| `Module not found` after pulling | stale `node_modules` | `npm ci` |
| Images from `/uploads` 404 | backend `public/uploads/` missing or empty | expected on a fresh clone; uploads are gitignored |

---

## 6. Reference

```powershell
# what the API is expected to be
Select-String -Path .\vite.config.js -Pattern 'target'

# dependency health
npm outdated
npm ls --depth=0

# clean slate
Remove-Item node_modules,dist -Recurse -Force
npm ci
```
