const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const betterSqliteDir = path.join(root, 'node_modules', 'better-sqlite3');

if (!fs.existsSync(betterSqliteDir)) {
  console.error('[native:prepare] better-sqlite3 is not installed.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const electronRaw = pkg.devDependencies?.electron || pkg.dependencies?.electron || '';
const match = electronRaw.match(/\d+\.\d+\.\d+/);

if (!match) {
  console.error('[native:prepare] Unable to detect Electron version from package.json.');
  process.exit(1);
}

const electronVersion = match[0];
const prebuildBin = process.platform === 'win32'
  ? path.join(root, 'node_modules', '.bin', 'prebuild-install.cmd')
  : path.join(root, 'node_modules', '.bin', 'prebuild-install');

if (!fs.existsSync(prebuildBin)) {
  console.error('[native:prepare] prebuild-install is missing. Run npm install first.');
  process.exit(1);
}

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

console.log(`[native:prepare] Preparing better-sqlite3 for Electron ${electronVersion}...`);

const result = spawnSync(
  prebuildBin,
  ['-r', 'electron', '-t', electronVersion],
  {
    cwd: betterSqliteDir,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  }
);

if (result.status !== 0) {
  console.error('[native:prepare] Failed to fetch native binding.');
  process.exit(result.status ?? 1);
}

console.log('[native:prepare] Native binding ready.');
