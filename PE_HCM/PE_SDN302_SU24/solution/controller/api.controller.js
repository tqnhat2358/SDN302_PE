const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../models");

module.exports = {
    // This is the login function that is called when the user logs in
    login: async (req, res) => {
        try {
            const { key, code } = req.body;
            console.log(key, code);

            const member = await db.Member.findOne({ key });
            if (!member) {
                return res.status(404).send({ message: "Member not found" });
            }

            // const isPasswordValid = await bcryptjs.compare(code, user.code);

            // if (!isPasswordValid) {
            //     return res.status(401).send({ message: "Invalid password" });
            // }

            const token = jwt.sign({ memberId: member._id }, process.env.JWT_SECRET, {
                expiresIn: "1h"
            });

            res.status(200).send({ token });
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

