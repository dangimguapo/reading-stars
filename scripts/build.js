// @ts-check
'use strict';
const { copyFile, mkdir, rm } = require('node:fs/promises');
const { join } = require('node:path');
(async () => { const output = join(__dirname, '..', 'dist'); await rm(output, { recursive: true, force: true }); await mkdir(output); await Promise.all(['index.html', 'lessons.js', 'server.js', 'package.json'].map((file) => copyFile(join(__dirname, '..', file), join(output, file)))); console.log('Production files written to dist/.'); })().catch((error) => { console.error(error.message); process.exitCode = 1; });
