import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { importProspects, markEmails, importDailyStats, saveLinkedInTotals, saveCallTotals } from "@/lib/actions/prospects";
import { STEPS, isEmail } from "@/lib/stats";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default async function Prospects() {
  const [rows, h, li, calls] = await Promise.all([
    prisma.prospect.findMany({ orderBy: { createdAt: "desc" } }),
    headers(),
    prisma.linkedInTotals.findUnique({ where: { id: 1 } }),
    prisma.callTotals.findUnique({ where: { id: 1 } }),
  ]);
  // The warmed up domain goes in TRACKING_URL once it points at this app.
  const base = process.env.TRACKING_URL ?? `https://${h.get("host")}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Prospects ({rows.length})</h1>
      <div className="grid gap-6 md:grid-cols-2">
          <form action={importProspects} className="space-y-2">
            <label className="text-sm font-medium" htmlFor="rows">Add people, one per line: email or LinkedIn URL, name, firm</label>
            <Textarea id="rows" name="rows" rows={5} required />
            <Button type="submit">Add</Button>
          </form>
          <form action={markEmails} className="space-y-2">
            <label className="text-sm font-medium" htmlFor="emails">Paste emails or LinkedIn URLs and mark them</label>
            <Textarea id="emails" name="emails" rows={5} required />
            <div className="flex gap-2">
              <select name="step" aria-label="Mark as" className="rounded-md border bg-background px-2 text-sm">
                <option value="sentAt">Sent</option>
                <option value="connectedAt">Accepted (LinkedIn)</option>
                <option value="openedAt">Opened</option>
                <option value="bouncedAt">Bounced</option>
                <option value="repliedAt">Replied</option>
              </select>
              <Button type="submit">Mark</Button>
            </div>
          </form>
        </div>
      <form action={importDailyStats} className="max-w-xl space-y-2">
          <label className="text-sm font-medium" htmlFor="csv">Paste the Instantly analytics CSV (email numbers)</label>
          <Textarea id="csv" name="csv" rows={4} required />
          <Button type="submit">Update email numbers</Button>
        </form>
      <form action={saveLinkedInTotals} className="max-w-xl space-y-2">
        <div className="text-sm font-medium">LinkedIn totals (type the running totals)</div>
        <div className="flex flex-wrap items-end gap-2">
          {(["sent", "accepted", "replies"] as const).map((k) => (
            <label key={k} className="text-sm">
              <span className="block capitalize">{k}</span>
              <input name={k} type="number" min={0} defaultValue={li?.[k] ?? 0} className="w-24 rounded-md border bg-background px-2 py-1.5" />
            </label>
          ))}
          <Button type="submit">Save</Button>
        </div>
      </form>
      <form action={saveCallTotals} className="max-w-xl space-y-2">
        <div className="text-sm font-medium">Calls, email and LinkedIn together (type the running totals)</div>
        <div className="flex flex-wrap items-end gap-2">
          {(["booked", "held"] as const).map((k) => (
            <label key={k} className="text-sm">
              <span className="block capitalize">{k}</span>
              <input name={k} type="number" min={0} defaultValue={calls?.[k] ?? 0} className="w-24 rounded-md border bg-background px-2 py-1.5" />
            </label>
          ))}
          <Button type="submit">Save</Button>
        </div>
      </form>
      <a href="/prospects/csv" className="inline-block text-sm underline">Download list for Instantly (CSV)</a>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              {["Email or LinkedIn", "Channel", "Name", "Firm", "Latest step", "Video", "Landing page link", "Open pixel link"].map((c) => (
                <th key={c} className="p-2">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="p-2">{p.contact}</td>
                <td className="p-2">{isEmail(p.contact) ? "Email" : "LinkedIn"}</td>
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.firm}</td>
                <td className="p-2">{STEPS.findLast(([k]) => p[k])?.[1] ?? "Not sent"}</td>
                <td className="p-2">{p.watchPct}%</td>
                <td className="p-2 select-all">{`${base}/v/${p.id}`}</td>
                <td className="p-2 select-all">{isEmail(p.contact) && `${base}/o/${p.id}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
