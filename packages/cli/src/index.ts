#!/usr/bin/env node

import * as fs from 'fs';
import { runCli } from './compiler';

const nodeFsIo = {
  readFile: (path: string) => fs.readFileSync(path, 'utf-8'),
  writeFile: (path: string, content: string | Uint8Array) => fs.writeFileSync(path, content),
};

const result = await runCli(process.argv.slice(2), nodeFsIo);
if (result.stderr) {
  console.error(result.stderr);
}
if (result.stdout) {
  console.log(result.stdout);
}
process.exit(result.code);
