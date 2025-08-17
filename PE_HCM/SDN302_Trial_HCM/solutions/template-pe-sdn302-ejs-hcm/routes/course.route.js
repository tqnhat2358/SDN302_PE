const express = require('express');
const courseRouter = express.Router();
const courseController = require('../controller/course.controller');
const verifyToken = require('../middlewares/verifyToken');

courseRouter.get('/', verifyToken, courseController.getAllCourses);
courseRouter.post('/', verifyToken, courseController.createCourse);
courseRouter.get('/:id', verifyToken, courseController.getCourseById);
courseRouter.put('/:id', verifyToken, courseController.updateCourse);
courseRouter.delete('/:id', verifyToken, courseController.deleteCourse);


module.exports = courseRouter;

