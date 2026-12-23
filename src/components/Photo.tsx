import { ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { DefaultPhotosReady } from '../context/CustomizationContext';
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
  const defaultsReady = useContext(DefaultPhotosReady);
  const sample = !eager && src?.startsWith('/src/assets/images/');
  const waiting = sample && !defaultsReady;
  const stored = isPhotoRef(src);
  const [failed, setFailed] = useState('');
  const [visibleSrc, setVisibleSrc] = useState('');
  const placeholder = useRef<HTMLDivElement>(null);
  const deferSample = sample && (waiting || visibleSrc !== src);
  const image = stored ? loadedPhoto(src!) : deferSample ? undefined : src;

  useEffect(() => {
    if (!src || waiting || image || failed === src) return;
    let active = true;
    const load = () => {
      if (!stored) {
        setVisibleSrc(src);
        return;
      }
      loadPhoto(src).then(
        () => active && setVisibleSrc(src),
        () => active && setFailed(src)
      );
    };
    if (eager || !placeholder.current || typeof IntersectionObserver === 'undefined') {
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
      { rootMargin: stored ? '400px' : '150px' }
    );
    observer.observe(placeholder.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [src, stored, eager, waiting, image, failed]);

  if (!src || failed === src) return fallback;
  if (!image) return <div ref={placeholder} role="img" aria-label={alt || undefined} aria-hidden={!alt || undefined} className={`bg-line ${className}`} />;
  return (
    <img
      src={image}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding={eager ? 'auto' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      className={className}
    />
  );
}
