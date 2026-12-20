import multer from 'multer';
import { createHttpError } from './errorMiddleware.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Multer middleware using in-memory storage (safe for ephemeral hosting like Render).
 * Restricts uploads strictly to standard image MIME types up to 5 MB.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(createHttpError(400, 'Only JPEG, PNG, WebP, and GIF images are allowed.'));
    }
  },
});

export const uploadSingleImage = upload.single('image');
