const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '../data');
const USERS_FILE = path.join(DB_PATH, 'users.json');
const FEATURES_FILE = path.join(DB_PATH, 'features.json');

async function readUsers() {
  const data = await fs.readFile(USERS_FILE, 'utf8');
  return JSON.parse(data);
}

async function writeUsers(users) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

async function readFeatures() {
  const data = await fs.readFile(FEATURES_FILE, 'utf8');
  return JSON.parse(data);
}

async function writeFeatures(features) {
  await fs.writeFile(FEATURES_FILE, JSON.stringify(features, null, 2));
}

module.exports = { readUsers, writeUsers, readFeatures, writeFeatures, USERS_FILE, FEATURES_FILE, DB_PATH };
