import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { MAX_UPLOAD_BYTES, saveMedia } from "@/lib/uploads";

// Admin only: upload a picture for the website. Returns the public URL.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  let file: FormDataEntryValue | null;
  try { file = (await req.formData()).get("file"); } catch { return NextResponse.json({ error: "Invalid upload." }, { status: 400 }); }
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Please choose an image." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "That photo is too big (max 12MB)." }, { status: 413 });
  try {
    const id = await saveMedia(Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url: `/api/media/${id}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "That file is not a valid image (use JPG, PNG or WebP)." }, { status: 415 });
  }
}
