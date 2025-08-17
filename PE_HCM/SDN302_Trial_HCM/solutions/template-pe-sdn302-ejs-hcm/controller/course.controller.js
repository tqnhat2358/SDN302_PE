const db = require("../models");

module.exports = {
    createCourse: async (req, res) => {
        try {
            const course = await db.Course.create(req.body);
            res.status(201).send({ course });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    getAllCourses: async (req, res) => {
        try {
            const courses = await db.Course.find();
            res.status(200).send({ courses });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    getCourseById: async (req, res) => {
        try {
            const { id } = req.params;
            const course = await db.Course.findById(id);
            res.status(200).send({ course });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    updateCourse: async (req, res) => {
        try {
            const { id } = req.params;
            await db.Course.findByIdAndUpdate(id, req.body);
            res.status(200).send({ message: "Course updated successfully" });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    deleteCourse: async (req, res) => {
        try {
            const { id } = req.params;
            await db.Course.findByIdAndDelete(id);
            res.status(200).send({ message: "Course deleted successfully" });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

};