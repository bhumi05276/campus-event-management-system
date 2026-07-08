const transporter = require('../config/nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  try {
    const mailOptions = {
      from: `"EduVent College" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('❌ Email error:', error.message);
    throw new Error('Failed to send email');
  }
};

// OTP Email Template
const sendOTPEmail = async (to, name, otp) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:30px;border-radius:12px;">
      <div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:20px;border-radius:8px;text-align:center;">
        <h1 style="color:white;margin:0;font-size:24px;">🎓 EduVent College</h1>
        <p style="color:rgba(255,255,255,0.85);margin:5px 0 0;">Event Management System</p>
      </div>
      <div style="padding:30px;background:white;margin-top:15px;border-radius:8px;">
        <h2 style="color:#333;">Hello, ${name}!</h2>
        <p style="color:#555;">You requested a password reset. Use the OTP below:</p>
        <div style="background:#f0f0ff;border:2px dashed #667eea;border-radius:8px;padding:20px;text-align:center;margin:20px 0;">
          <h1 style="color:#667eea;font-size:42px;letter-spacing:8px;margin:0;">${otp}</h1>
        </div>
        <p style="color:#888;font-size:14px;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        <p style="color:#888;font-size:14px;">If you did not request this, please ignore this email.</p>
      </div>
      <p style="text-align:center;color:#aaa;font-size:12px;margin-top:15px;">© 2024 EduVent College Events</p>
    </div>
  `;
  return sendEmail({ to, subject: 'Password Reset OTP - EduVent College', html });
};

// Event Registration Confirmation Template
const sendRegistrationEmail = async (to, name, eventTitle, eventDate, venue) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:30px;border-radius:12px;">
      <div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:20px;border-radius:8px;text-align:center;">
        <h1 style="color:white;margin:0;font-size:24px;">🎓 EduVent College</h1>
      </div>
      <div style="padding:30px;background:white;margin-top:15px;border-radius:8px;">
        <h2 style="color:#333;">Registration Confirmed! 🎉</h2>
        <p style="color:#555;">Hi <strong>${name}</strong>, you've successfully registered for:</p>
        <div style="background:#f0f7ff;border-left:4px solid #667eea;padding:15px;border-radius:4px;margin:20px 0;">
          <h3 style="margin:0;color:#333;">${eventTitle}</h3>
          <p style="margin:5px 0;color:#666;">📅 ${new Date(eventDate).toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
          <p style="margin:5px 0;color:#666;">📍 ${venue}</p>
        </div>
        <p style="color:#555;">Please show your QR code at the event entrance. You can download it from "My Events" in your dashboard.</p>
      </div>
      <p style="text-align:center;color:#aaa;font-size:12px;margin-top:15px;">© 2024 EduVent College Events</p>
    </div>
  `;
  return sendEmail({ to, subject: `Registration Confirmed: ${eventTitle}`, html });
};

module.exports = { sendEmail, sendOTPEmail, sendRegistrationEmail };
