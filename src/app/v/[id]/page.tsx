import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Landing } from "./landing";

export const metadata: Metadata = { title: "A short video for your firm", description: "", robots: { index: false } };

export default async function LandingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.prospect.findUnique({ where: { id }, select: { firm: true } });
  return <Landing id={id} firm={p?.firm ?? ""} video={process.env.VIDEO_URL} cta={process.env.CTA_URL} />;
}
