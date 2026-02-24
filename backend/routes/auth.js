const router = require("express").Router();
const passport = require("passport");

// Redirect to Google consent screen
router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"], prompt: "select_account" })
);

// Google callback
router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/" }),
    (req, res) => {
        res.redirect("/");
    }
);

// Get current user
router.get("/user", (req, res) => {
    if (req.isAuthenticated()) {
        return res.json({
            loggedIn: true,
            displayName: req.user.displayName,
            photo: req.user.photo,
        });
    }
    res.json({ loggedIn: false });
});

// Logout
router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.redirect("/");
    });
});

module.exports = router;
