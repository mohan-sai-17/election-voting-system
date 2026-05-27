const multer = require('multer');
const path   = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * Multer configuration for voter/contestant photo uploads.
 * Files are stored in the /uploads directory with UUID filenames.
 */
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    const ext      = path.extname(file.originalname).toLowerCase();
    const filename = `photo_${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const validExt  = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const validMime = allowedTypes.test(file.mimetype);

  if (validExt && validMime) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG and PNG images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

module.exports = upload;
