import { spawn } from 'node:child_process';

const children = [];
let shuttingDown = false;

function launch(command, args, label) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  child.on('exit', (code) => {
    if (!shuttingDown) {
      shuttingDown = true;
      for (const peer of children) {
        if (peer !== child && !peer.killed) {
          peer.kill('SIGTERM');
        }
      }
      process.exit(code ?? 0);
    }
  });
  children.push(child);
  console.log(`[dev] Started ${label}`);
  return child;
}

launch('npx', ['tsx', 'server/index.ts'], 'API server (:8787)');
launch('npx', ['vite'], 'Vite dev server (:5173)');

function handleSignal() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(0);
}

process.on('SIGINT', handleSignal);
process.on('SIGTERM', handleSignal);
