const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Database location
const dbFolder = process.env.DB_FOLDER || __dirname;

// Create folder if it doesn't exist
if (!fs.existsSync(dbFolder)) {
    fs.mkdirSync(dbFolder, { recursive: true });
}

// Connect to database
const dbPath = path.join(dbFolder, "cybershield.db");
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create users table
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
`).run();

console.log("CyberShield Database Connected Successfully!");

module.exports = db;