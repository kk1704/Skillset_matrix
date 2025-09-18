const express = require('express');
const router = express.Router();
const certificationController = require('../controllers/certificationController');
const { authenticateToken } = require('../middleware/auth');

// All certification routes are protected and pertain to the logged-in user.
router.use(authenticateToken);

router.get('/me', certificationController.getEngineerCertifications);
router.post('/', certificationController.addEngineerCertification);
router.put('/:id', certificationController.updateEngineerCertification);
router.delete('/:id', certificationController.deleteEngineerCertification);

module.exports = router;
