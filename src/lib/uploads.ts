// DEV upload storage. Two folders under data/:
//  - uploads: private client inspiration photos (served by /api/uploads/[id])
//  - media:   pictures Sky adds from the admin for the site (served publicly by /api/media/[id])
// On deployment both move to Neon Object Storage (or Vercel Blob) behind the same functions.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "data");
export const UPLOAD_ID = /^[a-f0-9]{32}\.jpg$/;
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

type Bucket = "uploads" | "media";

/** Decodes the image with sharp (rejects anything that is not a real image), strips EXIF/location data,
 *  resizes and re-encodes as JPEG. Returns the stored id. */
async function save(bucket: Bucket, input: Buffer, maxSide: number): Promise<string> {
  const out = await sharp(input, { failOn: "error" })
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  const id = randomBytes(16).toString("hex") + ".jpg";
  const dir = path.join(ROOT, bucket);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, id), out);
  return id;
}

async function read(bucket: Bucket, id: string): Promise<Buffer | null> {
  if (!UPLOAD_ID.test(id)) return null;
  try { return await fs.readFile(path.join(ROOT, bucket, id)); } catch { return null; }
}

export const saveUpload = (b: Buffer) => save("uploads", b, 1600);
export const readUpload = (id: string) => read("uploads", id);
export const saveMedia = (b: Buffer) => save("media", b, 1800);
export const readMedia = (id: string) => read("media", id);
