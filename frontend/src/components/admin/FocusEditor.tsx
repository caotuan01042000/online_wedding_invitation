"use client";

import { useRef, useState } from "react";
import Modal from "@/components/admin/Modal";
import { api } from "@/lib/api";
import type { MediaItem } from "@/components/admin/MediaManager";

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

// Click or drag on the full image to pick the point that must stay visible (the faces).
export default function FocusEditor({ invitationId, item, onClose, onSaved }: {
  invitationId: string; item: MediaItem; onClose: () => void; onSaved: () => void;
}) {
  const [pos, setPos] = useState({ x: item.focus_x ?? 50, y: item.focus_y ?? 30 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    setPos({ x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) });
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api(`/api/admin/invitations/${invitationId}/media/${item.id}/focus`, { method: "PATCH", body: JSON.stringify(pos) });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
      setBusy(false);
    }
  };

  const css = `${pos.x}% ${pos.y}%`;
  return (
    <Modal title="Chỉnh vị trí ảnh" onClose={onClose}>
      <p>Bấm hoặc kéo vào khuôn mặt trên ảnh. Khung bên dưới là cách ảnh hiển thị trên thiệp.</p>
      <div ref={box} style={{ position: "relative", display: "inline-block", maxWidth: "100%", touchAction: "none", cursor: "crosshair" }}
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
        onPointerMove={(e) => drag.current && move(e)}
        onPointerUp={() => (drag.current = false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt="" draggable={false} style={{ display: "block", maxWidth: "100%", maxHeight: "45vh" }} />
        <span style={{ position: "absolute", left: `${pos.x}%`, top: `${pos.y}%`, width: 22, height: 22, margin: "-11px 0 0 -11px",
          borderRadius: "50%", border: "3px solid #fff", background: "rgba(255,45,149,.55)", boxShadow: "0 0 0 2px #000", pointerEvents: "none" }} />
      </div>
      <div style={{ display: "flex", gap: 12, margin: "14px 0" }}>
        {[["Thẻ dọc 3:4", "3/4"], ["Thẻ vuông", "1/1"]].map(([label, ratio]) => (
          <div key={ratio} style={{ textAlign: "center", fontSize: 12 }}>
            <div style={{ width: 120, aspectRatio: ratio, borderRadius: 8, backgroundImage: `url(${item.url})`, backgroundSize: "cover", backgroundPosition: css }} />
            {label}
          </div>
        ))}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="b g" onClick={onClose}>Hủy</button>
        <button type="button" className="b" disabled={busy} onClick={save}>{busy ? "Đang lưu..." : "Lưu vị trí"}</button>
      </div>
    </Modal>
  );
}