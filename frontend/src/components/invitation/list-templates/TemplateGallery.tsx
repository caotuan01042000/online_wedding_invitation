"use client";

import { useState } from "react";
import { CATALOG } from "../catalog";
import TemplateArt from "./TemplateArt";
import TemplateModal from "./TemplateModal";


export default function TemplateGallery() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="mau" className="gallery">
      <div className="gallery-heading">
        <h1>Mẫu thiệp mời đám cưới</h1>
        <p>Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán</p>
        <small>Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa</small>
      </div>
      <div className="template-grid">
        {CATALOG.map((t, i) => (
          <button key={t.slug} className="template-card" onClick={() => setOpen(i)} aria-label={`Xem mẫu ${t.title}`}>
            <TemplateArt item={t} index={i} />
          </button>
        ))}
      </div>
      {open !== null && <TemplateModal item={CATALOG[open]} index={open} onClose={() => setOpen(null)} />}
    </section>
  );
}