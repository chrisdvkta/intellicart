"use client";

import TiltedCard from "@/components/reactbits/TiltedCard";

/** The product photo, tilting gently toward the pointer. */
export default function ProductPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <TiltedCard
      imageSrc={src}
      altText={alt}
      containerWidth="100%"
      containerHeight="100%"
      imageWidth="100%"
      imageHeight="100%"
      rotateAmplitude={8}
      scaleOnHover={1.02}
      glare={0.15}
      shadow={0.25}
      showTooltip={false}
      flipOnClick={false}
      gyroscope={false}
      radius={20}
    />
  );
}
