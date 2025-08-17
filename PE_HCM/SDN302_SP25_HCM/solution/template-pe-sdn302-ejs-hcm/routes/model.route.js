const express = require('express');
const modelController = require('../controller/model.controller');
const verifyToken = require('../middlewares/verifyToken');

const ModelRouter = express.Router();

ModelRouter.get('/', verifyToken, modelController.getAllModels);
ModelRouter.get('/:id', verifyToken, modelController.getModelById);
ModelRouter.post('/', verifyToken, modelController.addModel);
ModelRouter.put('/:id', verifyToken, modelController.updateModel);
ModelRouter.delete('/:id', verifyToken, modelController.deleteModel);


module.exports = ModelRouter;