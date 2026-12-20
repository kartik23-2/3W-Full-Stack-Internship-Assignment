const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function isValidUsername(username) {
  return typeof username === 'string' && USERNAME_REGEX.test(username.trim().toLowerCase());
}

/**
 * Validate an image URL to allow only http(s) URLs or safe base64 image data URIs.
 * Blocks `javascript:` or non-image data URIs to prevent XSS.
 */
export function isValidImageUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  if (DATA_IMAGE_REGEX.test(trimmed)) {
    // Cap base64 image payloads (~1.5 MB string ≈ ~1.1 MB binary) to stay well within MongoDB doc limits
    return trimmed.length <= 1_600_000;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Escape special regex characters in user search strings to prevent ReDoS.
 */
export function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
