const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const sectionSchema = new Schema({
    sectionName: { type: String, required: true },
    sectionDescription: { type: String, required: true },
    duration: { type: Number, required: true }, 
    isMainTask: { type: Boolean, default: false },
    course: { type: Schema.Types.ObjectId, ref: "Course" },
}, {
    timestamps: true
});

const Section = mongoose.model("Section", sectionSchema);

module.exports = Section;