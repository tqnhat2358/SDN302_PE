const express = require("express");
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcryptjs = require("bcryptjs");
const verifyToken = require("../middlewares/verifyToken");

const ApiRouter = express.Router();

//register
ApiRouter.post('/register', async (req, res) => {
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
});


ApiRouter.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const employee = await db.Employee.findOne({ "account.email": email });

        const isPasswordValid = await bcryptjs.compare(password, employee.account.password);

        if (!isPasswordValid) {
            return res.status(401).send({ message: "Invalid password" });
        }

        const token = jwt.sign({ employeeId: employee._id, email: employee.account.email }, process.env.JWT_SECRET, {
            expiresIn: "1h"
        });

        res.status(200).send(
            {
                message: "Login successful",
                token
            }
        );
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

ApiRouter.get('/protected', verifyToken, async (req, res) => {
    const { email, employeeId } = req;

    const employee = await db.Employee.findById(employeeId).populate("department", "name -_id");

    res.json({
        message: 'This is a protected route',
        user: {
            id: req.employeeId,
            email: req.email,
            department: employee.department.name
        }
    });
});

//get all employees
ApiRouter.get('/employees/list', async (req, res) => {
    try {
        const employees = await db.Employee.find().populate("department", "-_id").populate("jobs")
        const formatEmployees = employees.map(employee => ({
            employeeID: employee._id,
            fullName: `${employee.name.firstName} ${employee.name.middleName} ${employee.name.lastName}`,
            dob: employee.dateOfBirth,
            gender: employee.gender,
            department: employee.department.name,
            manager: employee.manager,
            dependents: employee.dependents.map(dependent => ({
                name: dependent.fullName,
                relation: dependent.relation
            })),
        }))

        res.status(200).send(formatEmployees);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

ApiRouter.get('/departments/:departmentId', verifyToken, async (req, res) => {
    try {
        const { departmentId } = req.params;
        const department = await db.Department.findById(departmentId);

        if (!department) {
            return res.status(404).send({ message: "Department not found" });
        }

        let employees = await db.Employee.find({ department: departmentId })

        const manager = await db.Employee.findOne({ department: departmentId, manager: null });

        //Filter employees
        employees = employees.filter(employee => employee.manager !== null);

        const result = {
            department: department.name,
            manager: manager ? `${manager.name.firstName} ${manager.name.middleName} ${manager.name.lastName}` : "",
            employees: employees.map(employee => ({
                id: employee._id,
                fullName: `${employee.name.firstName} ${employee.name.middleName} ${employee.name.lastName}`,
            }))

        }

        res.status(200).send(result);


    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

//Create department 
ApiRouter.post('/departments/create', async (req, res) => {
    try {
        const { name, description, employees } = req.body;

        if (!name) {
            return res.status(400).json({
                "error": {
                    "status": 400,
                    "message": "Deparment name is required"
                }
            }
            )
        }

        const deparmentExists = await db.Department.findOne({ name });

        if (deparmentExists) {
            return res.status(400).json({
                "error": {
                    "status": 400,
                    "message": `Department ${name} exists`
                }
            }
            )
        }

        for (let employeeData of employees) {
            const { name } = employeeData;
            if (!name.firstName || !name.lastName) {
                return res.status(400).json({
                    "error": {
                        "status": 400,
                        "message": `Employee name must have firstName and lastName`
                    }
                }
                )
            }
        }

        //Check email of employees are unique
        for (let employeeData of employees) {
            const { account } = employeeData;
            const employee = await db.Employee.findOne({ "account.email": account.email });
            if (employee) {
                return res.status(400).json({
                    "error": {
                        "status": 400,
                        "message": `Email ${account.email} exists`
                    }
                }
                )
            }
        }

        //Check password of employee must have at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character 
        for (let employeeData of employees) {
            const { account } = employeeData;
            const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/;
            if (!passwordRegex.test(account.password)) {
                return res.status(400).json({
                    "error": {
                        "status": 400,
                        "message": `Password must have at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character`
                    }
                }
                )
            }
        }

        const newDepartment = new db.Department({ name, description });
        await newDepartment.save();

        for (let employeeData of employees) {
            let { name, dateOfBirth, gender, account } = employeeData;
            let hashedPassword = await bcryptjs.hash(account.password, 10);

            const newEmployee = new db.Employee({
                name,
                dateOfBirth,
                gender,
                department: newDepartment._id,
                account: {
                    email: account.email,
                    password: hashedPassword
                }
            });

            await newEmployee.save();
        }


        const result = {
            departmentId: newDepartment._id,
            departmentName: newDepartment.name,
            employeesList: employees.map(employeeData => ({
                name: `${employeeData.name.firstName} ${employeeData.name.middleName} ${employeeData.name.lastName}`

            }))

        }

        res.status(201).send({
            message: "Department created successfully",
            result: result


        });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});





module.exports = ApiRouter;
