const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');
const { authenticateToken } = require('../middleware/auth');

// All skill routes are protected and pertain to the logged-in user.
// Applying middleware to all routes in this file.
router.use(authenticateToken);

router.get('/me', skillController.getEngineerSkills);
router.post('/', skillController.addEngineerSkill);
router.put('/:id', skillController.updateEngineerSkill);
router.delete('/:id', skillController.deleteEngineerSkill);

module.exports = router;
