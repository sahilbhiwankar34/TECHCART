const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();
const ROOT_DIR = path.join(__dirname, "..");
const JWT_SECRET = process.env.JWT_SECRET;

// Configure CORS (supports comma-separated ALLOWED_ORIGINS in production)
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors(
    allowedOrigins
      ? {
          origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
              callback(null, true);
              return;
            }
            callback(new Error("Not allowed by CORS"));
          },
        }
      : undefined
  )
);

app.use(express.json());
app.disable("x-powered-by");

// =====================================
// JWT AUTHENTICATION MIDDLEWARE
// =====================================

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Please login first.",
    });
  }

  if (!JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured.",
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
      return res.status(403).json({
        message: "Invalid or expired token. Please login again.",
      });
    }

    req.user = decodedUser;
    next();
  });
}

// =====================================
// HEALTH CHECK API
// =====================================

app.get("/api/health", (req, res) => {
  db.query("SELECT 1", (err) => {
    if (err) {
      return res.status(503).json({
        status: "degraded",
        database: "disconnected",
      });
    }

    res.json({
      status: "ok",
      service: "TechCart Backend",
      database: "connected",
    });
  });
});

// =====================================
// GET ALL PRODUCTS
// =====================================

app.get("/api/products", (req, res) => {
  const sql = "SELECT * FROM products";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching products:", err.message);
      return res.status(500).json({
        error: "Unable to fetch products",
      });
    }

    res.json(results);
  });
});

// =====================================
// GET ALL CUSTOMERS (PROTECTED)
// =====================================

app.get("/api/users", authenticateToken, (req, res) => {
  const sql = "SELECT id, name, email, created_at FROM users";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching users:", err.message);
      return res.status(500).json({
        error: "Unable to fetch users",
      });
    }

    res.json(results);
  });
});

// =====================================
// PROTECTED USER PROFILE API
// =====================================

app.get("/api/profile", authenticateToken, (req, res) => {
  const sql = `
    SELECT id, name, email, created_at
    FROM users
    WHERE id = ?
  `;

  db.query(sql, [req.user.id], (err, results) => {
    if (err) {
      console.error("Error fetching profile:", err.message);
      return res.status(500).json({
        message: "Unable to fetch profile.",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "Profile fetched successfully!",
      user: results[0],
    });
  });
});

// =====================================
// USER REGISTRATION
// =====================================

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid name and email.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const checkSql = "SELECT id FROM users WHERE email = ?";

    db.query(checkSql, [cleanEmail], async (err, results) => {
      if (err) {
        console.error("Registration lookup error:", err.message);
        return res.status(500).json({
          message: "Database error.",
        });
      }

      if (results.length > 0) {
        return res.status(409).json({
          message: "Email is already registered.",
        });
      }

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const insertSql = `
          INSERT INTO users (name, email, password)
          VALUES (?, ?, ?)
        `;

        db.query(insertSql, [cleanName, cleanEmail, hashedPassword], (err, result) => {
          if (err) {
            console.error("Registration insert error:", err.message);
            return res.status(500).json({
              message: "Registration failed.",
            });
          }

          res.status(201).json({
            message: "Registration successful!",
            userId: result.insertId,
          });
        });
      } catch (error) {
        console.error("Password hashing error:", error.message);
        res.status(500).json({
          message: "Password processing failed.",
        });
      }
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({
      message: "Something went wrong.",
    });
  }
});

// =====================================
// USER LOGIN
// =====================================

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  if (!JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured.",
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [cleanEmail], async (err, results) => {
    if (err) {
      console.error("Login lookup error:", err.message);
      return res.status(500).json({
        message: "Database error.",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    try {
      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid email or password.",
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
        },
        JWT_SECRET,
        {
          expiresIn: "1h",
        }
      );

      res.json({
        message: "Login successful!",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      console.error("Login error:", error.message);
      res.status(500).json({
        message: "Login failed.",
      });
    }
  });
});

// Unknown API route handler
app.use("/api", (req, res) => {
  res.status(404).json({
    message: "API endpoint not found.",
  });
});

// =====================================
// SAFE STATIC FRONTEND SERVING
// (Explicit allowlist prevents exposing .env, BACKEND/, or .git/)
// =====================================

app.use("/images", express.static(path.join(ROOT_DIR, "images")));

const PUBLIC_FILES = new Set([
  "index.html",
  "cart.html",
  "login.html",
  "register.html",
  "profile.html",
  "styles.css",
  "script.js",
  "cart.js",
  "login.js",
  "register.js",
  "profile.js",
  "robots.txt",
  "sitemap.xml",
  "google8f10190472d8460b.html",
  "googlef0cfc2c4b6e6c452.html",
]);

app.get("/", (req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

PUBLIC_FILES.forEach((fileName) => {
  app.get(`/${fileName}`, (req, res) => {
    res.sendFile(path.join(ROOT_DIR, fileName));
  });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TechCart Server running on port ${PORT}`);
});
