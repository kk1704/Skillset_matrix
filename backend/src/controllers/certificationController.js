const { EngineerCertification, AuditLog, Category, ServiceLine, Vendor } = require('../models');

const logAction = async (userId, action, details) => {
    try {
        await AuditLog.create({ userId, action, details });
    } catch (error) {
        console.error('Failed to log action:', error);
    }
};

// GET /api/certifications/me
exports.getEngineerCertifications = async (req, res) => {
    try {
        const certifications = await EngineerCertification.findAll({
            where: { userId: req.user.id },
            include: [
                { model: Category, as: 'category' },
                { model: ServiceLine, as: 'serviceLine' },
                { model: Vendor, as: 'vendor' }
            ],
            order: [['issueDate', 'DESC']]
        });
        res.json(certifications);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching certifications', error: error.message });
    }
};

// POST /api/certifications
exports.addEngineerCertification = async (req, res) => {
    const { categoryId, serviceLineId, vendorId, issueDate, expiryDate } = req.body;
    const userId = req.user.id;
    try {
        const newCertification = await EngineerCertification.create({ userId, categoryId, serviceLineId, vendorId, issueDate, expiryDate });
        await logAction(userId, 'ADD_CERTIFICATION', { certificationId: newCertification.id, categoryId, serviceLineId, vendorId });
        res.status(201).json(newCertification);
    } catch (error) {
        res.status(400).json({ message: 'Error adding certification', error: error.message });
    }
};

// PUT /api/certifications/:id
exports.updateEngineerCertification = async (req, res) => {
    const { id } = req.params;
    const { issueDate, expiryDate } = req.body; // Allow updating dates
    const userId = req.user.id;
    try {
        const certification = await EngineerCertification.findOne({ where: { id, userId } });
        if (!certification) {
            return res.status(404).json({ message: 'Certification not found or you do not have permission to edit it.' });
        }
        certification.issueDate = issueDate || certification.issueDate;
        certification.expiryDate = expiryDate; // Can be null
        await certification.save();
        await logAction(userId, 'UPDATE_CERTIFICATION', { certificationId: id });
        res.json(certification);
    } catch (error) {
        res.status(400).json({ message: 'Error updating certification', error: error.message });
    }
};

// DELETE /api/certifications/:id
exports.deleteEngineerCertification = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        const certification = await EngineerCertification.findOne({ where: { id, userId } });
        if (!certification) {
            return res.status(404).json({ message: 'Certification not found or you do not have permission to delete it.' });
        }
        await certification.destroy();
        await logAction(userId, 'DELETE_CERTIFICATION', { certificationId: id });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting certification', error: error.message });
    }
};
