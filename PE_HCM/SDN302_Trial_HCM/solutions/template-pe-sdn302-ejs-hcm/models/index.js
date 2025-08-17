const mongoose = require("mongoose");
const Course = require("./course.model");
const Section = require("./section.model");
const Member = require("./member.model");

const db = {}

// Define schema
db.Member = Member;
db.Course = Course;
db.Section = Section;

module.exports = db;