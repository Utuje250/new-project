require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3');
const { promisify } = require('util');
const bcrypt = require('bcrypt');

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'SRMS';
const SQLITE_FILE = path.join(__dirname, `${DB_NAME}.sqlite`);

let useSqlite = false;
let pool = null;

async function createSqliteDb() {
  const db = new sqlite3.Database(SQLITE_FILE);
  const _origRun = db.run.bind(db);
  db.run = (sql, params = []) => new Promise((resolve, reject) => {
    _origRun(sql, params, function (err) {
      if (err) return reject(err);
      return resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
  db.get = promisify(db.get.bind(db));
  db.all = promisify(db.all.bind(db));
  db.exec = promisify(db.exec.bind(db));
  db.close = promisify(db.close.bind(db));
  useSqlite = true;
  pool = db;
  console.log('Using SQLite fallback database:', SQLITE_FILE);
}

async function init() {
  try {
    pool = await mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASS,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      multipleStatements: true,
    });
    await pool.query('SELECT 1');
    console.log('Connected to MySQL database.');
  } catch (err) {
    console.warn('MySQL unavailable, falling back to SQLite:', err.message);
    await createSqliteDb();
  }
  await ensureSchema();
}

async function ensureSchema() {
  if (useSqlite) {
    await pool.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS Users (
        UserID INTEGER PRIMARY KEY AUTOINCREMENT,
        UserName TEXT NOT NULL UNIQUE,
        Password TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS Items (
        ItemID INTEGER PRIMARY KEY AUTOINCREMENT,
        ItemName TEXT NOT NULL,
        Specification TEXT,
        UnitMeasure TEXT,
        Quantity INTEGER DEFAULT 0,
        UnitPrice REAL DEFAULT 0.00,
        TotalQuantity INTEGER DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS Sales (
        SaleID INTEGER PRIMARY KEY AUTOINCREMENT,
        SaleDate TEXT NOT NULL,
        CustomerName TEXT,
        TotalPrice REAL DEFAULT 0.00
      );
      CREATE TABLE IF NOT EXISTS SaleDetail (
        SaleDetailID INTEGER PRIMARY KEY AUTOINCREMENT,
        SaleID INTEGER NOT NULL,
        ItemID INTEGER NOT NULL,
        QuantitySold INTEGER DEFAULT 0,
        SubTotalPrice REAL DEFAULT 0.00,
        FOREIGN KEY (SaleID) REFERENCES Sales(SaleID) ON DELETE CASCADE,
        FOREIGN KEY (ItemID) REFERENCES Items(ItemID) ON DELETE RESTRICT
      );
    `);
  } else {
    await pool.query(`
      CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;
      USE \`${DB_NAME}\`;
      CREATE TABLE IF NOT EXISTS Users (
        UserID INT AUTO_INCREMENT PRIMARY KEY,
        UserName VARCHAR(100) NOT NULL UNIQUE,
        Password VARCHAR(255) NOT NULL
      );
      CREATE TABLE IF NOT EXISTS Items (
        ItemID INT AUTO_INCREMENT PRIMARY KEY,
        ItemName VARCHAR(200) NOT NULL,
        Specification VARCHAR(500),
        UnitMeasure VARCHAR(50),
        Quantity INT DEFAULT 0,
        UnitPrice DECIMAL(12,2) DEFAULT 0.00,
        TotalQuantity INT DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS Sales (
        SaleID INT AUTO_INCREMENT PRIMARY KEY,
        SaleDate DATETIME NOT NULL,
        CustomerName VARCHAR(200),
        TotalPrice DECIMAL(12,2) DEFAULT 0.00
      );
      CREATE TABLE IF NOT EXISTS SaleDetail (
        SaleDetailID INT AUTO_INCREMENT PRIMARY KEY,
        SaleID INT NOT NULL,
        ItemID INT NOT NULL,
        QuantitySold INT DEFAULT 0,
        SubTotalPrice DECIMAL(12,2) DEFAULT 0.00,
        FOREIGN KEY (SaleID) REFERENCES Sales(SaleID) ON DELETE CASCADE,
        FOREIGN KEY (ItemID) REFERENCES Items(ItemID) ON DELETE RESTRICT
      );
    `);
  }
  
  // Create admin user if it doesn't exist
  await createAdminUser();
}

async function createAdminUser() {
  const adminUsername = 'admin';
  const adminPassword = 'admin123';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  
  try {
    // First check if admin user already exists
    const [rows] = await query('SELECT * FROM Users WHERE UserName = ?', [adminUsername]);
    if (rows && rows.length > 0) {
      console.log('Admin user already exists.');
      return;
    }
    
    // Create admin user if it doesn't exist
    if (useSqlite) {
      await query('INSERT OR IGNORE INTO Users (UserName, Password) VALUES (?, ?)', [adminUsername, hashedPassword]);
    } else {
      await query('INSERT IGNORE INTO Users (UserName, Password) VALUES (?, ?)', [adminUsername, hashedPassword]);
    }
    console.log('Admin user created successfully.');
  } catch (err) {
    console.warn('Could not create admin user:', err.message);
  }
}

async function query(sql, params = []) {
  if (useSqlite) {
    const normalizedSql = sql.replace(/\bSRMS\./gi, '');
    const trimmed = normalizedSql.trim().toUpperCase();
    if (/^(INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK)/.test(trimmed)) {
      const result = await pool.run(normalizedSql, params);
      return [{ insertId: result.lastID, affectedRows: result.changes }, null];
    }
    const rows = await pool.all(normalizedSql, params);
    return [rows, null];
  }
  return pool.query(sql, params);
}

async function execute(sql, params = []) {
  return query(sql, params);
}

async function getConnection() {
  if (!useSqlite) {
    const conn = await pool.getConnection();
    return conn;
  }
  return {
    query: async (sql, params = []) => {
      const normalizedSql = sql.replace(/\bSRMS\./gi, '');
      const trimmed = normalizedSql.trim().toUpperCase();
      if (/^(INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK)/.test(trimmed)) {
        const result = await pool.run(normalizedSql, params);
        return [{ insertId: result.lastID, affectedRows: result.changes }, null];
      }
      const rows = await pool.all(normalizedSql, params);
      return [rows, null];
    },
    execute: async (sql, params = []) => {
      const result = await pool.run(sql, params);
      return [result, null];
    },
    beginTransaction: async () => pool.exec('BEGIN TRANSACTION;'),
    commit: async () => pool.exec('COMMIT;'),
    rollback: async () => pool.exec('ROLLBACK;'),
    release: () => {},
  };
}

module.exports = {
  init,
  query,
  execute,
  getConnection,
  useSqlite: () => useSqlite,
};