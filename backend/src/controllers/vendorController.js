const { Vendor, AuditLog } = require('../models');

// Helper to log actions
const logAction = async (userId, action, details) => {
    try {
        await AuditLog.create({ userId, action, details });
    } catch (error) {
        console.error('Failed to log action:', error);
    }
};

// GET /api/vendors
exports.getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.findAll({ order: [['name', 'ASC']] });
        res.json(vendors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching vendors', error: error.message });
    }
};

// POST /api/vendors
exports.createVendor = async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Vendor name is required.' });
    }
    try {
        const newVendor = await Vendor.create({ name });
        await logAction(req.user.id, 'CREATE_VENDOR', { vendorId: newVendor.id, name });
        res.status(201).json(newVendor);
    } catch (error) {
        res.status(400).json({ message: 'Error creating vendor', error: error.message });
    }
};

// PUT /api/vendors/:id
exports.updateVendor = async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Vendor name is required.' });
    }
    try {
        const vendor = await Vendor.findByPk(id);
        if (!vendor) {
            return res.status(404).json({ message: 'Vendor not found' });
        }
        const oldName = vendor.name;
        vendor.name = name;
        await vendor.save();
        await logAction(req.user.id, 'UPDATE_VENDOR', { vendorId: id, oldName, newName: name });
        res.json(vendor);
    } catch (error) {
        res.status(400).json({ message: 'Error updating vendor', error: error.message });
    }
};

// DELETE /api/vendors/:id
exports.deleteVendor = async (req, res) => {
    const { id } = req.params;
    try {
        const vendor = await Vendor.findByPk(id);
        if (!vendor) {
            return res.status(404).json({ message: 'Vendor not found' });
        }
        await vendor.destroy();
        await logAction(req.user.id, 'DELETE_VENDOR', { vendorId: id, name: vendor.name });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting vendor', error: error.message });
    }
};
