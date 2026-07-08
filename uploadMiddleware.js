const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure directories exist
const uploadDir = path.join(__dirname, '../uploads');
const avatarDir = path.join(__dirname, '../uploads/avatars');
[uploadDir, avatarDir].forEach((d) => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// ── Event image storage ──────────────────────────────────────
const eventStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `event-${unique}${path.extname(file.originalname)}`);
  },
});

// ── Avatar storage ───────────────────────────────────────────
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => {
    // Use userId so re-uploading overwrites old avatar
    const userId = req.user?._id || Date.now();
    cb(null, `avatar-${userId}${path.extname(file.originalname)}`);
  },
});

const imageFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (/\.(jpeg|jpg|png|webp)$/.test(ext)) cb(null, true);
  else cb(new Error('Only image files (jpg, png, webp) are allowed'), false);
};

// Exported multer instances
const upload = multer({ storage: eventStorage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const uploadAvatar = multer({ storage: avatarStorage, fileFilter: imageFilter, limits: { fileSize: 2 * 1024 * 1024 } });

module.exports = upload;
module.exports.uploadAvatar = uploadAvatar;
