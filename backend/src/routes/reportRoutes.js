const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, isManager } = require('../middleware/auth');

// All report routes are protected and for managers only
router.use(authenticateToken, isManager);

router.get('/skills', reportController.getSkillsReport);
router.get('/expiring-certifications', reportController.getExpiringCertificationsReport);
router.get('/skill-matrix', reportController.getSkillMatrixReport);

module.exports = router;
