const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const memberSchema = new Schema({
    username: {
        type: String, required: true,
    },
    password: {
        type: String,
        require: true
    }
}, {
    timestamps: true
});

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;