import { squareCrop } from './squareCrop';

const QUALITY = 0.9;

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

/**
 * Crops the middle square of an image, scales it to `edge` pixels and encodes it again, as WebP where the browser can
 * and JPEG otherwise. Re-encoding drops whatever the file carried besides pixels (location, camera details).
 * Rejects when the browser cannot read the file as an image.
 */
export const encodeSquareImage = async (file: File, edge = 256): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  try {
    const { sx, sy, size } = squareCrop(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = edge;
    canvas.height = edge;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is not available.');

    // Transparent areas (logos) become white instead of showing the initials behind the photo.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, edge, edge);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, sx, sy, size, size, 0, 0, edge, edge);

    const webp = await toBlob(canvas, 'image/webp');
    const blob = webp?.type === 'image/webp' ? webp : await toBlob(canvas, 'image/jpeg');
    if (!blob) throw new Error('The image could not be encoded.');
    return blob;
  } finally {
    bitmap.close();
  }
};
