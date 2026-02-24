const mongoose = require("mongoose");

const confessionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, "Confession text is required"],
    trim: true,
    maxlength: [1000, "Confession must be under 1000 characters"],
  },
  secretCode: {
    type: String,
    required: [true, "Secret code is required"],
  },
  reactions: {
    like: { type: Number, default: 0 },
    love: { type: Number, default: 0 },
    laugh: { type: Number, default: 0 },
  },
  userId: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Confession", confessionSchema);
