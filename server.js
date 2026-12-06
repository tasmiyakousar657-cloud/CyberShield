require("dotenv").config();
const express = require("express");
const db = require("./database");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

const app = express();

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET;

const PUBLIC_FOLDER = path.join(__dirname, "public");

if (!SESSION_SECRET) {
    console.error("SESSION_SECRET is missing!");
    process.exit(1);
}

if (!fs.existsSync(PUBLIC_FOLDER)) {
    console.error("Public folder not found!");
    process.exit(1);
}

if (!fs.existsSync(path.join(PUBLIC_FOLDER, "index.html"))) {
    console.error("index.html not found!");
    process.exit(1);
}

// Render proxy support
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Middleware
app.use(express.json());

app.use(session({
    name: "cybershield.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// HOMEPAGE - LOGIN REQUIRED
app.get("/", (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(PUBLIC_FOLDER, "index.html"));
});

// PROTECT HOMEPAGE
app.get("/index.html", (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(PUBLIC_FOLDER, "index.html"));
});

// LOGIN PAGE
app.get("/login.html", (req, res) => {
    res.sendFile(path.join(PUBLIC_FOLDER, "login.html"));
});

// SIGNUP PAGE
app.get("/signup.html", (req, res) => {
    res.sendFile(path.join(PUBLIC_FOLDER, "signup.html"));
});

// PROTECT DASHBOARD
app.get("/dashboard.html", (req, res) => {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(PUBLIC_FOLDER, "dashboard.html"));
});

// Static files
app.use(express.static(PUBLIC_FOLDER, {
    index: false
}));

// USER REGISTRATION
app.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must contain at least 6 characters"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            "INSERT INTO users (name, email, password) VALUES ($1, $2, $3)",
            [
                name.trim(),
                email.trim().toLowerCase(),
                hashedPassword
            ]
        );

        res.json({
            message: "Account created successfully!"
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});

// USER LOGIN
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please enter email and password"
        });
    }

    try {
        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Login failed"
                });
            }

            req.session.userId = user.id;
            req.session.userName = user.name;
            req.session.userEmail = user.email;

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({
                        message: "Session could not be saved"
                    });
                }

                res.json({
                    message: "Login successful!"
                });
            });
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});

// CHECK LOGGED-IN USER
app.get("/me", (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    res.json({
        id: req.session.userId,
        name: req.session.userName,
        email: req.session.userEmail
    });
});

// USER LOGOUT
app.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("cybershield.sid");

        res.json({
            message: "Logged out successfully!"
        });
    });
});

// START SERVER AFTER DATABASE SETUP
async function startServer() {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password TEXT NOT NULL
            )
        `);

        console.log("CyberShield PostgreSQL Connected Successfully!");

        app.listen(PORT, () => {
            console.log("Public folder:", PUBLIC_FOLDER);
            console.log(`CyberShield server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database setup failed:", error);
        process.exit(1);
    }
}

startServer();