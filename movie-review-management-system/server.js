/**
 * Main Web Server Entry Point
 * Sets up the native Node.js HTTP server without external package wrappers.
 * Handles API delegation, CORS preflight requests, and serves static files from the public folder.
 */

const http = require('http');
const path = require('path');
const fs = require('fs').promises;
const { handleMovieRoutes } = require('./routes/movieRoutes');

const PORT = 3000;
const HOST = '0.0.0.0';

const server = http.createServer(async (req, res) => {
  // Standard CORS headers for testing flexibility
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle CORS Preflight Pre-checks
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 1. Route API requests (delegated asynchronously to custom router)
  const isApiRequest = await handleMovieRoutes(req, res);
  if (isApiRequest) {
    return;
  }

  // 2. Route non-API calls to static public asset files
  await serveStaticFile(req, res);
});

/**
 * Serves requested files out of the public directory securely.
 * Defaults to index.html when root index is referenced.
 * 
 * @param {object} req - Client Request
 * @param {object} res - Server Response
 */
async function serveStaticFile(req, res) {
  let reqUrl = req.url;
  
  // Format query-string parameters clean out
  const queryIndex = reqUrl.indexOf('?');
  if (queryIndex !== -1) {
    reqUrl = reqUrl.substring(0, queryIndex);
  }

  // Default to index.html if referencing empty or slash root paths
  if (reqUrl === '/' || reqUrl === '' || reqUrl.startsWith('/?')) {
    reqUrl = '/index.html';
  }

  // Sanitize path structures (defense against directory traversal attacks e.g., /../../../etc/passwd)
  reqUrl = path.normalize(reqUrl).replace(/^(\.\.[\/\\])+/, '');
  
  const publicPath = path.join(__dirname, 'public');
  const filePath = path.join(publicPath, reqUrl);

  // Security gate: block escape queries
  if (!filePath.startsWith(publicPath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden: Directory traversal blocked.');
    return;
  }

  try {
    const stats = await fs.stat(filePath);
    if (!stats.isFile()) {
       res.writeHead(404, { 'Content-Type': 'text/plain' });
       res.end('404 Not Found: Target corresponds to a directory, not a valid asset.');
       return;
    }

    // Determine target file content type
    const ext = path.extname(filePath).toLowerCase();
    let contentType = 'text/html';
    
    switch (ext) {
      case '.css':
        contentType = 'text/css';
        break;
      case '.js':
        contentType = 'application/javascript';
        break;
      case '.json':
        contentType = 'application/json';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
      case '.ico':
        contentType = 'image/x-icon';
        break;
    }

    const data = await fs.readFile(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: Static file does not exist.');
    } else {
      console.error('Static asset serving error occurred:', err);
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('500 Internal Server Error: Failed to read resource.');
    }
  }
}

// Start listing on PORT 3000
server.listen(PORT, HOST, () => {
  console.log(`==============================================================`);
  console.log(`📊 MOVIE REVIEW APP: Server initiated successfully`);
  console.log(`🌐 Application URL: http://${HOST}:${PORT}`);
  console.log(`📁 Workspace root: ${__dirname}`);
  console.log(`==============================================================`);
});
