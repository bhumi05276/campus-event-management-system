const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const { sendRegistrationEmail } = require('../utils/sendEmail');

// @desc  Register for event
// @route POST /api/registrations
const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.status === 'completed' || event.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Registration is closed for this event' });
    }

    if (event.currentRegistrations >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Event is full. No seats available.' });
    }

    // Check existing
    const exists = await Registration.findOne({ student: req.user._id, event: eventId });
    if (exists) return res.status(400).json({ success: false, message: 'Already registered for this event' });

    // Generate QR Code
    const qrData = JSON.stringify({
      registrationId: 'pending',
      studentName: req.user.name,
      event: event.title,
      date: event.date,
      venue: event.venue,
    });
    const qrCode = await QRCode.toDataURL(qrData);

    const registration = await Registration.create({
      student: req.user._id,
      event: eventId,
      qrCode,
    });

    // Update QR with actual ID
    const updatedQRData = JSON.stringify({
      registrationId: registration._id,
      studentName: req.user.name,
      event: event.title,
      date: event.date,
      venue: event.venue,
    });
    const updatedQR = await QRCode.toDataURL(updatedQRData);
    registration.qrCode = updatedQR;
    await registration.save();

    // Increment event count
    event.currentRegistrations += 1;
    await event.save();

    // Create notification
    await Notification.create({
      recipient: req.user._id,
      title: 'Registration Confirmed!',
      message: `You have successfully registered for "${event.title}" on ${new Date(event.date).toLocaleDateString()}.`,
      type: 'registration',
      link: `/student/my-events`,
    });

    // Push via socket
    if (global.io) {
      global.io.to(req.user._id.toString()).emit('notification', {
        title: 'Registration Confirmed!',
        message: `Successfully registered for "${event.title}"`,
      });
    }

    // Send email
    try {
      await sendRegistrationEmail(req.user.email, req.user.name, event.title, event.date, event.venue);
    } catch (e) {
      console.log('Email send failed (non-fatal):', e.message);
    }

    res.status(201).json({ success: true, message: 'Successfully registered!', registration });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Already registered for this event' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get my registrations
// @route GET /api/registrations/my
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate('event')
      .sort('-registeredAt');
    res.json({ success: true, registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get registrations for an event (Admin)
// @route GET /api/registrations/event/:eventId
const getEventRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('student', 'name email phone course year')
      .sort('-registeredAt');
    res.json({ success: true, total: registrations.length, registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update registration status (Admin)
// @route PUT /api/registrations/:id/status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const registration = await Registration.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('student event');

    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    // Notify student
    await Notification.create({
      recipient: registration.student._id,
      title: `Registration ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your registration for "${registration.event.title}" has been ${status}.`,
      type: 'registration',
    });

    if (global.io) {
      global.io.to(registration.student._id.toString()).emit('notification', {
        title: `Registration ${status}`,
        message: `Your registration for "${registration.event.title}" has been ${status}.`,
      });
    }

    res.json({ success: true, message: `Registration ${status}`, registration });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Download PDF receipt
// @route GET /api/registrations/:id/receipt
const downloadReceipt = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id)
      .populate('student', 'name email phone course year')
      .populate('event');

    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    // Verify ownership
    if (registration.student._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Generate PDF
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${registration._id}.pdf"`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, doc.page.width, 100).fill('#667eea');
    doc.fillColor('white').fontSize(24).text('EduVent College', 50, 30, { align: 'center' });
    doc.fontSize(12).text('Event Registration Receipt', 50, 60, { align: 'center' });

    doc.fillColor('#333').moveDown(3);

    // Receipt details
    doc.fontSize(18).fillColor('#667eea').text('Registration Confirmation', { align: 'center' });
    doc.moveDown();

    const details = [
      ['Registration ID', registration._id.toString()],
      ['Student Name', registration.student.name],
      ['Email', registration.student.email],
      ['Phone', registration.student.phone],
      ['Course', `${registration.student.course} - ${registration.student.year} Year`],
      ['', ''],
      ['Event', registration.event.title],
      ['Category', registration.event.category],
      ['Date', new Date(registration.event.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
      ['Time', registration.event.time],
      ['Venue', registration.event.venue],
      ['Organizer', registration.event.organizer],
      ['Status', registration.status.toUpperCase()],
      ['Registered At', new Date(registration.registeredAt).toLocaleString('en-IN')],
    ];

    details.forEach(([label, value]) => {
      if (!label && !value) { doc.moveDown(0.5); return; }
      doc.fontSize(11).fillColor('#555').text(label + ':', { continued: true }).fillColor('#333').text('  ' + value);
    });

    doc.moveDown(2);
    doc.fontSize(10).fillColor('#888').text('This is a computer-generated receipt. No signature required.', { align: 'center' });
    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerForEvent, getMyRegistrations, getEventRegistrations, updateStatus, downloadReceipt };
