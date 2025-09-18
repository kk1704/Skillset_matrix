const { Category, AuditLog } = require('../models');

// Helper to log actions
const logAction = async (userId, action, details) => {
    try {
        await AuditLog.create({ userId, action, details });
    } catch (error) {
        // Log to console, but don't block the main operation
        console.error('Failed to log action:', error);
    }
};

// GET /api/categories
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({ order: [['name', 'ASC']] });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching categories', error: error.message });
    }
};

// POST /api/categories
exports.createCategory = async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Category name is required.' });
    }
    try {
        const newCategory = await Category.create({ name });
        // Log this action
        await logAction(req.user.id, 'CREATE_CATEGORY', { categoryId: newCategory.id, name });
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(400).json({ message: 'Error creating category', error: error.message });
    }
};

// PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Category name is required.' });
    }
    try {
        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        const oldName = category.name;
        category.name = name;
        await category.save();
        // Log this action
        await logAction(req.user.id, 'UPDATE_CATEGORY', { categoryId: id, oldName, newName: name });
        res.json(category);
    } catch (error) {
        res.status(400).json({ message: 'Error updating category', error: error.message });
    }
};

// DELETE /api/categories/:id
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        await category.destroy();
        // Log this action
        await logAction(req.user.id, 'DELETE_CATEGORY', { categoryId: id, name: category.name });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting category', error: error.message });
    }
};
