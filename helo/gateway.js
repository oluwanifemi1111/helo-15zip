const http = require('http');
const httpProxy = require('http-proxy');

const GATEWAY_PORT = 5000;
const BACKEND_PORT = 3001;
const EXPO_WEB_PORT = 3002;
const EXPO_HOST = 'localhost';

// Create proxy instances
const backendProxy = httpProxy.createProxyServer({
  target: `http://localhost:${BACKEND_PORT}`,
  changeOrigin: true,
  ws: true,
  xfwd: true
});

const expoProxy = httpProxy.createProxyServer({
  target: `http://localhost:${EXPO_WEB_PORT}`,
  changeOrigin: true,
  ws: true,
  xfwd: true,
  secure: false
});

// Error handlers
backendProxy.on('error', (err, req, res) => {
  console.error('Backend error:', err.message);
  if (res && res.writeHead) {
    res.writeHead(502, { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' });
    res.end(JSON.stringify({ 
      error: 'Backend unavailable', 
      details: err.message,
      target: `http://127.0.0.1:${BACKEND_PORT}`
    }));
  }
});

expoProxy.on('error', (err, req, res) => {
  console.error('Expo error:', err.message);
  if (res && res.writeHead) {
    res.writeHead(502, { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' });
    res.end(JSON.stringify({ error: 'Frontend unavailable' }));
  }
});

// WebSocket error handlers
backendProxy.on('error', (err, req, socket) => {
  if (socket && socket.destroy) socket.destroy();
});

expoProxy.on('error', (err, req, socket) => {
  if (socket && socket.destroy) socket.destroy();
});

// Create HTTP server
const server = http.createServer((req, res) => {
  const url = req.url;
  
  // LOG ALL INCOMING REQUESTS TO GATEWAY
  console.log(`[GATEWAY] ${req.method} ${url}`);

  if (url.startsWith('/api') || url.startsWith('/socket.io')) {
    console.log(`[GATEWAY -> BACKEND] ${req.method} ${url}`);
    
    // In Replit environment, handle the Host header carefully
    const targetDomain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS?.split(',')[0];
    if (targetDomain) {
      req.headers['x-forwarded-host'] = targetDomain;
      req.headers['x-forwarded-proto'] = 'https';
    }
    
    // ENSURE host header is exactly what backend expects
    req.headers['host'] = `localhost:3001`;
    
    // Rewrite path if needed? No, backend expects /api
    backendProxy.web(req, res, { target: `http://127.0.0.1:3001` });
  } else {
    // Forward the host header to ensure Expo handles the request correctly
    const devDomain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS?.split(',')[0];
    if (devDomain) {
      req.headers['x-forwarded-host'] = devDomain;
      req.headers['x-forwarded-proto'] = 'https';
    }
    // Expo MUST receive 'localhost' or the specific port to serve the web app correctly
    req.headers['host'] = `localhost:${EXPO_WEB_PORT}`;
    console.log(`[EXPO] ${req.method} ${url}`);
    expoProxy.web(req, res);
  }
});

// WebSocket upgrade
server.on('upgrade', (req, socket, head) => {
  console.log(`[WEBSOCKET] ${req.url}`);
  
  if (req.url.startsWith('/socket.io')) {
    backendProxy.ws(req, socket, head);
  } else {
    expoProxy.ws(req, socket, head);
  }
});

server.listen(GATEWAY_PORT, '0.0.0.0', () => {
  console.log(`\n✅ Gateway running on port ${GATEWAY_PORT}`);
  console.log(`📡 /api/* and /socket.io/* → backend:${BACKEND_PORT}`);
  console.log(`🌐 everything else → frontend:${EXPO_WEB_PORT}\n`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
