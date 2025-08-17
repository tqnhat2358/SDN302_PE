const db = require("../models");

module.exports = {
    createSection: async (req, res) => {
        try {
            const section = await db.Section.create(req.body);
            res.status(201).send({ section });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    getAllSections: async (req, res) => {
        try {
            const sections = await db.Section.find().populate("course");
            const courses = await db.Course.find();
            res.render('pages/dashboard', { sections, courses });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    getSectionById: async (req, res) => {
        try {
            const { id } = req.params;
            const section = await db.Section.findById(id);
            res.status(200).send({ section });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    updateSection: async (req, res) => {
        try {
            const { id } = req.params;
            await db.Section.findByIdAndUpdate(id, req.body);
            res.status(200).send({ message: "Section updated successfully" });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    deleteSection: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(id);
            await db.Section.findByIdAndDelete(id);
            res.status(200).send({ message: "Section deleted successfully" });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

};
