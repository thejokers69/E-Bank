'use strict';

const fs = require('node:fs');
const path = require('node:path');

const source = path.join(
  __dirname,
  '../../E-bank-Backend/src/main/resources/assistant/model-catalog.json'
);
const target = path.join(
  __dirname,
  '../../appwrite-functions/ebank-assistant/src/catalog.json'
);

fs.copyFileSync(source, target);
console.log('Synced assistant model catalog to Appwrite function.');
