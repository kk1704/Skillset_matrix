const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticateToken, isManager } = require('../middleware/auth');

// Public route to get all categories (e.g., for populating dropdowns)
router.get('/', authenticateToken, categoryController.getAllCategories);

// Protected routes for managers only
router.post('/', authenticateToken, isManager, categoryController.createCategory);
router.put('/:id', authenticateToken, isManager, categoryController.updateCategory);
router.delete('/:id', authenticateToken, isManager, categoryController.deleteCategory);

module.exports = router;
