"use client";

import { useEffect } from "react";
import Link from "next/link";
import { type CatalogItem } from "../catalog";
import TemplateArt from "./TemplateArt";
import { demoPath, type PublicTemplate } from "../catalog";

const FEATURES = [
  "Tùy chỉnh nội dung", "Ảnh không giới hạn",
  "Google Maps", "Đa ngôn ngữ",
  "Ghi tên khách mời", "Chia sẻ qua link",
  "Xác nhận tham dự", "Nhận lời chúc",
];

export default function TemplateModal({ item, index, onClose }: { item: PublicTemplate; index: number; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const demo = demoPath(item.code);

  // The modal only mounts after a click, so window is always defined here.
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(window.location.origin + demo)}`;

   return (
    <div className="tm-back" onClick={onClose}>
      <div className="tm" role="dialog" aria-modal="true" aria-label={item.name} onClick={(e) => e.stopPropagation()}>
        <button className="tm-x" onClick={onClose} aria-label="Đóng">✕</button>

        <div className="tm-art"><TemplateArt item={item} index={index} /></div>

        <div className="tm-info">
          <h2>{item.name}</h2>
          <p className="dim">{item.description}</p>
          <div className="tm-tags">{item.tags.map((t) => <span key={t}>{t}</span>)}</div>

          <h3>Tính năng</h3>
          <ul className="tm-feat">{FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>

          {item.has_demo && (
            <div className="tm-qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="QR xem demo" width={110} height={110} />
              <p className="dim">Quét mã QR để xem demo trực tiếp trên điện thoại</p>
            </div>
          )}

          <p className="dim tm-note">Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán<br />Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa</p>
          <div className="tm-btns">
            <Link href="/admin/invitations/new" className="btn lg">+ Tạo thiệp</Link>
            {item.has_demo
              ? <Link href={demo} target="_blank" className="btn ghost lg">Xem demo</Link>
              : <span className="btn ghost lg" aria-disabled style={{ opacity: 0.5, cursor: "default" }}>Chưa có demo</span>}
          </div>
        </div>
      </div>
    </div>
  );
}