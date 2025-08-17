const jwt = require("jsonwebtoken");
const db = require("../models");
const { get } = require("mongoose");
//const Model =require("../models/model.model");

module.exports = {
    getDashboard: async (req, res) => {
        try {
            const devices = await db.Device.find().populate('model');
            res.status(200).render('pages/dashboard', { devices });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    deleteDevice: async (req, res) => {
        try {
            const { id } = req.params;
            const device = await db.Device.findByIdAndDelete(id);
            if (!device) {
                return res.status(404).json({ message: "Device not found" });
            }
            res.redirect('/devices');
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    addDevice: async (req, res) => {
        try {
            const { deviceName, deviceDescription, cost, saleOff, isFamous, model } = req.body;
            console.log(req.body)

            const newDevice = new db.Device({
                deviceName,
                deviceDescription,
                cost,
                saleOff: Number(saleOff) / 100,
                isFamous,
                model: model
            });

            await newDevice.save();
            res.redirect('/devices');
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    updateDevice: async (req, res) => {
        try {
            const { id } = req.params;
            const { deviceName, deviceDescription, cost, saleOff, isFamous, model } = req.body;

            const updatedDevice = await db.Device.findByIdAndUpdate(id, {
                deviceName,
                deviceDescription,
                cost,
                saleOff: Number(saleOff) / 100,
                isFamous, 
                model: model 
            }, { new: true });

            if (!updatedDevice) {
                return res.status(404).json({ message: "Device not found" });
            }

            res.redirect('/devices');
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },
    getAddDevicePage: async (req, res) => {
        const models = await db.Model.find();
        console.log("Models:", models);

        res.render('pages/addDevice', { models });
    },
    getUpdateDevicePage: async (req, res) => {
        const { id } = req.params;
        try {
            const device = await db.Device.findById(id).populate('model');
            if (!device) {
                return res.status(404).json({ message: "Device not found" });
            }
            const models = await db.Model.find();
            res.render('pages/updateDevice', { device, models });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }


}