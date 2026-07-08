const express = require('express');
const router = express.Router();
const { registerForEvent, getMyRegistrations, getEventRegistrations, updateStatus, downloadReceipt } = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, authorizeRoles('student'), registerForEvent);
router.get('/my', protect, getMyRegistrations);
router.get('/event/:eventId', protect, authorizeRoles('admin'), getEventRegistrations);
router.put('/:id/status', protect, authorizeRoles('admin'), updateStatus);
router.get('/:id/receipt', protect, downloadReceipt);

module.exports = router;
