/**
 * The width to request for an image shown inside a box of boxWidth × boxHeight CSS pixels,
 * keeping its aspect ratio and never upscaling. Pair it with densities={[1, 2]} on <Image>
 * so high-density screens get twice that.
 */
export function fitWidth(image: { width: number; height: number }, boxWidth: number, boxHeight: number): number {
  const scale = Math.min(boxWidth / image.width, boxHeight / image.height, 1);
  return Math.max(1, Math.round(image.width * scale));
}
