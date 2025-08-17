const mongoose = require("mongoose");
const User = require("./user.model");
const Model = require("./model.model");
const Device = require("./device.model");

const db = {}

// Define schema
db.User = User;
db.Model = Model;
db.Device = Device;

module.exports = db;