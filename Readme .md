# AbuseIPDB checker

A small self-contained app: a browser UI to check a range or list of IPs
against AbuseIPDB's reputation database, backed by a zero-dependency Node
server that holds the API key and proxies the call (needed because
AbuseIPDB's API doesn't send CORS headers, so a browser can't call it
directly, and because the key now lives server-side instead of in the page).

```
.
├── package.json
├── server.js        # serves the UI, loads .env, proxies /check to AbuseIPDB
├── .env.example      # copy to .env and fill in your key
└── public/
    └── index.html    # the checker UI (no key field — nothing to paste)
```

## Setup

1. Copy `.env.example` to `.env` and fill in your key:
   ```
   cp .env.example .env
   ```
   ```
   ABUSEIPDB_API_KEY=your_actual_key_here
   ```
   Get a free key at abuseipdb.com/account/api. `.env` is already in
   `.gitignore` — it never gets committed.

2. Start the app:
   ```
   npm start
   ```

Then open http://localhost:8080 (or whatever `PORT` you set). No `npm install`
needed — no dependencies, including for reading `.env` (there's a ~15-line
built-in loader in `server.js`).

## Features

- Check a range (`base.START`–`base.END`, matching the original bash script)
  or a pasted list of IPs
- Sortable results table (click any column header)
- Filter: All / Blocked / Clean, with an adjustable score threshold, plus a
  free-text IP search box
- Download results as CSV
- Configurable delay between requests and max report age

## Deploy to Railway

1. Push this folder to a GitHub repo (or use the Railway CLI directly).
2. In Railway: **New Project → Deploy from GitHub repo**, select the repo.
   Railway detects the Node app automatically from `package.json` and runs
   `npm start`.
3. In the Railway project's **Variables** tab, add `ABUSEIPDB_API_KEY` with
   your key. This replaces the local `.env` file — Railway injects it as a
   real environment variable, and the app reads it the same way either way.
4. Railway also sets `PORT` automatically; the server already reads it.
5. Once deployed, open the generated `*.up.railway.app` URL — anyone who
   opens it can run checks without ever seeing or entering the key.

Or with the Railway CLI, from inside this folder:

```
railway login
railway init
railway up
railway variables set ABUSEIPDB_API_KEY=your_actual_key_here
```

Because the UI and the proxy are served from the same app/origin, there's no
CORS configuration to worry about in production either.




<!-- // {
//   "name": "abuseipdb-checker",
//   "version": "1.0.0",
//   "description": "Batch IP reputation checker against the AbuseIPDB API, with a browser UI and a same-origin proxy server.",
//   "main": "server.js",
//   "scripts": {
//     "start": "node server.js"
//   },
//   "engines": {
//     "node": ">=14"
//   },
//   "license": "MIT"
// } -->