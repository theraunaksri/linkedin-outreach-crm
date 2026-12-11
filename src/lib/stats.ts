export const STEPS = [
  ["sentAt", "Sent"],
  ["connectedAt", "Accepted"],
  ["bouncedAt", "Bounced"],
  ["openedAt", "Opened"],
  ["clickedAt", "Clicked"],
  ["watchedAt", "Watched"],
  ["actionAt", "Took action"],
  ["repliedAt", "Replied"],
] as const;

export type Step = (typeof STEPS)[number][0];
export const isEmail = (contact: string) => contact.includes("@");

// Steps that make sense for each channel.
export const stepsFor = (email: boolean) =>
  STEPS.filter(([k]) => (email ? k !== "connectedAt" : k !== "bouncedAt" && k !== "openedAt"));

type Row = Record<Step, Date | null>;

export function totals(rows: Row[]) {
  return Object.fromEntries(STEPS.map(([k]) => [k, rows.filter((r) => r[k]).length])) as Record<Step, number>;
}

export const rate = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "0%");

// ponytail: one fixed timezone, make it a setting if the campaign leaves the US.
const day = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "2-digit", day: "2-digit", year: "numeric" });

// Counts what happened on each day, newest first.
export function daily(rows: Row[]) {
  const days = new Map<string, Record<Step, number>>();
  for (const row of rows) {
    for (const [k] of STEPS) {
      const date = row[k];
      if (!date) continue;
      const [m, d, y] = day.format(date).split("/");
      const key = `${y}/${m}/${d}`;
      if (!days.has(key)) days.set(key, totals([]));
      days.get(key)![k]++;
    }
  }
  return [...days].sort(([a], [b]) => b.localeCompare(a));
}
