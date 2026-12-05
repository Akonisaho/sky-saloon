import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/uploads";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });

  let file: FormDataEntryValue | null;
  try { file = (await req.formData()).get("file"); } catch { return NextResponse.json({ error: "Invalid upload." }, { status: 400 }); }
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Please choose an image." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "That photo is too big (max 8MB)." }, { status: 413 });

  try {
    const id = await saveUpload(Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "That file is not a valid image (use JPG, PNG or WebP)." }, { status: 415 });
  }
}
