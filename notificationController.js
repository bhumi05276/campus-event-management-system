const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc  Get my notifications
// @route GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort('-createdAt')
      .limit(50);
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Mark notification as read
// @route PUT /api/notifications/:id/read
const markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Mark all as read
// @route PUT /api/notifications/read-all
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Admin: Send notification to all or specific user
// @route POST /api/notifications
const sendNotification = async (req, res) => {
  try {
    const { title, message, type, recipientId } = req.body;

    if (recipientId) {
      // Single user
      const notif = await Notification.create({ recipient: recipientId, title, message, type: type || 'system' });
      if (global.io) global.io.to(recipientId).emit('notification', { title, message });
      return res.json({ success: true, message: 'Notification sent', notification: notif });
    }

    // Broadcast to all students
    const students = await User.find({ role: 'student', isBlocked: false }).select('_id');
    const notifs = students.map((s) => ({ recipient: s._id, title, message, type: type || 'system' }));
    await Notification.insertMany(notifs);

    students.forEach((s) => {
      if (global.io) global.io.to(s._id.toString()).emit('notification', { title, message });
    });

    res.json({ success: true, message: `Notification sent to ${students.length} students` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getNotifications, markRead, markAllRead, sendNotification };
