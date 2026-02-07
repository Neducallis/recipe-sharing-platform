import Image from 'next/image';

interface RecipeImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
}

const isSupabaseUrl = (url: string) => {
  try {
    const u = new URL(url);
    return u.hostname.endsWith('.supabase.co') && u.pathname.includes('/storage/');
  } catch {
    return false;
  }
};

export function RecipeImage({ src, alt, className = '', fill = false, width = 400, height = 300, sizes, priority }: RecipeImageProps) {
  if (!src) return null;

  if (isSupabaseUrl(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes ?? '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
        priority={priority}
      />
    );
  }

  // Fallback for non-Supabase URLs (use unoptimized Image to satisfy linter)
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        fill
        unoptimized
        sizes="100vw"
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      unoptimized
    />
  );
}
