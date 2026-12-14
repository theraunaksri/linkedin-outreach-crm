import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { totals, rate } from "@/lib/stats";

export const dynamic = "force-dynamic";

// Full class names, so Tailwind can find them.
const TONES = {
  blue: "from-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-300",
  sky: "from-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300",
  violet: "from-violet-500/15 border-violet-500/30 text-violet-700 dark:text-violet-300",
  emerald: "from-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300",
  amber: "from-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300",
  rose: "from-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300",
};

function Stat({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone: keyof typeof TONES }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br to-transparent p-5 ${TONES[tone]}`}>
      <div className="text-sm font-medium">{label}</div>
      <div className="mt-1 text-4xl font-bold tabular-nums text-foreground">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const daily = (await searchParams).tab === "daily";
  const [rows, days, li, calls] = await Promise.all([
    prisma.prospect.findMany(),
    prisma.dailyStat.findMany({ orderBy: { date: "desc" } }),
    prisma.linkedInTotals.findUnique({ where: { id: 1 } }),
    prisma.callTotals.findUnique({ where: { id: 1 } }),
  ]);

  const sum = (k: "sent" | "opened" | "replies") => days.reduce((n, d) => n + d[k], 0);
  const email = { sent: sum("sent"), opened: sum("opened"), replies: sum("replies") };
  const linkedin = li ?? { sent: 0, accepted: 0, replies: 0 };
  const t = totals(rows);
  const max = Math.max(1, ...days.map((d) => d.sent));
  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-medium ${active ? "bg-blue-600 text-white" : "text-muted-foreground hover:text-foreground"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">CPA outreach</h1>
        <nav className="flex gap-1 rounded-full border p-1">
          <Link href="/" className={tab(!daily)}>Overview</Link>
          <Link href="/?tab=daily" className={tab(daily)}>Day by day</Link>
        </nav>
      </div>

      {daily ? (
        <section className="space-y-2">
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="border-b bg-blue-500/10 text-left">
                  {["Date", "Emails sent", "Opened", "Replies"].map((h) => (
                    <th key={h} className="p-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((d) => (
                  <tr key={d.date} className="border-b last:border-0">
                    <td className="p-3">{d.date}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="w-10">{d.sent}</span>
                        <span className="h-2 rounded-full bg-blue-500" style={{ width: `${(d.sent / max) * 10}rem` }} />
                      </div>
                    </td>
                    <td className="p-3">{d.opened}</td>
                    <td className="p-3">{d.replies}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">Email only. LinkedIn is tracked as running totals.</p>
        </section>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat tone="blue" label="Emails sent" value={email.sent} />
            <Stat tone="sky" label="LinkedIn requests sent" value={linkedin.sent} />
            <Stat tone="violet" label="Email open rate" value={rate(email.opened, email.sent)} />
            <Stat tone="sky" label="LinkedIn accept rate" value={rate(linkedin.accepted, linkedin.sent)} sub={`${linkedin.accepted} accepted`} />
            <Stat
              tone="amber"
              label="Reply rate"
              value={rate(email.replies + linkedin.replies, email.sent + linkedin.accepted)}
              sub={`Email ${rate(email.replies, email.sent)}, LinkedIn ${rate(linkedin.replies, linkedin.accepted)}`}
            />
            <Stat tone="rose" label="Video watch rate" value={rate(t.watchedAt, t.clickedAt)} sub={`${t.watchedAt} watched half or more`} />
            <Stat tone="emerald" label="Calls booked" value={calls?.booked ?? 0} sub="Email and LinkedIn" />
            <Stat tone="emerald" label="Calls held" value={calls?.held ?? 0} sub="Calls that took place" />
          </div>
        </>
      )}
    </div>
  );
}
