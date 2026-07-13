// Tiny zero-dependency static file server.
// The renderer serves the composition over http:// (not file://) so web fonts,
// fetch(), and relative asset paths behave exactly as they would in a browser.
import http from 'node:http';
import { createReadStream, promises as fs } from 'node:fs';
import path from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

/**
 * Serve `root` on a random free port. Returns { origin, close }.
 */
export async function serveDir(root) {
  const abs = path.resolve(root);
  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let rel = urlPath === '/' ? '/index.html' : urlPath;
      // Prevent path traversal.
      const target = path.normalize(path.join(abs, rel));
      // Require a real separator boundary so `/root/clout` can't reach a sibling
      // `/root/clout-secrets` via a prefix match.
      if (target !== abs && !target.startsWith(abs + path.sep)) {
        res.writeHead(403).end('forbidden');
        return;
      }
      let stat;
      try {
        stat = await fs.stat(target);
      } catch {
        res.writeHead(404).end('not found');
        return;
      }
      const file = stat.isDirectory() ? path.join(target, 'index.html') : target;
      try {
        await fs.stat(file); // directory index may not exist
      } catch {
        res.writeHead(404).end('not found');
        return;
      }
      const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
      // Handle the async stream error so a mid-render file removal or race
      // doesn't throw an unhandled exception that kills the whole render.
      const rs = createReadStream(file);
      rs.on('error', () => { res.destroy(); });
      rs.pipe(res);
    } catch (err) {
      res.writeHead(500).end(String(err));
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () => new Promise((r) => server.close(r)),
  };
}
