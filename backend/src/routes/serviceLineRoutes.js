const express = require('express');
const router = express.Router();
const serviceLineController = require('../controllers/serviceLineController');
const { authenticateToken, isManager } = require('../middleware/auth');

// Public route to get all service lines
router.get('/', authenticateToken, serviceLineController.getAllServiceLines);

// Protected routes for managers only
router.post('/', authenticateToken, isManager, serviceLineController.createServiceLine);
router.put('/:id', authenticateToken, isManager, serviceLineController.updateServiceLine);
router.delete('/:id', authenticateToken, isManager, serviceLineController.deleteServiceLine);

module.exports = router;
