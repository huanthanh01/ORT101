const { spawn } = require('child_process');
const path = require('path');

function runProcess(name, cwd) {
  const child = spawn('npm run dev', {
    cwd,
    stdio: 'inherit',
    shell: true,
  });

  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const rootDir = path.resolve(__dirname, '..');
const serverProc = runProcess('server', path.join(rootDir, 'server'));
const clientProc = runProcess('client', path.join(rootDir, 'client'));

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
