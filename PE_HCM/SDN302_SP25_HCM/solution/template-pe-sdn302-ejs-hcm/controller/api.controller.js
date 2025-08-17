const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../models");

module.exports = {
    login: async (req, res) => {
        try {
            const { us, pa } = req.body;

            const user = await db.User.findOne({ us });

            if (!user) {
                return res.render('pages/index', { error: 'Invalid username' })
            }

            if (!user) {
                return res.status(404).send({ message: "User not found" });
            }

            const isPasswordValid = await bcryptjs.compare(pa, user.pa);

            if (!isPasswordValid) {
                return res.render('pages/index', { error: 'Invalid password' })
            }

            if (!isPasswordValid) {
                return res.status(401).send({ message: "Invalid password" });
            }

            const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
                expiresIn: "1h"
            });
            
            res.cookie("token", token, {
                httpOnly: true,
                secure: false,
            })
            res.redirect('/devices');

        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    register: async (req, res) => {
        try {
            const { email, password, name } = req.body;
            const user = await db.User.findOne({ email });
            if (user) {
                return res.status(400).send({ message: "User already exists" });
            }

            const hashedPassword = await bcryptjs.hash(password, 10);
            const newUser = new db.User({
                email,
                password: hashedPassword,
                name
            });

            await newUser.save();
            res.status(201).send({
                message: "User created successfully",
                user: newUser
            });
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    }

};

