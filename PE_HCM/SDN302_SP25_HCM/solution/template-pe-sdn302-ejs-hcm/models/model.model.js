const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const modelSchema = new Schema({
    modelName: { type: String, required: true, unique: true },
    modelDescription: { type: String, required: true },
}, {
    timestamps: true,
});

const Model = mongoose.model("Model", modelSchema);

module.exports = Model;