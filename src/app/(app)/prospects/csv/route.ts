import { prisma } from "@/lib/prisma";
import { isEmail } from "@/lib/stats";

// Quoted, and no leading = + @ so a spreadsheet never reads a cell as a formula.
const cell = (v: string) => `"${v.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  const base = process.env.TRACKING_URL ?? `https://${req.headers.get("host")}`;
  const rows = await prisma.prospect.findMany();
  const lines = rows
    .filter((p) => isEmail(p.contact))
    .map((p) => [p.contact, p.name, p.firm, `${base}/v/${p.id}`].map(cell).join(","));
  return new Response(["email,first_name,company_name,landing_link", ...lines].join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=instantly.csv" },
  });
}
