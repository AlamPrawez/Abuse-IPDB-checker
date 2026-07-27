#!/usr/bin/env node
/**
 * AbuseIPDB batch checker — single server.
 *
 * Serves the static UI from ./public AND proxies /check requests to
 * AbuseIPDB's API over HTTPS server-side, so the browser never has to make
 * a cross-origin request (AbuseIPDB's API sends no CORS headers, so a
 * browser calling it directly gets blocked).
 *
 * No dependencies — built-in http/https/fs only, including a tiny .env
 * loader below (so you don't need the `dotenv` package).
 *
 * The API key lives only in .env (locally) or an environment variable
 * (when deployed) — it is never sent from or stored in the browser.
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

loadDotEnv();

const PORT = process.env.PORT || 8080;
const API_KEY = process.env.ABUSEIPDB_API_KEY;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function loadDotEnv() {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        let value = trimmed.slice(eq + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (!(key in process.env)) process.env[key] = value;
    }
}

function serveStatic(req, res) {
    const urlPath = req.url.split('?')[0];
    const relPath = urlPath === '/' ? '/index.html' : urlPath;
    const filePath = path.normalize(path.join(PUBLIC_DIR, decodeURIComponent(relPath)));

    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not found');
            return;
        }
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
    });
}

function handleCheck(req, res, reqUrl) {
    if (!API_KEY) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Server has no ABUSEIPDB_API_KEY configured. Set it in .env locally, or as an environment variable on your host.' }));
        return;
    }

    const ipAddress = reqUrl.searchParams.get('ipAddress');
    const maxAgeInDays = reqUrl.searchParams.get('maxAgeInDays') || '30';
    if (!ipAddress) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing ipAddress query parameter.' }));
        return;
    }

    const upstreamQuery = new URLSearchParams({ ipAddress, maxAgeInDays }).toString();

    const upstreamReq = https.request(
        {
            hostname: 'api.abuseipdb.com',
            path: `/api/v2/check?${upstreamQuery}`,
            method: 'GET',
            headers: { Key: API_KEY, Accept: 'application/json' }
        },
        (upstreamRes) => {
            res.writeHead(upstreamRes.statusCode, { 'Content-Type': 'application/json' });
            upstreamRes.pipe(res);
        }
    );

    upstreamReq.on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to reach AbuseIPDB.', detail: err.message }));
    });

    upstreamReq.end();
}

const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url, `http://${req.headers.host}`);

    if (reqUrl.pathname === '/check' || reqUrl.pathname === '/api/check') {
        handleCheck(req, res, reqUrl);
        return;
    }

    serveStatic(req, res);
});

server.listen(PORT, () => {
    console.log(`AbuseIPDB checker listening on port ${PORT}`);
    console.log(API_KEY ? 'ABUSEIPDB_API_KEY loaded.' : 'WARNING: ABUSEIPDB_API_KEY not set — /check will fail until it is.');
});