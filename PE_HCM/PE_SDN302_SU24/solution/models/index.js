const mongoose = require("mongoose");
const Position = require("./position.model");
const Player = require("./player.model");
const Member = require("./member.model");

const db = {}

// Define schema
db.Position = Position;
db.Player = Player;
db.Member = Member;


module.exports = db;