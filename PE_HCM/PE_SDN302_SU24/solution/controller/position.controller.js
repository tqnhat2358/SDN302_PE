const db = require("../models");
const Position = require("../models/position.model");

module.exports = {
    // create a new position
    addPosition: async (req, res) => {
        try {
            const { position } = req.body;
            const newPosition = await Position.create({ position });
            res.status(201).send({ message: "Position created successfully", position: newPosition });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    //Update position
    updatePosition: async (req, res) => {
        try {
            const { position } = req.body;
            const { id } = req.params;
            const updatedPosition = await db.Position.findByIdAndUpdate
                (id, { position }, { new: true });
            res.status(200).send({ message: "Position updated successfully", position: updatedPosition });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    //delete position
    deletePosition: async (req, res) => {
        try {
            const { id } = req.params;
            await db.Position.findByIdAndDelete(id);
            res.status(200).send({ message: "Position deleted successfully" });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    //get all positions
    getAllPositions: async (req, res) => {
        try {
            const positions = await db.Position.find();
            res.status(200).send({ positions });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    //get a single position
    getPosition: async (req, res) => {
        try {
            const { id } = req.params;
            const position = await db.Position.findById(id);
            res.status(200).send({ position });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    }

};