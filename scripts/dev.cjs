const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const bin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'electron-vite.cmd')
  : path.join(root, 'node_modules', '.bin', 'electron-vite');

const child = spawn(bin, ['dev'], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
