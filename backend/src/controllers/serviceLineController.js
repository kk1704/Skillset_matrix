const { ServiceLine, AuditLog } = require('../models');

// Helper to log actions
const logAction = async (userId, action, details) => {
    try {
        await AuditLog.create({ userId, action, details });
    } catch (error) {
        console.error('Failed to log action:', error);
    }
};

// GET /api/servicelines
exports.getAllServiceLines = async (req, res) => {
    try {
        const serviceLines = await ServiceLine.findAll({ order: [['name', 'ASC']] });
        res.json(serviceLines);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching service lines', error: error.message });
    }
};

// POST /api/servicelines
exports.createServiceLine = async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Service line name is required.' });
    }
    try {
        const newServiceLine = await ServiceLine.create({ name });
        await logAction(req.user.id, 'CREATE_SERVICE_LINE', { serviceLineId: newServiceLine.id, name });
        res.status(201).json(newServiceLine);
    } catch (error) {
        res.status(400).json({ message: 'Error creating service line', error: error.message });
    }
};

// PUT /api/servicelines/:id
exports.updateServiceLine = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Service line name is required.' });
    }
    try {
        const serviceLine = await ServiceLine.findByPk(id);
        if (!serviceLine) {
            return res.status(404).json({ message: 'Service line not found' });
        }
        const oldName = serviceLine.name;
        serviceLine.name = name;
        await serviceLine.save();
        await logAction(req.user.id, 'UPDATE_SERVICE_LINE', { serviceLineId: id, oldName, newName: name });
        res.json(serviceLine);
    } catch (error) {
        res.status(400).json({ message: 'Error updating service line', error: error.message });
    }
};

// DELETE /api/servicelines/:id
exports.deleteServiceLine = async (req, res) => {
    const { id } = req.params;
    try {
        const serviceLine = await ServiceLine.findByPk(id);
        if (!serviceLine) {
            return res.status(404).json({ message: 'Service line not found' });
        }
        await serviceLine.destroy();
        await logAction(req.user.id, 'DELETE_SERVICE_LINE', { serviceLineId: id, name: serviceLine.name });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting service line', error: error.message });
    }
};
