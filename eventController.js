const Event = require('../models/Event');
const path = require('path');

// @desc  Get all events with filters & pagination
// @route GET /api/events
const getEvents = async (req, res) => {
  try {
    const { category, status, department, search, page = 1, limit = 9, sort = '-createdAt' } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (department) filter.department = { $regex: department, $options: 'i' };
    if (search) filter.title = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      events,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get single event
// @route GET /api/events/:id
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Create event (Admin)
// @route POST /api/events
const createEvent = async (req, res) => {
  try {
    const { title, description, category, date, time, venue, organizer, speaker, department, maxParticipants, status } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const event = await Event.create({
      title, description, category, date, time, venue, organizer, speaker, department,
      maxParticipants, status, image, createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Event created successfully', event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update event (Admin)
// @route PUT /api/events/:id
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const {
      title, description, category, date, time, venue, organizer, speaker, department, maxParticipants, status
    } = req.body;

    const updates = {
      title, description, category, date, time, venue, organizer, speaker, department, maxParticipants, status
    };

    if (req.file) updates.image = `/uploads/${req.file.filename}`;

    const updated = await Event.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Event updated', event: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Delete event (Admin)
// @route DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent };
