import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { GalleryImage } from '../lib/types';
import { Picture } from './ui/Picture';
import { RevealImage } from './ui/Reveal';

export function Gallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const altFor = (image: GalleryImage, i: number) => image.alt || `${title}, screenshot ${i + 1}`;

  useEffect(() => {
    const node = dialog.current;
    if (index !== null && !node?.open) node?.showModal();
    if (index === null && node?.open) node.close();
  }, [index]);

  const move = (by: number) => setIndex((i) => (i === null ? i : (i + by + images.length) % images.length));
  const current = index === null ? null : images[index];

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2">
        {images.map((image, i) => (
          <li key={image.url + i} className={i % 3 === 0 ? 'sm:col-span-2' : ''}>
            <RevealImage>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Enlarge: ${altFor(image, i)}`}
                className={`edge-light group relative block w-full overflow-hidden rounded-md bg-card ${i % 3 === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}
              >
                <Picture
                  src={image.url}
                  alt=""
                  sizes={i % 3 === 0 ? '100vw' : '(min-width: 640px) 50vw, 100vw'}
                  className="absolute inset-0 size-full object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                />
              </button>
            </RevealImage>
            {image.caption && <p className="mt-3 text-sm text-mute">{image.caption}</p>}
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={`${title} screenshots`}
        onClose={() => setIndex(null)}
        onClick={(event) => event.target === event.currentTarget && setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'ArrowLeft') move(-1);
        }}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-ink/95 text-fg backdrop:bg-ink/80"
      >
        {current && index !== null && (
          <div className="flex h-full flex-col p-4 sm:p-8">
            <div className="flex items-center justify-between pb-4">
              <p className="tech text-mute">
                {index + 1} / {images.length}
              </p>
              <button type="button" onClick={() => setIndex(null)} aria-label="Close" className="flex size-11 items-center justify-center">
                <X className="size-6" aria-hidden />
              </button>
            </div>
            <Picture key={current.url} src={current.url} alt={altFor(current, index)} className="min-h-0 flex-1 object-contain" />
            <div className="flex min-h-14 items-center justify-between gap-4 pt-4">
              <p className="text-sm text-mute">{current.caption}</p>
              {images.length > 1 && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(-1)} aria-label="Previous image" className="flex size-11 items-center justify-center hover:text-accent">
                    <ArrowLeft className="size-5" aria-hidden />
                  </button>
                  <button type="button" onClick={() => move(1)} aria-label="Next image" className="flex size-11 items-center justify-center hover:text-accent">
                    <ArrowRight className="size-5" aria-hidden />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
