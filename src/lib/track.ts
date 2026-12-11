import { prisma } from "@/lib/prisma";
import type { Step } from "@/lib/stats";

// Records the first time only. Unknown ids update nothing.
export function mark(id: string, step: Step) {
  return prisma.prospect.updateMany({ where: { id, [step]: null }, data: { [step]: new Date() } });
}
