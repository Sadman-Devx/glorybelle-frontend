'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { isCdnMedia } from '@/lib/media';

const PLACEHOLDER = '/placeholder-product.svg';

/** A product photo that shows "coming soon" instead of a broken image. */
export default function ProductPhoto({ src, alt, ...props }: Omit<ImageProps, 'src'> & { src?: string | null }) {
  // Keyed by URL, so another photo of the same product is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const shown = !src || src === broken ? PLACEHOLDER : src;
  return (
    <Image
      {...props}
      src={shown}
      alt={alt}
      unoptimized={shown === PLACEHOLDER || isCdnMedia(shown)}
      onError={() => setBroken(shown)}
    />
  );
}
