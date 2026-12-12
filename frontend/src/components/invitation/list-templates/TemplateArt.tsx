"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicTemplate } from "../catalog";

export default function TemplateArt({ item, index }: { item: PublicTemplate; index: number }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // The image may fail before React hydrates, so check once after mount too.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div className={`template-art theme-${index % 10}`}>
      {item.thumbnail_url && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} className="template-img" loading="lazy" src={item.thumbnail_url} alt={item.name} onError={() => setFailed(true)} />      ) : (
        <>
          <span className="template-kicker">SAVE THE DATE</span>
          <span className="template-ornament">囍</span>
          <span className="template-frame"><span>♥</span></span>
          <span className="template-names">{item.name}</span>
        </>
      )}
    </div>
  );
}