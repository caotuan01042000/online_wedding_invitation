"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from "react";

export const ASSET = "/sacredvow/";

// Ảnh lỗi hoặc chưa có file thì tự biến mất, để lộ phần dự phòng phía sau.
export function SafeImg(props: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [bad, setBad] = useState("");
  // ảnh có thể đã lỗi trước khi React gắn onError
  const ref = useCallback((el: HTMLImageElement | null) => { if (el?.complete && !el.naturalWidth && el.loading !== "lazy") setBad(props.src); }, [props.src]);
  return bad === props.src ? null : <img alt="" {...props} ref={ref} onError={() => setBad(props.src)} />;
}

export const Cross = () => (
  <svg className="sv-cross" viewBox="0 0 24 36" aria-hidden><path d="M12 1v34M3 11h18" /></svg>
);
export const Olive = () => (
  <svg className="sv-olive" viewBox="0 0 160 30" aria-hidden>
    <path d="M4 18Q80 6 156 18" fill="none" stroke="currentColor" />
    {[22, 44, 66, 94, 116, 138].map((x, i) => (
      <ellipse key={x} cx={x} cy={i % 2 ? 19 : 7} rx="10" ry="3.2" transform={`rotate(${i % 2 ? 24 : -24} ${x} ${i % 2 ? 19 : 7})`} />
    ))}
  </svg>
);

export function Countdown({ at }: { at?: string | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const target = at ? Date.parse(at) : NaN;
  if (Number.isNaN(target)) return null;
  if (now !== null && now >= target) return <p className="sv-note">Ngày hồng phúc đã đến.</p>;
  const s = now === null ? null : Math.floor((target - now) / 1000);
  const v = s === null ? [] : [s / 86400, (s % 86400) / 3600, (s % 3600) / 60, s % 60].map(Math.floor);
  return (
    <dl className="sv-count">
      {["ngày", "giờ", "phút", "giây"].map((l, i) => (
        <div key={l}><dd>{v[i] ?? "–"}</dd><dt>{l}</dt></div>
      ))}
    </dl>
  );
}

export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="sv-modal" aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <button type="button" className="sv-x" onClick={onClose} aria-label="Đóng">✕</button>
      {children}
    </dialog>
  );
}

