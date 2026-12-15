import sharp from "sharp";

export async function readPhoto(entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return null;
  if (entry.size > 850_000 || !["image/jpeg", "image/png", "image/webp"].includes(entry.type)) {
    throw new Error("Unsupported image");
  }
  const source = Buffer.from(await entry.arrayBuffer());
  const processor = sharp(source, { limitInputPixels: 12_000_000, failOn: "error" });
  const metadata = await processor.metadata();
  if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) throw new Error("Unsupported image data");
  const data = await processor.rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 83 }).toBuffer();
  return { data: Uint8Array.from(data), mimeType: "image/webp" };
}
