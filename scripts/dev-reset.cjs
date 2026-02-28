const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');

if (process.platform === 'win32') {
  const escapedRoot = root.replace(/'/g, "''");
  const psScript = `
    $root='${escapedRoot}';
    $targets = Get-CimInstance Win32_Process | Where-Object {
      ($_.Name -eq 'electron.exe' -and $_.CommandLine -like "*$root*") -or
      ($_.Name -eq 'node.exe' -and $_.CommandLine -like "*$root*" -and $_.CommandLine -match 'electron-vite|scripts\\\\dev\\.cjs')
    };
    foreach ($proc in $targets) {
      Stop-Process -Id $proc.ProcessId -Force -ErrorAction SilentlyContinue;
    }
  `;

  spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    stdio: 'inherit'
  });
}

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const runDev = spawn('node', [path.join(root, 'scripts', 'dev.cjs')], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

runDev.on('exit', (code) => {
  process.exit(code ?? 0);
});

