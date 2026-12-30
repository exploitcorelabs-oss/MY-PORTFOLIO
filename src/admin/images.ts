import { IMAGE_WIDTHS } from '../components/ui/Picture';
import { getSupabase } from '../lib/supabase';

const BUCKET = 'portfolio';
const MARKER = `/object/public/${BUCKET}/`;
const SOURCE_LIMIT = 25 * 1024 * 1024;

async function resize(source: ImageBitmap, width: number): Promise<Blob> {
  const target = Math.min(width, source.width);
  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = Math.round((source.height / source.width) * target);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot process images.');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.84));
  let blob = await encode('image/webp');
  // Browsers that cannot write WebP return a PNG, which is far larger than a JPEG.
  if (blob?.type !== 'image/webp') blob = await encode('image/jpeg');
  if (!blob) throw new Error('This image could not be processed.');
  return blob;
}

/** Stores an image at every width the site serves and returns the largest one's address. */
export async function uploadImage(file: File, folder: 'projects' | 'profile'): Promise<string> {
  if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type)) throw new Error('Choose a PNG, JPEG, WebP or AVIF image.');
  if (file.size > SOURCE_LIMIT) throw new Error('Choose an image smaller than 25 MB.');
  const db = await getSupabase();
  const source = await createImageBitmap(file).catch(() => {
    throw new Error('This image could not be read. Try saving it again as PNG or JPEG.');
  });
  const blobs = await Promise.all(IMAGE_WIDTHS.map((width) => resize(source, width)));
  source.close();
  const extension = blobs.every((blob) => blob.type === 'image/webp') ? 'webp' : 'jpg';
  const name = `${folder}/${crypto.randomUUID()}`;
  const paths = IMAGE_WIDTHS.map((width) => `${name}-w${width}.${extension}`);
  const results = await Promise.all(
    paths.map((path, i) =>
      db.storage.from(BUCKET).upload(path, blobs[i]!, { contentType: blobs[i]!.type, cacheControl: '31536000' }),
    ),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) {
    await db.storage.from(BUCKET).remove(paths);
    throw new Error(`The upload failed: ${failed.error.message}`);
  }
  return db.storage.from(BUCKET).getPublicUrl(paths.at(-1)!).data.publicUrl;
}

/** Removes files that are no longer used. Addresses outside our storage are ignored. */
export async function removeImages(urls: (string | null)[]) {
  const paths = urls.flatMap((url) => {
    const path = url?.split(MARKER)[1];
    return path ? IMAGE_WIDTHS.map((width) => path.replace(/-w1600\./, `-w${width}.`)) : [];
  });
  if (!paths.length) return;
  const db = await getSupabase();
  const { error } = await db.storage.from(BUCKET).remove([...new Set(paths)]);
  if (error) console.warn('Unused images could not be removed.', error);
}
