const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Define schema
const courseSchema = new Schema({
    courseName: { type: String, required: true },
    courseDescription: { type: String, required: true },
}, {
    timestamps: true
});

const Course = mongoose.model("Course", courseSchema);

module.exports = Course;