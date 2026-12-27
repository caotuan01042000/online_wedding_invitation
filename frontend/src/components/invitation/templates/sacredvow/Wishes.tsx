"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { reduced } from "./Fx";
import type { TemplateProps } from "@/types/invitation";
import { useWishes } from "../../shared/useWishes";

const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
};

// Tách riêng để gõ chữ không làm cả thiệp render lại.
export function Wishes({ data, preview }: TemplateProps) {
  const { wishes, send, sending, error } = useWishes(data, preview);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const initial = useRef(new Set(data.wishes.map((w) => w.created_at + w.guest_name)));

  // Bong bóng lời chúc bay lên và tim bắn (theo mẫu Nơ Đỏ).
  const [tick, setTick] = useState(0);
  const [hearts, setHearts] = useState<number[]>([]);
  useEffect(() => {
    if (!wishes.length || reduced()) return;
    const id = setInterval(() => setTick((t) => t + 1), 2800);
    return () => clearInterval(id);
  }, [wishes.length]);
  const floating = [tick - 1, tick].filter((t) => t >= 0 && wishes.length > 0);

  return (
    <>
    <div className="sv-float">
      <ul aria-hidden>
        {floating.map((t) => { const x = wishes[t % wishes.length]; return <li key={t}><span><b>{x.name}:</b> {x.text}</span></li>; })}
      </ul>
      <button type="button" aria-label="Bắn tim" onClick={() => setHearts((h) => [...h.slice(-12), ...[0, 1, 2].map((n) => Date.now() + n)])}>♥</button>
      {hearts.map((k, i) => <i key={k} aria-hidden style={{ "--x": `${((k * 37 + i * 23) % 70) - 35}px` } as CSSProperties} onAnimationEnd={() => setHearts((h) => h.filter((v) => v !== k))}>♥</i>)}
    </div>
    <section className="sv-sec">
      <h2 data-fx="write" data-fx-dur="1.5">Lời chúc phúc</h2>
      <form className="sv-form" data-fx="fade-up" onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim() || text.trim().length < 3) return setNote("Xin nhập tên và lời chúc từ 3 ký tự.");
        setNote("");
        if (await send(name.trim(), text.trim())) { setText(""); setNote("Đã gửi lời chúc. Xin cảm ơn!"); }
      }}>
        <label>Tên của bạn
          <input required maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Lời chúc
          <textarea required minLength={3} maxLength={300} rows={4} value={text} onChange={(e) => { setText(e.target.value); setNote(""); }} />
          <small>{text.length}/300</small>
        </label>
        <button className="sv-send" disabled={sending}>{sending ? "Đang gửi…" : "Gửi lời chúc"}</button>
        <p role="status" className={error ? "sv-error" : "sv-ok"}>{error || note}</p>
      </form>
      <ul className="sv-wishes">
        {wishes.slice(0, 15).map((w) => {
          const key = w.at + w.name;
          return (
            <li key={key + w.text} className={initial.current.has(key) ? undefined : "sv-new"}>
              <p>{w.text}</p>
              <footer><b>{w.name}</b><time dateTime={w.at}>{day(w.at)}</time></footer>
            </li>
          );
        })}
      </ul>
    </section>
    </>
  );
}