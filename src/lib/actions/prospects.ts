"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertEditUnlocked } from "@/lib/auth";
import { STEPS } from "@/lib/stats";
import { parseInstantly } from "@/lib/instantly";

// One person per line: email or LinkedIn URL, name, firm
export async function importProspects(form: FormData) {
  await assertEditUnlocked();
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
  await assertEditUnlocked();
  const step = String(form.get("step"));
  if (!STEPS.some(([k]) => k === step)) throw new Error("Unknown step");
  const emails = String(form.get("emails")).toLowerCase().split(/[\s,]+/).filter(Boolean);
  await prisma.prospect.updateMany({ where: { contact: { in: emails }, [step]: null }, data: { [step]: new Date() } });
  revalidatePath("/", "layout");
}

// Paste of Instantly's analytics CSV. Re-pasting a day overwrites it.
export async function importDailyStats(form: FormData) {
  await assertEditUnlocked();
  for (const row of parseInstantly(String(form.get("csv")))) {
    await prisma.dailyStat.upsert({ where: { date: row.date }, update: row, create: row });
  }
  revalidatePath("/", "layout");
}
