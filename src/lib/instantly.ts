// Parses Instantly's analytics CSV (Date,Sent,Opened,Unique Opened,Replies,Unique Replies,Clicks,Unique Clicks).
export function parseInstantly(text: string) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const col = head.split(",").map((h) => h.trim());
  const at = (name: string) => col.indexOf(name);
  const need = ["Date", "Sent", "Unique Opened", "Unique Replies", "Unique Clicks"].map((n) => [n, at(n)] as const);
  const missing = need.filter(([, i]) => i < 0).map(([n]) => n);
  if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}`);

  return lines
    .map((l) => l.split(","))
    .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c[at("Date")]?.trim()))
    .map((c) => ({
      date: c[at("Date")].trim(),
      sent: Number(c[at("Sent")]) || 0,
      opened: Number(c[at("Unique Opened")]) || 0,
      replies: Number(c[at("Unique Replies")]) || 0,
      clicks: Number(c[at("Unique Clicks")]) || 0,
    }));
}
