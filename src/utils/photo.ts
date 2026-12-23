/** Largest photo Firestore accepts here (about 300 KB once decoded); firestore.rules checks the same limit. */
export const MAX_PHOTO_CHARS = 400_000;

/** Shrinks a photo so it loads fast and can be saved. Rejects if the browser cannot read the file. */
export async function shrinkPhoto(file: Blob, maxSide = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  let result = '';

  for (let attempt = 0; attempt < 10; attempt++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    // JPEG has no transparency; without this, transparent areas turn black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    result = canvas.toDataURL('image/webp', 0.8);
    // Browsers that cannot write WebP answer with PNG
    if (!result.startsWith('data:image/webp')) result = canvas.toDataURL('image/jpeg', 0.8);
    if (result.length <= MAX_PHOTO_CHARS) break;
    scale *= 0.8;
  }

  bitmap.close();
  return result;
}
