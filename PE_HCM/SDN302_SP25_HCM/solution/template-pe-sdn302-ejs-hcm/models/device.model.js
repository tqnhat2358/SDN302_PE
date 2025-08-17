const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const deviceSchema = new Schema({
    deviceName: { type: String, required: true, unique: true },
    deviceDescription: { type: String, required: true },
    cost: { type: Number, required: true, min: 0, max: 999999 },
    saleOff: { type: Number, required: true, max: 1 },
    isFamous: { type: Boolean, default: false },
    model: { type: Schema.Types.ObjectId, ref: "Model", required: true },
}, {
    timestamps: true,
});

const Device = mongoose.model("Device", deviceSchema);

module.exports = Device;