import { prisma } from "@/lib/prisma";
import { totals, rate, daily, isEmail, stepsFor } from "@/lib/stats";
import { Card, CardContent } from "@/components/ui/card";
import type { DailyStatModel as DailyStat, ProspectModel as Prospect } from "@/generated/prisma/models";

export const dynamic = "force-dynamic";

const Cards = ({ cards }: { cards: string[][] }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
    {cards.map(([label, value, sub]) => (
      <Card key={label}>
        <CardContent>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-3xl font-bold tabular-nums">{value}</div>
          <div className="text-xs text-muted-foreground">{sub}</div>
        </CardContent>
      </Card>
    ))}
  </div>
);

// Sent, opens, replies and link clicks come from Instantly. Video and action come from our landing page.
function EmailChannel({ days, rows }: { days: DailyStat[]; rows: Prospect[] }) {
  const sum = (k: "sent" | "opened" | "replies" | "clicks") => days.reduce((n, d) => n + d[k], 0);
  const sent = sum("sent");
  const t = totals(rows);
  const head = ["Date", "Sent", "Opened", "Replies", "Clicks"];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Email (automated)</h2>
      <Cards
        cards={[
          ["Emails sent", String(sent), "from Instantly"],
          ["Open rate", rate(sum("opened"), sent), `${sum("opened")} unique opens`],
          ["Reply rate", rate(sum("replies"), sent), `${sum("replies")} replies`],
          ["Landing page visits", String(t.clickedAt), `${rate(t.clickedAt, sent)} of sent`],
          ["Video watch rate", rate(t.watchedAt, t.clickedAt), `${t.watchedAt} watched half or more`],
          ["Action rate", rate(t.actionAt, t.clickedAt), `${t.actionAt} pressed Book a call`],
        ]}
      />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b text-left">
              {head.map((h) => (
                <th key={h} className="p-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.date} className="border-b last:border-0">
                {[d.date, d.sent, d.opened, d.replies, d.clicks].map((v, i) => (
                  <td key={i} className="p-2">{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Channel({ email, rows }: { email: boolean; rows: Prospect[] }) {
  const t = totals(rows);
  const reached = email ? t.sentAt - t.bouncedAt : t.connectedAt;
  const first = email
    ? [
        ["Email delivery rate", rate(reached, t.sentAt), `${reached} of ${t.sentAt} sent`],
        ["Open rate", rate(t.openedAt, reached), `${t.openedAt} opened`],
      ]
    : [
        ["Requests sent", String(t.sentAt), "by hand"],
        ["Accept rate", rate(t.connectedAt, t.sentAt), `${t.connectedAt} accepted`],
      ];
  const cards = [
    ...first,
    ["Click rate", rate(t.clickedAt, reached), `${t.clickedAt} visited the page`],
    ["Video watch rate", rate(t.watchedAt, t.clickedAt), `${t.watchedAt} watched half or more`],
    ["Action rate", rate(t.actionAt, t.clickedAt), `${t.actionAt} pressed Book a call`],
    ["Reply rate", rate(t.repliedAt, reached), `${t.repliedAt} replied`],
  ];
  const steps = stepsFor(email);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{email ? "Email (automated)" : "LinkedIn (manual)"}</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(([label, value, sub]) => (
          <Card key={label}>
            <CardContent>
              <div className="text-sm text-muted-foreground">{label}</div>
              <div className="text-3xl font-bold tabular-nums">{value}</div>
              <div className="text-xs text-muted-foreground">{sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b text-left">
              <th className="p-2">Date</th>
              {steps.map(([k, label]) => (
                <th key={k} className="p-2">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daily(rows).map(([date, counts]) => (
              <tr key={date} className="border-b last:border-0">
                <td className="p-2">{date}</td>
                {steps.map(([k]) => (
                  <td key={k} className="p-2">{counts[k]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function Dashboard() {
  const [rows, days] = await Promise.all([prisma.prospect.findMany(), prisma.dailyStat.findMany({ orderBy: { date: "asc" } })]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">CPA outreach</h1>
      <EmailChannel days={days} rows={rows.filter((r) => isEmail(r.contact))} />
      <Channel email={false} rows={rows.filter((r) => !isEmail(r.contact))} />
    </div>
  );
}
