require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
const passport = require("./config/passport");

const authRoutes = require("./routes/auth");
const confessionRoutes = require("./routes/confessions");

const app = express();
const PORT = process.env.PORT || 5000;

// ──────────── Middleware ────────────
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: process.env.SESSION_SECRET || "fallback-secret",
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 24 * 60 * 60 * 1000 }, // 1 day
    })
);

app.use(passport.initialize());
app.use(passport.session());

// ──────────── API Routes ────────────
app.use("/auth", authRoutes);
app.use("/confessions", confessionRoutes);

// ──────────── Serve Frontend ────────────
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.get("/{*path}", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// ──────────── Connect DB & Start ────────────
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅  MongoDB connected");
        app.listen(PORT, () =>
            console.log(`🚀  Server running on http://localhost:${PORT}`)
        );
    })
    .catch((err) => {
        console.error("❌  MongoDB connection error:", err.message);
        process.exit(1);
    });

// ──────────── Error Handler ────────────
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message || err);
    if (req.path.includes('/auth/google/callback') || err.message?.includes('obtain access token')) {
        return res.redirect("http://localhost:3000/?error=auth_network_failed");
    }
    res.status(500).json({ error: "Internal Server Error" });
});
