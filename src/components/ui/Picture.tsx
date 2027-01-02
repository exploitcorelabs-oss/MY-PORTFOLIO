import { useState } from 'react';

/**
 * Images uploaded in the dashboard are stored at several widths as
 * `<name>-w480`, `-w960` and `-w1600`. This picks the right one.
 */
export const IMAGE_WIDTHS = [480, 960, 1600] as const;
const SIZED = /-w1600\.(webp|jpg)$/;

export function Picture({
  src,
  alt,
  sizes = '100vw',
  eager = false,
  preload = false,
  className = '',
}: {
  src: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  /** Loads without waiting to scroll into view, at normal priority. */
  preload?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const srcSet = SIZED.test(src)
    ? IMAGE_WIDTHS.map((w) => `${src.replace(SIZED, `-w${w}.$1`)} ${w}w`).join(', ')
    : undefined;
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={eager || preload ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      ref={(node) => {
        if (node?.complete && !loaded) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
