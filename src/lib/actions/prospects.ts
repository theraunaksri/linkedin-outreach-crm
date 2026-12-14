"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { STEPS } from "@/lib/stats";
import { parseInstantly } from "@/lib/instantly";

// One person per line: email or LinkedIn URL, name, firm
export async function importProspects(form: FormData) {
  const data = String(form.get("rows"))
    .split("\n")
    .map((line) => line.split(/[,\t]/).map((cell) => cell.trim()))
    .filter(([contact]) => contact?.includes("@") || contact?.includes("linkedin.com/"))
    .map(([contact, name = "", firm = ""]) => ({ contact: contact.toLowerCase(), name, firm }));
  await prisma.prospect.createMany({ data, skipDuplicates: true });
  revalidatePath("/", "layout");
}

// Marks a step for a pasted list (Instantly export, or LinkedIn work done by hand).
export async function markEmails(form: FormData) {
  const step = String(form.get("step"));
  if (!STEPS.some(([k]) => k === step)) throw new Error("Unknown step");
  const emails = String(form.get("emails")).toLowerCase().split(/[\s,]+/).filter(Boolean);
  await prisma.prospect.updateMany({ where: { contact: { in: emails }, [step]: null }, data: { [step]: new Date() } });
  revalidatePath("/", "layout");
}

// Paste of Instantly's analytics CSV. Re-pasting a day overwrites it.
export async function importDailyStats(form: FormData) {
  for (const row of parseInstantly(String(form.get("csv")))) {
    await prisma.dailyStat.upsert({ where: { date: row.date }, update: row, create: row });
  }
  revalidatePath("/", "layout");
}

export async function saveLinkedInTotals(form: FormData) {
  const n = (k: string) => Math.max(0, Math.trunc(Number(form.get(k))) || 0);
  const data = { sent: n("sent"), accepted: n("accepted"), replies: n("replies") };
  await prisma.linkedInTotals.upsert({ where: { id: 1 }, update: data, create: data });
  revalidatePath("/", "layout");
}

export async function saveCallTotals(form: FormData) {
  const n = (k: string) => Math.max(0, Math.trunc(Number(form.get(k))) || 0);
  const data = { booked: n("booked"), held: n("held") };
  await prisma.callTotals.upsert({ where: { id: 1 }, update: data, create: data });
  revalidatePath("/", "layout");
}
