const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB raw file limit

/**
 * Validate a selected image file before previewing or uploading.
 */
export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please choose a JPEG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return null;
}

/**
 * Compress large raster images client-side using HTML5 Canvas.
 * Helps keep uploads fast and ensures the base64 fallback works smoothly
 * even when Cloudinary is not configured.
 */
export function compressImageFile(file, maxDimension = 1280, quality = 0.8) {
  // Preserve animated GIFs untouched
  if (file.type === 'image/gif' || file.size <= 350 * 1024) {
    return Promise.resolve(file);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(file);
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const toCompressedFile = (targetQuality) =>
          new Promise((res) => {
            canvas.toBlob(
              (blob) => res(blob),
              'image/jpeg',
              targetQuality
            );
          });

        (async () => {
          let blob = await toCompressedFile(quality);
          if (blob && blob.size > 950 * 1024) {
            blob = await toCompressedFile(0.6);
          }
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const compressed = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(compressed);
        })();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}
