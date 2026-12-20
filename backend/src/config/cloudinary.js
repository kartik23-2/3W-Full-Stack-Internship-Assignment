import { v2 as cloudinary } from 'cloudinary';

/**
 * Determine whether all required Cloudinary credentials are configured.
 * When false, image uploads automatically fall back to validated URLs or
 * compressed base64 data URIs so the app works without extra setup.
 */
export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Configure the Cloudinary SDK if environment variables are present.
 */
export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return true;
}

export default cloudinary;
