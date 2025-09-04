// src/api/middlewares/upload.ts

import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image.'));
    }
  },

  limits: {
    fileSize: 1024 * 1024 * 5, // linmit 5MB
  },
});

///hbeuyegeidbewidbewiideuye

export default upload;