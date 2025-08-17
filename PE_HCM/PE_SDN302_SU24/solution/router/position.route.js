const express = require("express");
const positionController = require("../controller/position.controller");
const verifyToken = require("../middlewares/verifyToken");


const PositionRouter = express.Router();

PositionRouter.post("/position", verifyToken, positionController.addPosition);
PositionRouter.put("/position/:id", verifyToken, positionController.updatePosition);
PositionRouter.delete("/position/:id", verifyToken, positionController.deletePosition);
PositionRouter.get("/positions", verifyToken, positionController.getAllPositions);
PositionRouter.get("/position/:id", verifyToken, positionController.getPosition);


module.exports = PositionRouter;