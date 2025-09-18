const { EngineerSkill, AuditLog, Category, ServiceLine, Vendor } = require('../models');

const logAction = async (userId, action, details) => {
    try {
        await AuditLog.create({ userId, action, details });
    } catch (error) {
        console.error('Failed to log action:', error);
    }
};

// GET /api/skills/me
exports.getEngineerSkills = async (req, res) => {
    try {
        const skills = await EngineerSkill.findAll({
            where: { userId: req.user.id },
            include: [
                { model: Category, as: 'category' },
                { model: ServiceLine, as: 'serviceLine' },
                { model: Vendor, as: 'vendor' }
            ],
            order: [
                [ {model: Category, as: 'category'}, 'name', 'ASC'],
                [ {model: ServiceLine, as: 'serviceLine'}, 'name', 'ASC'],
                [ {model: Vendor, as: 'vendor'}, 'name', 'ASC']
            ]
        });
        res.json(skills);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching skills', error: error.message });
    }
};

// POST /api/skills
exports.addEngineerSkill = async (req, res) => {
    const { categoryId, serviceLineId, vendorId, proficiency } = req.body;
    const userId = req.user.id;
    try {
        const newSkill = await EngineerSkill.create({ userId, categoryId, serviceLineId, vendorId, proficiency });
        await logAction(userId, 'ADD_SKILL', { skillId: newSkill.id, categoryId, serviceLineId, vendorId, proficiency });
        res.status(201).json(newSkill);
    } catch (error) {
        res.status(400).json({ message: 'Error adding skill', error: error.message });
    }
};

// PUT /api/skills/:id
exports.updateEngineerSkill = async (req, res) => {
    const { id } = req.params;
    // For now, an engineer can only update their proficiency for a given skill combination
    const { proficiency } = req.body;
    const userId = req.user.id;

    if (!proficiency) {
        return res.status(400).json({ message: 'Proficiency level is required.' });
    }

    try {
        const skill = await EngineerSkill.findOne({ where: { id, userId } });
        if (!skill) {
            return res.status(404).json({ message: 'Skill not found or you do not have permission to edit it.' });
        }
        const oldProficiency = skill.proficiency;
        skill.proficiency = proficiency;
        await skill.save();
        await logAction(userId, 'UPDATE_SKILL', { skillId: id, oldProficiency, newProficiency: proficiency });
        res.json(skill);
    } catch (error) {
        res.status(400).json({ message: 'Error updating skill', error: error.message });
    }
};

// DELETE /api/skills/:id
exports.deleteEngineerSkill = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        const skill = await EngineerSkill.findOne({ where: { id, userId } });
        if (!skill) {
            return res.status(404).json({ message: 'Skill not found or you do not have permission to delete it.' });
        }
        await skill.destroy();
        await logAction(userId, 'DELETE_SKILL', { skillId: id });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting skill', error: error.message });
    }
};
