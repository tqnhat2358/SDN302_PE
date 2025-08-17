const db = require('../models');

module.exports = {
    getAll: async (req, res) => {
        try {
            const players = await db.Player.find();
            res.status(200).send({ players });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    addPlayer: async (req, res) => {
        try {
            const newPlayer = await db.Player.create(req.body);
            res.status(201).send({ message: "Player created successfully", player: newPlayer });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    getDashboard: async (req, res) => {
        try {
            const players = await db.Player.find().populate('position');
            const positions = await db.Position.find();
            res.render('pages/dashboard', { players, positions });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    }
}