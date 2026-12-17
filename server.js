/**
 * ARSLAN-MD Multi-Server Pairing — Server Routes
 * Works on Vercel (zero-config Express) + Localhost
 * Run locally: npm start -> http://localhost:3000
 *
 * IMPORTANT (Vercel docs):
 * - express.static() is IGNORED on Vercel. Static files must be in public/.
 * - Vercel auto-detects Express from this file (module.exports = app).
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

const app = express();
app.use(express.json({ limit: '1mb' }));

// Local static serving (on Vercel this is ignored; CDN serves public/ automatically)
app.use(express.static(path.join(__dirname, 'public')));

const SERVERS_PATH = path.join(__dirname, 'public', 'servers.json');

function loadServers() {
  try {
    return JSON.parse(fs.readFileSync(SERVERS_PATH, 'utf8'));
  } catch (e) {
    console.error('servers.json load error:', e.message);
    return [];
  }
}

/**
 * Low-level HTTP/HTTPS proxy request.
 * Used for background routing so Heroku / Bot-Hosting works even if CORS fails.
 */
function proxyRequest(baseUrl, apiPath, method = 'GET', body = null, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    let url;
    try {
      url = new URL(apiPath, baseUrl);
    } catch (e) {
      return reject(new Error('Invalid baseUrl'));
    }
    const client = url.protocol === 'https:' ? https : http;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: timeoutMs
    };

    const req = client.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode || 502, body: JSON.parse(data) });
        } catch {
          resolve({
            status: res.statusCode || 502,
            body: { success: false, error: 'Invalid JSON from bot server' }
          });
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ---------- API ROUTES ----------

// GET /api/servers -> returns servers.json (from public/)
app.get('/api/servers', (req, res) => {
  res.json(loadServers());
});

// GET /api/status/:serverId -> proxy to selected server's /api/status
app.get('/api/status/:serverId', async (req, res) => {
  const servers = loadServers();
  const server = servers.find((s) => s.id === req.params.serverId);
  if (!server) {
    return res.status(404).json({ success: false, error: 'Server not found' });
  }
  try {
    const result = await proxyRequest(server.baseUrl, '/api/status', 'GET');
    res.status(result.status).json(result.body);
  } catch (e) {
    res.status(502).json({ success: false, error: e.message || 'Proxy failed' });
  }
});

// POST /api/pair/:serverId -> proxy to selected server's /api/pair
app.post('/api/pair/:serverId', async (req, res) => {
  const servers = loadServers();
  const server = servers.find((s) => s.id === req.params.serverId);
  if (!server) {
    return res.status(404).json({ success: false, error: 'Server not found' });
  }
  try {
    const result = await proxyRequest(server.baseUrl, '/api/pair', 'POST', req.body);
    res.status(result.status).json(result.body);
  } catch (e) {
    res.status(502).json({ success: false, error: e.message || 'Proxy failed' });
  }
});

// POST /api/unpair/:serverId -> proxy to selected server's /api/unpair
app.post('/api/unpair/:serverId', async (req, res) => {
  const servers = loadServers();
  const server = servers.find((s) => s.id === req.params.serverId);
  if (!server) {
    return res.status(404).json({ success: false, error: 'Server not found' });
  }
  try {
    const result = await proxyRequest(server.baseUrl, '/api/unpair', 'POST', req.body);
    res.status(result.status).json(result.body);
  } catch (e) {
    res.status(502).json({ success: false, error: e.message || 'Proxy failed' });
  }
});

// Local-only catch-all: serve index.html for unknown non-API paths
// On Vercel, static files in public/ take precedence automatically.
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ success: false, error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------- START (Local only) ----------
const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n⚡ ARSLAN-MD Pairing Server running at http://localhost:${PORT}\n`);
  });
}

// Export for Vercel / serverless detection
module.exports = app;