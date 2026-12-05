import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalogItem } from "@/components/invitation/catalog";
import DemoView from "@/components/invitation/DemoView";

// params is a Promise in this Next version
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const item = getCatalogItem((await params).slug);
  return { title: item ? `Demo: ${item.title}` : "Không tìm thấy mẫu" };
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const item = getCatalogItem((await params).slug);
  if (!item) notFound();
  return <DemoView item={item} />;
}