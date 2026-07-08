const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc  Dashboard analytics
// @route GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [totalUsers, totalEvents, totalRegistrations, blockedUsers] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Event.countDocuments(),
      Registration.countDocuments(),
      User.countDocuments({ isBlocked: true }),
    ]);

    const eventsByCategory = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const eventsByStatus = await Event.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const recentRegistrations = await Registration.find()
      .populate('student', 'name email')
      .populate('event', 'title')
      .sort('-createdAt')
      .limit(10);

    const upcomingEvents = await Event.find({ status: 'upcoming' }).sort('date').limit(5);

    res.json({
      success: true,
      stats: { totalUsers, totalEvents, totalRegistrations, blockedUsers },
      eventsByCategory,
      eventsByStatus,
      recentRegistrations,
      upcomingEvents,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get all users
// @route GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = { role: 'student' };
    if (search) filter.name = { $regex: search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').skip(skip).limit(Number(limit)).sort('-createdAt');
    res.json({ success: true, total, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Block/unblock user
// @route PUT /api/admin/users/:id/block
const toggleBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot block admin' });

    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ success: true, message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`, isBlocked: user.isBlocked });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStats, getUsers, toggleBlock };
