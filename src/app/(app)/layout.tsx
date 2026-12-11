import Link from "next/link";
import { UnlockEditing } from "@/components/layout/unlock-editing";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { isEditUnlocked } from "@/lib/auth";

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="flex h-16 items-center gap-6 border-b px-4 md:px-6 text-sm font-medium">
        <span className="font-semibold">Opika CRM</span>
        <Link href="/">Dashboard</Link>
        <Link href="/prospects">Prospects</Link>
        <div className="flex-1" />
        <UnlockEditing editUnlocked={await isEditUnlocked()} />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
    </>
  );
}
