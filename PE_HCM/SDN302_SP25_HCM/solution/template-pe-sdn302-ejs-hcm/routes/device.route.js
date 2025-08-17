const express = require('express');
const deviceController = require('../controller/device.controller');
const authMiddleware = require('../middlewares/authMiddleware');


const DeviceRouter = express.Router();

DeviceRouter.get("/add", deviceController.getAddDevicePage);
DeviceRouter.get("/update/:id", deviceController.getUpdateDevicePage);


DeviceRouter.post("/update/:id", authMiddleware, deviceController.updateDevice);
DeviceRouter.get("/", authMiddleware, deviceController.getDashboard);
DeviceRouter.post("/delete/:id", authMiddleware, deviceController.deleteDevice);

DeviceRouter.post("/add", authMiddleware, deviceController.addDevice);


module.exports = DeviceRouter;