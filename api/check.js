// api/check.js
const https = require('https');

module.exports = function handler(req, res) {
  // Read key directly from Vercel Environment Variables
  const API_KEY = process.env.ABUSEIPDB_API_KEY;

  if (!API_KEY) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        error:
          'Server has no ABUSEIPDB_API_KEY configured. Set it in Vercel environment variables.',
      })
    );
  }

  // Parse URL query params
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  const ipAddress = reqUrl.searchParams.get('ipAddress');
  const maxAgeInDays = reqUrl.searchParams.get('maxAgeInDays') || '30';

  if (!ipAddress) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: 'Missing ipAddress query parameter.' })
    );
  }

  const upstreamQuery = new URLSearchParams({
    ipAddress,
    maxAgeInDays,
  }).toString();

  const upstreamReq = https.request(
    {
      hostname: 'api.abuseipdb.com',
      path: `/api/check?${upstreamQuery}`,
      method: 'GET',
      headers: { Key: API_KEY, Accept: 'application/json' },
    },
    (upstreamRes) => {
      res.statusCode = upstreamRes.statusCode;
      res.setHeader('Content-Type', 'application/json');
      upstreamRes.pipe(res);
    }
  );

  upstreamReq.on('error', (err) => {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Failed to reach AbuseIPDB.',
        detail: err.message,
      })
    );
  });

  upstreamReq.end();
};