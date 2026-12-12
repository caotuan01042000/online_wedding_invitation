import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { registry } from "@/components/invitation/registry";
import type { InvitationData } from "@/types/invitation";

const BACKEND = process.env.BACKEND_URL || "http://localhost:8080";

// cache(): generateMetadata and the page share one request.
const load = cache(async (code: string): Promise<InvitationData | null> => {
  const res = await fetch(`${BACKEND}/api/public/templates/${encodeURIComponent(code)}/demo`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("không tải được demo");
  return res.json();
});

// params is a Promise in this Next version
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const data = await load((await params).code);
  return { title: data ? `Demo: ${data.title}` : "Không tìm thấy mẫu" };
}

export default async function DemoPage({ params }: { params: Promise<{ code: string }> }) {
  const data = await load((await params).code);
  if (!data) notFound();

  const Template = registry[data.template.code];
  if (!Template) notFound();

  return <Template data={data} preview />; // preview: wishes stay local, nothing is written to the DB
}