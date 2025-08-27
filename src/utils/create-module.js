const fs = require('fs');
const path = require('path');

const moduleName = process.argv[2];
if (!moduleName) {
  console.error('Please provide a module name');
  process.exit(1);
}

const basePath = path.join(__dirname, '../context', moduleName);
const folders = ['application', 'domain', 'infrastructure/http', 'infrastructure/repository', 'infrastructure/persistence'];

folders.forEach((folder) => {
  const folderPath = path.join(basePath, folder);
  fs.mkdirSync(folderPath, { recursive: true });
  console.log(`Created: ${folderPath}`);
});

const moduleFilePath = path.join(basePath, `${moduleName}.module.ts`);
fs.writeFileSync(
  moduleFilePath,
  `import { Module } from '@nestjs/common';

@Module({})
export class ${capitalize(moduleName)}Module {}
`
);
console.log(`Created: ${moduleFilePath}`);

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}