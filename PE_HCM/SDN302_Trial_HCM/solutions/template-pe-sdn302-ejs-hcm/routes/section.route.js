const express = require('express');
const sectionRouter = express.Router();
const sectionController = require('../controller/section.controller');
const verifyToken = require('../middlewares/verifyToken');
const authMiddleware = require('../middlewares/authMiddleware');

sectionRouter.get('/', authMiddleware, sectionController.getAllSections);
sectionRouter.post('/', verifyToken, sectionController.createSection);
sectionRouter.get('/:id', sectionController.getSectionById);
sectionRouter.put('/:id', verifyToken, sectionController.updateSection);
sectionRouter.delete('/:id', verifyToken, sectionController.deleteSection);

module.exports = sectionRouter;