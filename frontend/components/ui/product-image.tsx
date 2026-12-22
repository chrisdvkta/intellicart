/* eslint-disable @next/next/no-img-element */
// Plain <img>: the image optimizer is disabled on this deployment (see next.config.ts).

type Props = { src?: string | null; alt: string; className?: string; width?: number; eager?: boolean };

const sized = (src: string, width?: number) => {
  // Unsplash serves resized images through query params; request only what we show.
  if (!width || !src.startsWith("https://images.unsplash.com/")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  return url.toString();
};

export default function ProductImage({ src, alt, className = "", width = 800, eager = false }: Props) {
  return (
    <img
      src={src ? sized(src, width) : "/placeholder.svg"}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
