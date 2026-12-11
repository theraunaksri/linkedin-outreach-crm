import { prisma } from "@/lib/prisma";
import { mark } from "@/lib/track";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { id, type, pct } = body ?? {};
  if (typeof id !== "string") return new Response(null, { status: 400 });

  if (type === "click") await mark(id, "clickedAt");
  else if (type === "action") await mark(id, "actionAt");
  else if (type === "watch" && Number.isInteger(pct) && pct > 0 && pct <= 100) {
    await prisma.prospect.updateMany({ where: { id, watchPct: { lt: pct } }, data: { watchPct: pct } });
    if (pct >= 50) await mark(id, "watchedAt");
  } else return new Response(null, { status: 400 });

  return new Response(null, { status: 204 });
}
