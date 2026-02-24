const router = require("express").Router();
const bcrypt = require("bcryptjs");
const Confession = require("../models/Confession");

// ---------- helpers ----------
function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) return next();
    return res.status(401).json({ error: "You must be logged in to post a confession." });
}

// ---------- GET /confessions ----------
router.get("/", async (req, res) => {
    try {
        const confessions = await Confession.find()
            .select("-secretCode -userId") // never expose these
            .sort({ createdAt: -1 });
        res.json(confessions);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch confessions." });
    }
});

// ---------- POST /confessions ----------
router.post("/", isAuthenticated, async (req, res) => {
    try {
        const { text, secretCode } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ error: "Confession text is required." });
        }
        if (!secretCode || secretCode.length < 4) {
            return res.status(400).json({ error: "Secret code must be at least 4 characters." });
        }

        const hashedCode = await bcrypt.hash(secretCode, 10);

        const confession = await Confession.create({
            text: text.trim(),
            secretCode: hashedCode,
            userId: req.user.googleId,
        });

        // return without sensitive fields
        const { secretCode: _, userId: __, ...safe } = confession.toObject();
        res.status(201).json(safe);
    } catch (err) {
        res.status(500).json({ error: "Failed to create confession." });
    }
});

// ---------- PUT /confessions/:id ----------
router.put("/:id", async (req, res) => {
    try {
        const { text, secretCode } = req.body;

        if (!secretCode) {
            return res.status(400).json({ error: "Secret code is required." });
        }
        if (!text || !text.trim()) {
            return res.status(400).json({ error: "Confession text is required." });
        }

        const confession = await Confession.findById(req.params.id);
        if (!confession) {
            return res.status(404).json({ error: "Confession not found." });
        }

        const match = await bcrypt.compare(secretCode, confession.secretCode);
        if (!match) {
            return res.status(403).json({ error: "Incorrect secret code." });
        }

        confession.text = text.trim();
        await confession.save();

        const { secretCode: _, userId: __, ...safe } = confession.toObject();
        res.json(safe);
    } catch (err) {
        res.status(500).json({ error: "Failed to update confession." });
    }
});

// ---------- DELETE /confessions/:id ----------
router.delete("/:id", async (req, res) => {
    try {
        const { secretCode } = req.body;

        if (!secretCode) {
            return res.status(400).json({ error: "Secret code is required." });
        }

        const confession = await Confession.findById(req.params.id);
        if (!confession) {
            return res.status(404).json({ error: "Confession not found." });
        }

        const match = await bcrypt.compare(secretCode, confession.secretCode);
        if (!match) {
            return res.status(403).json({ error: "Incorrect secret code." });
        }

        await confession.deleteOne();
        res.json({ message: "Confession deleted." });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete confession." });
    }
});

// ---------- POST /confessions/:id/react ----------
router.post("/:id/react", async (req, res) => {
    try {
        const { type } = req.body; // "like" | "love" | "laugh"

        if (!["like", "love", "laugh"].includes(type)) {
            return res.status(400).json({ error: "Invalid reaction type." });
        }

        const confession = await Confession.findByIdAndUpdate(
            req.params.id,
            { $inc: { [`reactions.${type}`]: 1 } },
            { new: true }
        ).select("-secretCode -userId");

        if (!confession) {
            return res.status(404).json({ error: "Confession not found." });
        }

        res.json(confession);
    } catch (err) {
        res.status(500).json({ error: "Failed to add reaction." });
    }
});

module.exports = router;
