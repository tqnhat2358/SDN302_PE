const express = require("express");
const playerController = require("../controller/player.controller");
const verifyToken = require("../middlewares/verifyToken");


const PlayerRouter = express.Router();

PlayerRouter.get("/players", playerController.getAll);
PlayerRouter.post("/add-player", verifyToken, playerController.addPlayer);

PlayerRouter.get("/dashboard", playerController.getDashboard);


module.exports = PlayerRouter;  