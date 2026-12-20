import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import { createHttpError } from '../middleware/errorMiddleware.js';
import { isValidImageUrl } from '../utils/validators.js';

const MAX_BASE64_FALLBACK_BYTES = 1_100_000; // ~1.1 MB binary

/**
 * Stream an in-memory image buffer to Cloudinary and return `{ imageUrl, imagePublicId }`.
 */
function uploadBufferToCloudinary(buffer, mimetype) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: '3w-social-posts',
        resource_type: 'image',
        transformation: [{ width: 1400, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve({
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
          storageType: 'cloudinary',
          mimetype,
        });
      }
    );
    stream.end(buffer);
  });
}

/**
 * Resolve the image for a post from either an uploaded file buffer or a submitted image URL.
 * - If Cloudinary env vars are set: uploads the file to Cloudinary CDN (Render-safe).
 * - Otherwise: gracefully converts smaller uploaded images to base64 data URIs or accepts validated http(s) URLs.
 */
export async function resolvePostImage({ file, imageUrlInput }) {
  // Case 1: Multipart file upload
  if (file) {
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, file.mimetype);
      return {
        imageUrl: uploaded.imageUrl,
        imagePublicId: uploaded.imagePublicId,
      };
    }

    // Fallback when Cloudinary is not configured yet
    if (file.size > MAX_BASE64_FALLBACK_BYTES) {
      throw createHttpError(
        400,
        'Image is too large for inline fallback storage (max ~1 MB). Configure Cloudinary or use a smaller image/URL.'
      );
    }

    const base64 = file.buffer.toString('base64');
    return {
      imageUrl: `data:${file.mimetype};base64,${base64}`,
      imagePublicId: '',
    };
  }

  // Case 2: External URL or client-compressed base64 data URI
  const trimmedUrl = typeof imageUrlInput === 'string' ? imageUrlInput.trim() : '';
  if (!trimmedUrl) {
    return { imageUrl: '', imagePublicId: '' };
  }

  if (!isValidImageUrl(trimmedUrl)) {
    throw createHttpError(
      400,
      'Invalid image URL. Provide a valid http(s) image link or an image under 1 MB.'
    );
  }

  return {
    imageUrl: trimmedUrl,
    imagePublicId: '',
  };
}

/**
 * Best-effort cleanup of a Cloudinary asset when a post is deleted.
 */
export async function deletePostImage(imagePublicId) {
  if (!imagePublicId || !isCloudinaryConfigured()) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(imagePublicId, { resource_type: 'image' });
  } catch (error) {
    console.warn(`[imageService] Failed to delete Cloudinary asset ${imagePublicId}:`, error.message);
  }
}
