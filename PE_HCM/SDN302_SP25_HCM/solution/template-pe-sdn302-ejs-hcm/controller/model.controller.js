const jwt = require("jsonwebtoken");
const db = require("../models");
//const Model =require("../models/model.model");

module.exports = {
    getAllModels: async (req, res) => {
        try {
            const models = await db.Model.find();
            res.status(200).json(models);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    getModelById: async (req, res) => {
        try {
            //C1
            // const id = req.params.id;
            //C2
            const { id } = req.params;
            const model = await db.Model.findById(id);
            if (!model) {
                return res.status(404).json({ message: "Model not found" });
            }
            res.status(200).json(model);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    addModel: async (req, res) => {
        try {
            const { modelName, modelDescription } = req.body;

            console.log(req.body)

            const newModel = new db.Model({
                modelName,
                modelDescription
            });

            await newModel.save();
            res.status(201).json(newModel);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    updateModel: async (req, res) => {
        try {
            const { id } = req.params;
            const { modelName, modelDescription } = req.body;

            const updatedModel = await db.Model.findByIdAndUpdate(id, {
                modelName,
                modelDescription
            }, { new: true });

            if (!updatedModel) {
                return res.status(404).json({ message: "Model not found" });
            }

            res.status(200).json(updatedModel);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    deleteModel: async (req, res) => {
        try {
            const { id } = req.params;

            const deletedModel = await db.Model.findByIdAndDelete(id);
            if (!deletedModel) {
                return res.status(404).json({ message: "Model not found" });
            }

            res.status(200).json({ message: "Model deleted successfully" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
   

}