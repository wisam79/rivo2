import electronMain from 'electron/main';
console.log('default type', typeof electronMain);
console.log('keys', Object.keys(electronMain).slice(0,20));
process.exit(0);
