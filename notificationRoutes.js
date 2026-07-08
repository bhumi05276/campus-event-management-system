const express = require('express');
const router = express.Router();
const { getNotifications, markRead, markAllRead, sendNotification } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', protect, getNotifications);
router.put('/read-all', protect, markAllRead);
router.put('/:id/read', protect, markRead);
router.post('/', protect, authorizeRoles('admin'), sendNotification);

module.exports = router;
