const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const positionSchema = new Schema({
    position: { type: String, required: true },
},{
    timestamps: true
});

const Position = mongoose.model("Position", positionSchema);

module.exports = Position;