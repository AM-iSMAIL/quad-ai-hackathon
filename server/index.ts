import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiHandler } from './app.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '..');
const envPath = path.join(projectRoot, '.env');
const distDir = path.join(projectRoot, 'dist');

if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const port = Number(process.env['PORT'] ?? 8787);
const handler = createApiHandler({
  distDir: existsSync(distDir) ? distDir : undefined,
});

const server = createServer((req, res) => {
  void handler(req, res);
});

server.listen(port, '127.0.0.1', () => {
  const configured = Boolean(
    (process.env['GEMINI_API_KEY'] ?? process.env['GOOGLE_API_KEY'] ?? '').trim(),
  );
  console.log(
    `[ScamSathi API] Listening on http://127.0.0.1:${port} (Gemini configured: ${configured ? 'yes' : 'no'})`,
  );
});
