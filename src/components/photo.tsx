import Image from "next/image";
import type { Photo as PhotoData } from "@/lib/types";

/** Fills its parent, which sets the crop. Uploads skip the image optimizer. */
export function Photo({
  photo,
  alt,
  sizes,
  eager = false,
}: {
  photo: PhotoData;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={photo.src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      unoptimized={photo.src.startsWith("data:")}
      className="object-cover"
    />
  );
}
