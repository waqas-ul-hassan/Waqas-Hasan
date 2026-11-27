import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  focalPoint?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  aspectClass?: string;
}

export function EditorialImage({
  src,
  alt,
  focalPoint = '50% 20%',
  className = '',
  imgClassName = '',
  priority = false,
  aspectClass = 'aspect-[3/4]',
}: EditorialImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#F4F4F5] ${aspectClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        style={{ objectPosition: focalPoint }}
        className={`h-full w-full object-cover transition-opacity duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
