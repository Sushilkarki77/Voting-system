const fs = require('fs').promises;
const { DB_PATH, USERS_FILE, FEATURES_FILE } = require('../config/db');

async function initDB() {
  await fs.mkdir(DB_PATH, { recursive: true });

  try { await fs.access(USERS_FILE); } 
  catch { await fs.writeFile(USERS_FILE, JSON.stringify([])); }

  try { await fs.access(FEATURES_FILE); } 
  catch {
    const initialFeatures = [
      { id: 1, title: "Dark Mode Support", description: "Better UX at night", authorId: "system", authorUsername: "system", votes: 5, voters: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    ];
    await fs.writeFile(FEATURES_FILE, JSON.stringify(initialFeatures, null, 2));
  }

  console.log("✅ Database initialized");
}

module.exports = { initDB };
