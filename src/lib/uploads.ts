// Picture storage in Neon Postgres (compact, re-encoded JPEGs, so a few hundred photos stay small).
//  - uploads: private client inspiration photos. The public role can ADD one but never list or read the table;
//             a photo is fetched only by its unguessable id through a database function.
//  - media:   pictures Sky adds from the admin for the site (public to read, admin to write).
import { randomBytes } from "crypto";
import sharp from "sharp";
import { admin, web } from "./db";

export const UPLOAD_ID = /^[a-f0-9]{32}\.jpg$/;
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

/** Decodes the image with sharp (rejects anything that is not a real image), strips EXIF/location data,
 *  resizes and re-encodes as JPEG. */
async function clean(input: Buffer, maxSide: number): Promise<Buffer> {
  return sharp(input, { failOn: "error" })
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}
const newId = () => randomBytes(16).toString("hex") + ".jpg";

export async function saveUpload(input: Buffer): Promise<string> {
  const data = await clean(input, 1600);
  const id = newId();
  await web().query("insert into uploads (id, data) values ($1, $2)", [id, data]);
  return id;
}

export async function readUpload(id: string): Promise<Buffer | null> {
  if (!UPLOAD_ID.test(id)) return null;
  const r = await web().query<{ d: Buffer | null }>("select web_get_upload($1) as d", [id]);
  return r.rows[0].d;
}

export async function uploadExists(id: string): Promise<boolean> {
  if (!UPLOAD_ID.test(id)) return false;
  const r = await web().query<{ e: boolean }>("select web_upload_exists($1) as e", [id]);
  return r.rows[0].e;
}

export async function saveMedia(input: Buffer): Promise<string> {
  const data = await clean(input, 1800);
  const id = newId();
  await admin().query("insert into media (id, data) values ($1, $2)", [id, data]);
  return id;
}

export async function readMedia(id: string): Promise<Buffer | null> {
  if (!UPLOAD_ID.test(id)) return null;
  const r = await web().query<{ data: Buffer }>("select data from media where id = $1", [id]);
  return r.rows[0]?.data ?? null;
}
