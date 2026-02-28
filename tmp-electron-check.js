console.log('versions', process.versions.electron, process.defaultApp);
const mod = require('electron');
console.log('electron typeof', typeof mod);
console.log('keys', Object.keys(mod).slice(0,10));
