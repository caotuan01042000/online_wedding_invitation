import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { registry } from "@/components/invitation/registry";
import type { InvitationData } from "@/types/invitation";

const BACKEND = process.env.BACKEND_URL || "http://localhost:8080";

// cache(): generateMetadata and the page share one request.
const load = cache(async (slug: string): Promise<InvitationData | null> => {
  const res = await fetch(`${BACKEND}/api/public/invitations/${encodeURIComponent(slug)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("không tải được thiệp");
  return res.json();
});

// params is a Promise in this Next version
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Không tìm thấy thiệp" };

  // Chọn ảnh theo thứ tự ưu tiên
  const image =
    data.media.cover_url ??
    data.media.hero_url ??
    data.media.photos[0]?.url ??
    data.media.groom_url ??
    null;

  const e = data.event;
  const date = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric", year: "numeric",
  }).format(new Date(e.ceremony_at));
  const description = `Trân trọng kính mời bạn đến dự lễ cưới ngày ${date}${e.venue_name ? ` tại ${e.venue_name}` : ""}.`;

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourdomain.com";

  return {
    metadataBase: new URL(site),
    title: data.title,
    description,
    openGraph: {
      type: "website",
      title: data.title,
      description,
      url: `/i/${slug}`,
      siteName: "Thiệp Cưới",
      locale: "vi_VN",
      images: image ? [{ url: image, width: 1200, height: 630, alt: data.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: data.title,
      description,
      images: image ? [image] : [],
    },
  };
}
export default async function InvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();

  const Template = registry[data.template.code];
  if (!Template) notFound();

  return <Template data={data} />;
}