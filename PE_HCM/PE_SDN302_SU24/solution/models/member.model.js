const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const memberSchema = new Schema({
    key: { type: String, required: true },
    code: { type: String, required: true },

}, {
    timestamps: true
});

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;