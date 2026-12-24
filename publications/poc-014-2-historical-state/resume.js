// SPDX-License-Identifier: Apache-2.0
'use strict';
// Read a checkpoint from disk in a fresh process. The suffix arrives on stdin.
const fs = require('node:fs');
const {restore,append,report} = require('./method');
const {scope, suffix} = JSON.parse(fs.readFileSync(0, 'utf8'));
const checkpoint = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
process.stdout.write(JSON.stringify(report(append(restore(scope, checkpoint), suffix))));
