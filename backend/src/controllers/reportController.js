const { EngineerSkill, EngineerCertification, Category, ServiceLine, Vendor } = require('../models');
const { Op } = require('sequelize');

// GET /api/reports/skills?categoryId=1&serviceLineId=2...
exports.getSkillsReport = async (req, res) => {
    const { categoryId, serviceLineId, vendorId } = req.query;
    let whereClause = {};
    if (categoryId) whereClause.categoryId = categoryId;
    if (serviceLineId) whereClause.serviceLineId = serviceLineId;
    if (vendorId) whereClause.vendorId = vendorId;

    try {
        const skills = await EngineerSkill.findAll({
            where: whereClause,
            // NOTE: We don't have a User model since auth is external.
            // The report will return user IDs. The frontend would be responsible
            // for mapping these IDs to user names from the main service.
            attributes: ['userId', 'proficiency'],
            include: [
                { model: Category, as: 'category', attributes: ['name'] },
                { model: ServiceLine, as: 'serviceLine', attributes: ['name'] },
                { model: Vendor, as: 'vendor', attributes: ['name'] }
            ],
            order: [['userId', 'ASC']]
        });
        res.json(skills);
    } catch (error) {
        res.status(500).json({ message: 'Error generating skills report', error: error.message });
    }
};

// GET /api/reports/expiring-certifications?months=3
exports.getExpiringCertificationsReport = async (req, res) => {
    const months = req.query.months || 3;
    const cutOffDate = new Date();
    cutOffDate.setMonth(cutOffDate.getMonth() + parseInt(months));

    try {
        const certifications = await EngineerCertification.findAll({
            where: {
                expiryDate: {
                    [Op.ne]: null, // Not null
                    [Op.between]: [new Date(), cutOffDate]
                }
            },
            attributes: ['userId', 'issueDate', 'expiryDate'],
            include: [
                { model: Category, as: 'category', attributes: ['name'] },
                { model: ServiceLine, as: 'serviceLine', attributes: ['name'] },
                { model: Vendor, as: 'vendor', attributes: ['name'] }
            ],
            order: [['expiryDate', 'ASC']]
        });
        res.json(certifications);
    } catch (error) {
        res.status(500).json({ message: 'Error generating expiring certifications report', error: error.message });
    }
};

// GET /api/reports/skill-matrix
exports.getSkillMatrixReport = async (req, res) => {
    try {
        // A skill matrix is essentially a pivot table. Generating this in SQL can be complex
        // and is often better handled by the frontend, which can pivot the data as needed.
        // We will provide a flat list of all skills, which is more flexible.
        const allSkills = await EngineerSkill.findAll({
            attributes: ['userId', 'proficiency'],
            include: [
                { model: Category, as: 'category', attributes: ['name'] },
                { model: ServiceLine, as: 'serviceLine', attributes: ['name'] },
                { model: Vendor, as: 'vendor', attributes: ['name'] }
            ],
            order: [['userId', 'ASC']]
        });
        res.json(allSkills);
    } catch (error) {
        res.status(500).json({ message: 'Error generating skill matrix report', error: error.message });
    }
};
