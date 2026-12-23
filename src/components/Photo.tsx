import { ReactNode, useEffect, useRef, useState } from 'react';
import { isPhotoRef, loadPhoto, loadedPhoto } from '../lib/photos';

interface PhotoProps {
  src?: string;
  alt: string;
  className?: string;
  /** Load at once instead of when it gets close to the screen */
  eager?: boolean;
  /** Shown when there is no photo or it cannot be loaded */
  fallback?: ReactNode;
}

/** Any photo of the site: a file, a link, or one uploaded by the owner. */
export default function Photo({ src, alt, className = '', eager = false, fallback = null }: PhotoProps) {
  const stored = isPhotoRef(src);
  const [failed, setFailed] = useState('');
  const [, setLoaded] = useState('');
  const placeholder = useRef<HTMLDivElement>(null);
  const image = stored ? loadedPhoto(src!) : src;

  useEffect(() => {
    if (!stored || !src || loadedPhoto(src)) return;
    let active = true;
    const load = () => {
      loadPhoto(src).then(
        () => active && setLoaded(src),
        () => active && setFailed(src)
      );
    };
    if (eager || !placeholder.current) {
      load();
      return () => {
        active = false;
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        load();
      },
      { rootMargin: '600px' }
    );
    observer.observe(placeholder.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [src, stored, eager]);

  if (!src || failed === src) return fallback;
  if (!image) return <div ref={placeholder} role="img" aria-label={alt || undefined} aria-hidden={!alt || undefined} className={`bg-line ${className}`} />;
  return (
    <img
      src={image}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      className={className}
    />
  );
}
