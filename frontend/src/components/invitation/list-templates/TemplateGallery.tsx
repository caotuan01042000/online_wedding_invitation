"use client";

import { useEffect, useState } from "react";
import type { PublicTemplate } from "../catalog";
import TemplateArt from "./TemplateArt";
import TemplateModal from "./TemplateModal";

export default function TemplateGallery() {
  const [items, setItems] = useState<PublicTemplate[] | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/public/templates")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: { items: PublicTemplate[] }) => setItems(d.items))
      .catch(() => setError("Không tải được danh sách mẫu, vui lòng thử lại sau"));
  }, []);

  return (
    <section id="mau" className="gallery">
      <div className="gallery-heading">
        <h1>Mẫu thiệp mời đám cưới</h1>
        <p>Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán</p>
        <small>Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa</small>
      </div>
      {error && <p className="dim">{error}</p>}
      {!items && !error && <p className="dim">Đang tải...</p>}
      <div className="template-grid">
        {items?.map((t, i) => (
          <button key={t.id} className="template-card" onClick={() => setOpen(i)} aria-label={`Xem mẫu ${t.name}`}>
            <TemplateArt item={t} index={i} />
          </button>
        ))}
      </div>
      {items && open !== null && <TemplateModal item={items[open]} index={open} onClose={() => setOpen(null)} />}
    </section>
  );
}