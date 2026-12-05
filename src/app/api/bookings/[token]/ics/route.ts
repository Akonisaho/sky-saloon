import { icsFile } from "@/lib/calendar";
import { findByToken } from "@/lib/store";

export async function GET(_: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const b = /^[a-f0-9]{32}$/.test(token) ? await findByToken(token) : null;
  if (!b) return new Response("Not found", { status: 404 });
  return new Response(icsFile(b), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="sky-saloon-${b.code}.ics"` },
  });
}
