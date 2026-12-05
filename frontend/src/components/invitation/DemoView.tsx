"use client";

import { useEffect, useMemo, useState } from "react";
import { registry } from "./registry";
import { sampleData } from "./sampleData";
import { assetUrl, type CatalogItem } from "./catalog";
import type { InvitationData, InvitationMedia } from "@/types/invitation";

const MAX_PHOTOS = 12;

// Returns the URL when the file exists in /public, otherwise null.
const probe = async (url: string) => {
  try {
    return (await fetch(url, { method: "HEAD" })).ok ? url : null;
  } catch {
    return null;
  }
};

export default function DemoView({ item }: { item: CatalogItem }) {
  const [media, setMedia] = useState<InvitationMedia | null>(null);

  useEffect(() => {
    let stale = false;
    const u = (f: string) => probe(assetUrl(item.slug, f));
    (async () => {
      const [cover, hero, groom, bride, background, music, ...photos] = await Promise.all([
        u("cover.jpg"), u("hero.jpg"), u("groom.jpg"), u("bride.jpg"), u("background.jpg"), u("music.mp3"),
        ...Array.from({ length: MAX_PHOTOS }, (_, i) => u(`photo-${i + 1}.jpg`)),
      ]);
      if (stale) return;
      setMedia({
        cover_url: cover, hero_url: hero, groom_url: groom, bride_url: bride, background_url: background, music_url: music,
        photos: photos.flatMap((url, i) => (url ? [{ id: String(i), url }] : [])),
      });
    })();
    return () => { stale = true; };
  }, [item.slug]);

  const data: InvitationData | null = useMemo(() => {
    if (!media) return null;
    const g = sampleData.couple.groom, b = sampleData.couple.bride;
    return {
      ...sampleData,
      title: `Đám cưới ${item.groom} & ${item.bride}`,
      template: { code: item.templateCode },
      couple: {
        groom: { ...g, short_name: item.groom, full_name: item.groom },
        bride: { ...b, short_name: item.bride, full_name: item.bride },
      },
      media,
    };
  }, [media, item]);

  const Template = registry[item.templateCode];
  if (!Template) return <p style={{ padding: 24 }}>Mẫu chưa có giao diện.</p>;
  if (!data) return <p style={{ padding: 24 }}>Đang tải...</p>;
  return <Template data={data} preview />;
}