import Image from 'next/image';

/** The Glorybelle wordmark. `light` is for dark backgrounds. Size it with `className`. */
export default function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Image
      src={light ? '/brand/logo-light.png' : '/brand/logo.png'}
      alt="Glorybelle"
      width={960}
      height={233}
      sizes="200px"
      className={className}
      loading="eager"
    />
  );
}
