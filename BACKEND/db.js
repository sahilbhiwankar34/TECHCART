const mysql = require("mysql2");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const poolConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true,
};

// Enable SSL automatically when DB_SSL=true (required by many hosted MySQL services)
if (String(process.env.DB_SSL).toLowerCase() === "true") {
  poolConfig.ssl = {
    rejectUnauthorized: true,
  };
}

const db = mysql.createPool(poolConfig);

db.getConnection((err, connection) => {
  if (err) {
    console.error("MySQL connection failed:", err.message);
    return;
  }

  console.log("MySQL Database Connected Successfully!");
  connection.release();
});

module.exports = db;
