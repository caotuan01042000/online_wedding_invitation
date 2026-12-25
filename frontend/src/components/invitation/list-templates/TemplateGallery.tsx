"use client";

import { useEffect, useState } from "react";
import type { PublicTemplate } from "../catalog";
import TemplateArt from "./TemplateArt";
import TemplateModal from "./TemplateModal";

type TemplatePageData = {
  items: PublicTemplate[];
  total: number;
  page: number;
  page_size: number;
};

export default function TemplateGallery() {
  const [data, setData] = useState<TemplatePageData | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/public/templates?page=${page}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: TemplatePageData) => setData(d))
      .catch(() => {
        if (!controller.signal.aborted) setError("Không tải được danh sách mẫu, vui lòng thử lại sau");
      });
    return () => controller.abort();
  }, [page]);

  const loading = !error && data?.page !== page;
  const totalPages = data ? Math.ceil(data.total / data.page_size) : 0;
  const offset = data ? (data.page - 1) * data.page_size : 0;

  const goTo = (next: number) => {
    setError("");
    setOpen(null);
    setPage(next);
    document.getElementById("mau")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="mau" className="gallery">
      <div className="gallery-heading">
        <h1>Mẫu thiệp mời đám cưới</h1>
        <p>Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán</p>
        <small>Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa</small>
      </div>
      {error && <p className="dim">{error}</p>}
      {loading && <p className="dim">Đang tải...</p>}
      <div className="template-grid">
        {data?.items.map((t, i) => (
          <button key={t.id} className="template-card" onClick={() => setOpen(i)} aria-label={`Xem mẫu ${t.name}`}>
            <TemplateArt item={t} index={offset + i} />
          </button>
        ))}
      </div>
      {totalPages > 1 && (
        <nav className="pagination" aria-label="Phân trang">
          <button disabled={loading || page <= 1} onClick={() => goTo(page - 1)}>Trước</button>
          <span>Trang {page} / {totalPages}</span>
          <button disabled={loading || page >= totalPages} onClick={() => goTo(page + 1)}>Sau</button>
        </nav>
      )}
      {data && open !== null && data.items[open] && (
        <TemplateModal item={data.items[open]} index={offset + open} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}