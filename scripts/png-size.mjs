import { readFileSync } from 'node:fs';
const b = readFileSync(process.argv[2]);
console.log('width', b.readUInt32BE(16), 'height', b.readUInt32BE(20));
