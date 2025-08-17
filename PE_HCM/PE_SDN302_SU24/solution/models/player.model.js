const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const playerSchema = new Schema({
    playerName: { type: String, required: true },
    team: { type: String, required: true },
    minutesPlayed: { type: Number, required: true },
    image: { type: String, required: true },
    PassingAccuracy: { type: Number, required: true },
    isCaptain: { type: Boolean, required: true },
    position: { type: mongoose.Schema.Types.ObjectId, ref: 'Position' },

}, {
    timestamps: true
});

const Player = mongoose.model("Player", playerSchema);

module.exports = Player;