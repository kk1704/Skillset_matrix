const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const { authenticateToken, isManager } = require('../middleware/auth');

// Public route to get all vendors
router.get('/', authenticateToken, vendorController.getAllVendors);

// Protected routes for managers only
router.post('/', authenticateToken, isManager, vendorController.createVendor);
router.put('/:id', authenticateToken, isManager, vendorController.updateVendor);
router.delete('/:id', authenticateToken, isManager, vendorController.deleteVendor);

module.exports = router;
