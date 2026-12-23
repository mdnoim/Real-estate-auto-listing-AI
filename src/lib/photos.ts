"use client";

export const MAX_PHOTOS = 10;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not be read"));
    image.src = src;
  });
}

function shrink(image: HTMLImageElement, longest: number, quality: number) {
  const scale = Math.min(
    1,
    longest / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Resizes an upload before saving, so ten phone photos fit comfortably. */
export async function readUpload(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    return shrink(await loadImage(url), 1800, 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Logos stay PNG so a transparent background survives. */
export async function readLogo(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const scale = Math.min(1, 600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Small copies for the photo check. Ten of these stay under the 4.5 MB
 * request limit on Vercel.
 */
export async function toCheckSize(src: string): Promise<string> {
  const image = await loadImage(src);
  let data = shrink(image, 1024, 0.72);
  if (data.length > 420_000) data = shrink(image, 800, 0.6);
  return data.slice(data.indexOf(",") + 1);
}
