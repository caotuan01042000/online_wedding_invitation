"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Be_Vietnam_Pro, Cormorant_Garamond, Great_Vibes, Pinyon_Script } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toSongHy } from "./adapter";
import { useWishes } from "../../shared/useWishes";

const fScript = Pinyon_Script({ subsets: ["vietnamese", "latin"], weight: "400", display: "swap", variable: "--f-script" });
const fHead = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: "400", display: "swap", variable: "--f-head" });
const fSerif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["500", "600"], display: "swap", variable: "--f-serif" });
const fSans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["300", "500"], style: ["normal", "italic"], display: "swap", variable: "--f-sans" });

/* Ảnh trang trí trong public/songhy/. Thiếu file nào thì chỗ đó chỉ còn màu nền. */
const IMG = "/songhy/";

/* ===== Hiệu ứng khi cuộn (thay GSAP + ScrollTrigger của bản gốc, không cần thư viện) ===== */
const EASE_OUT = "cubic-bezier(.165,.84,.44,1)"; // power3.out
const EASE_O2 = "cubic-bezier(.215,.61,.355,1)"; // power2.out
const EASE_I2 = "cubic-bezier(.55,.055,.675,.19)"; // power2.in
const EASE_IO3 = "cubic-bezier(.77,0,.175,1)"; // power3.inOut
const FX: Record<string, { from: Keyframe; to: Keyframe; ease?: string; dur?: number }> = {
  "fade-up": { from: { opacity: 0, transform: "translateY(60px)" }, to: { opacity: 1, transform: "none" } },
  "fade-down": { from: { opacity: 0, transform: "translateY(-50px)" }, to: { opacity: 1, transform: "none" } },
  left: { from: { opacity: 0, transform: "translateX(-90px)" }, to: { opacity: 1, transform: "none" } },
  right: { from: { opacity: 0, transform: "translateX(90px)" }, to: { opacity: 1, transform: "none" } },
  zoom: { from: { opacity: 0, transform: "scale(.82)" }, to: { opacity: 1, transform: "none" } },
  "zoom-out": { from: { opacity: 0, transform: "scale(1.18)" }, to: { opacity: 1, transform: "none" } },
  blur: { from: { opacity: 0, filter: "blur(14px)", transform: "translateY(24px)" }, to: { opacity: 1, filter: "blur(0)", transform: "none" } },
  pop: { from: { opacity: 0, transform: "scale(.3)" }, to: { opacity: 1, transform: "none" }, ease: "cubic-bezier(.175,.885,.32,1.275)" },
  "clip-left": { from: { clipPath: "inset(0% 100% 0% 0%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, dur: 1.3 },
};
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Mọi thứ hook tạo ra đều được ghi vào "dọn" để huỷ sạch khi effect chạy lại (StrictMode của Next chạy effect 2 lần)
type Dispose = (() => void)[];

// "Viết chữ": quét mặt nạ từ trái sang phải (data-fx="write")
function prepareWrite(el: HTMLElement, delay: number, dur: number, dispose: Dispose) {
  el.setAttribute("data-writing", "");
  el.style.setProperty("--fx-wr", "-30%");
  let raf = 0;
  const clear = () => { cancelAnimationFrame(raf); el.removeAttribute("data-writing"); el.style.removeProperty("--fx-wr"); };
  dispose.push(clear);
  return () => {
    const start = performance.now() + delay * 1000;
    const total = (dur > 0 ? dur : 1.8) * 1000;
    const step = (now: number) => {
      if (now < start) { raf = requestAnimationFrame(step); return; }
      const t = Math.min(1, (now - start) / total);
      el.style.setProperty("--fx-wr", `${-30 + 145 * easeInOutQuad(t)}%`);
      if (t < 1) raf = requestAnimationFrame(step);
      else clear();
    };
    raf = requestAnimationFrame(step);
  };
}

function prepareAnim(el: Element, def: { from: Keyframe; to: Keyframe; ease?: string }, durMs: number, delayMs: number, dispose: Dispose) {
  const a = el.animate([def.from, def.to], { duration: durMs, delay: delayMs, easing: def.ease ?? EASE_OUT, fill: "both" });
  a.pause();
  a.onfinish = () => a.cancel(); // xong thì trả về trạng thái CSS tự nhiên
  dispose.push(() => a.cancel());
  return () => a.play();
}

function prepareFx(el: HTMLElement, name: string, delay: number, dur: number, dispose: Dispose) {
  const def = FX[name] ?? FX["fade-up"];
  return prepareAnim(el, def, (dur > 0 ? dur : def.dur ?? 1.05) * 1000, delay * 1000, dispose);
}

function useFx(rootRef: React.RefObject<HTMLElement | null>, armed: boolean) {
  const flush = useRef<() => void>(() => {});
  const armedRef = useRef(armed);
  armedRef.current = armed;
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced() || typeof Element.prototype.animate !== "function") return;
    const dispose: Dispose = [];
    const plays = new Map<Element, () => void>();
    let raf = 0;
    // Kích hoạt theo vị trí cuộn giống ScrollTrigger "top 88%": phần tử chạm 88% chiều cao màn hình (hoặc đã cuộn qua) là chạy 1 lần
    const check = () => {
      raf = 0;
      if (!armedRef.current) return;
      const line = window.innerHeight * 0.88;
      plays.forEach((run, el) => {
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        if (atEnd || el.getBoundingClientRect().top < line) { plays.delete(el); run(); }
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(check); };
    const seen = new WeakSet<Element>();
    const scan = () => {
      root.querySelectorAll<HTMLElement>("[data-fx],[data-fx-stagger]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const delay = Number(el.getAttribute("data-fx-delay") || 0);
        const dur = Number(el.getAttribute("data-fx-dur") || 0);
        const stagger = el.getAttribute("data-fx-stagger");
        let run: () => void;
        if (stagger !== null) {
          const f = FX[stagger || "fade-up"] ?? FX["fade-up"];
          const runs = (Array.from(el.children) as HTMLElement[]).map((k, i) => prepareAnim(k, f, 900, i * 120, dispose));
          run = () => runs.forEach((r) => r());
        } else {
          const name = el.getAttribute("data-fx") || "fade-up";
          run = name === "write" || name === "type" ? prepareWrite(el, delay, dur, dispose) : prepareFx(el, name, delay, dur, dispose);
        }
        plays.set(el, run);
      });
      schedule();
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    flush.current = schedule;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
      flush.current = () => {};
      dispose.forEach((d) => d()); // huỷ hết animation + mặt nạ đang giữ, trả phần tử về trạng thái bình thường
    };
  }, [rootRef]);
  useEffect(() => { if (armed) flush.current(); }, [armed]);
}

const HEART = "M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z";

export default function SongHyTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toSongHy(data), [data]);
  const on = (k: string) => data.sections[k] !== false;
  const { wishes, send, sending, error } = useWishes(data, preview);

  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [lb, setLb] = useState<number | null>(null);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [copied, setCopied] = useState("");
  const [giftIdx, setGiftIdx] = useState<number | null>(null);
  const gift = giftIdx === null ? undefined : W.gifts[giftIdx];
  const audio = useRef<HTMLAudioElement>(null);
  const touchX = useRef<number | null>(null);
  const main = useRef<HTMLElement>(null);
  useFx(main, stage === "open");
  const count = W.album.length;
  const step = (d: number) => setLb((i) => (i === null ? null : (i + d + count) % count));

  // khoá cuộn khi cửa chưa mở
  useEffect(() => {
    if (stage === "open") return;
    const el = document.documentElement, prev = el.style.overflow;
    el.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => { el.style.overflow = prev; };
  }, [stage]);

  useEffect(() => {
    if (stage !== "opening") return;
    const id = setTimeout(() => setStage("open"), 1500);
    return () => clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (lb === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [lb, count]);

  // modal mừng cưới: khoá cuộn nền, Esc để đóng
  useEffect(() => {
    if (giftIdx === null) return;
    const el = document.documentElement, prev = el.style.overflow;
    el.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setGiftIdx(null);
    document.addEventListener("keydown", key);
    return () => { el.style.overflow = prev; document.removeEventListener("keydown", key); };
  }, [giftIdx]);

  const play = () => audio.current?.play().then(() => setPlaying(true)).catch(() => {});
  const toggle = () => { if (playing) { audio.current?.pause(); setPlaying(false); } else play(); };
  const openDoor = () => { play(); setStage("opening"); };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wish.name.trim() && wish.text.trim().length >= 3 && (await send(wish.name, wish.text))) setWish({ ...wish, text: "" });
  };
  const copy = (v: string) => navigator.clipboard?.writeText(v).then(() => setCopied(v)).catch(() => {});

  const P = W.party, date = P.date;
  const left = date && now !== null ? Math.max(0, Math.floor((date.ms - now) / 1000)) : null;
  const cd = left === null ? null : [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  const lead = date ? (new Date(Date.UTC(date.y, date.m - 1, 1)).getUTCDay() + 6) % 7 : 0;
  const days = date ? new Date(Date.UTC(date.y, date.m, 0)).getUTCDate() : 0;
  const names = `${W.groom.short} & ${W.bride.short}`;

  const vars = {
    ...(data.theme.primary && { "--do": data.theme.primary }),
    ...(data.theme.deep && { "--do-dam": data.theme.deep }),
  } as React.CSSProperties;

  return (
    <div className={`sh ${fScript.variable} ${fHead.variable} ${fSerif.variable} ${fSans.variable}`} style={vars}>
      <style>{CSS}</style>
      {W.music && <audio ref={audio} src={W.music} loop preload="none" />}

      {stage !== "open" && (
        <div className={`gate ${stage === "opening" ? "go" : ""}`}>
          <div className="door l" /><div className="door r" />
          <button type="button" className="seal" onClick={openDoor} disabled={stage !== "closed"} aria-label="Mở thiệp">囍</button>
          <p className="gate-text">{names}<small>Chạm chữ Hỷ để mở thiệp</small></p>
        </div>
      )}

      <div className="petals" aria-hidden>{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>

      <main ref={main} style={W.background ? { backgroundImage: `url("${W.background}")` } : undefined}>
        <div className="sh-cover red">
          <p className="kicker" data-fx="fade-down">Thiệp mời cưới</p>
          <div className="arch" data-fx="fade-up" data-fx-delay="0.3">{W.hero && <img src={W.hero} alt={names} style={{ objectPosition: W.heroPos }} />}</div>
          <h1><span data-fx="write" data-fx-delay="0.5" data-fx-dur="1.4">{W.groom.short}</span><i data-fx="fade-up" data-fx-delay="1.5">&amp;</i><span data-fx="write" data-fx-delay="1.7" data-fx-dur="1.4">{W.bride.short}</span></h1>
          {date && <p className="big" data-fx="write" data-fx-delay="2.2">{date.dots}</p>}
        </div>

        <section>
          <p className="hy" data-fx="zoom" aria-hidden>囍</p>
          <h2 data-fx="write">Trân trọng kính mời</h2>
          <p data-fx="write" data-fx-delay="0.3" data-fx-dur="2.2">Đến chung vui cùng gia đình chúng tôi trong ngày trọng đại.</p>
          <div className="two fam" data-fx-stagger="fade-up">
            {[W.groom, W.bride].map((f) => (
              <div key={f.label}>
                <h3 data-fx="fade-up">{f.label}</h3>
                {f.parents.map((x) => <p key={x}><b>{x}</b></p>)}
                {f.addr && <p>{f.addr}</p>}
              </div>
            ))}
          </div>
          <div className="two">
            {[W.groom, W.bride].map((p) => (
              <figure key={p.label} data-fx="clip-left">
                <div className="arch">{p.photo && <img src={p.photo} alt={p.full} loading="lazy" />}</div>
                <figcaption><b>{p.full}</b>{p.role}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {W.ceremony.date && (W.ceremony.place || W.ceremony.time) && (
          <section className="red sh-le">
            <div className="sh-le-head">
              <p data-fx="fade-down">Hôn lễ</p>
              <h2 data-fx="write" data-fx-dur="1.6">Thông tin lễ cưới</h2>
            </div>
            <div className="sh-card" data-fx="fade-up">
              <h3>Lễ thành hôn</h3>
              <p className="sh-time">{W.ceremony.time}</p>
              <div className="sh-date">
                <span>{W.ceremony.date.weekday}</span>
                <b>{W.ceremony.date.d}</b>
                <span>Tháng {W.ceremony.date.m} · {W.ceremony.date.y}</span>
              </div>
              {W.lunar && <p className="sh-lunar">({W.lunar.replace(/^\(|\)$/g, "")})</p>}
              {W.ceremony.place && <p className="sh-place">{W.ceremony.place}</p>}
            </div>
          </section>
        )}

        {date && (
          <section>
            <h2 data-fx="write">Tháng {date.m}, {date.y}</h2>
            <div className="cal" data-fx="fade-up">
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <b key={x}>{x}</b>)}
              {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === date.d ? "on" : ""}>{i + 1}</span>)}
            </div>
            {on("countdown") && cd && (
              <div className="cd" role="timer" data-fx-stagger="fade-up">
                {["Ngày", "Giờ", "Phút", "Giây"].map((l, i) => <div key={l}><b>{cd[i]}</b>{l}</div>)}
              </div>
            )}
          </section>
        )}

        {on("album") && count > 0 && (
          <section>
            <h2 data-fx="write">Chuyện đôi mình</h2>
            <div className="album">
              {W.album.map((p, i) => (
                <button type="button" key={p.id} data-fx="clip-left" data-fx-dur="1.1" data-fx-delay={(i % 2) * 0.15} onClick={() => setLb(i)} aria-label={`Xem ảnh ${i + 1}`}>
                  <img src={p.url} alt="" loading="lazy" style={{ objectPosition: p.pos }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {on("map") && (P.place || P.address) && (
          <section className="red">
            <h2 data-fx="write">Tiệc cưới</h2>
            {date && <p className="cap">{P.time}, {date.weekday}, {date.dots}</p>}
            <h3 data-fx="fade-up">{P.place}</h3>
            <p data-fx="fade-up">{P.address}</p>
            {P.mapEmbed && <iframe data-fx="fade-up" src={P.mapEmbed} title="Bản đồ tiệc cưới" loading="lazy" />}
            <div className="btns">
              {P.mapUrl && <a className="btn" href={P.mapUrl} target="_blank" rel="noopener noreferrer">Google Maps</a>}
              {P.appleUrl && <a className="btn" href={P.appleUrl} target="_blank" rel="noopener noreferrer">Apple Maps</a>}
              {P.calendarUrl && <a className="btn" href={P.calendarUrl} target="_blank" rel="noopener noreferrer">Thêm vào lịch</a>}
            </div>
            {W.dressCode && <p>Trang phục: {W.dressCode}</p>}
            <div className="btns">{W.dressColors.map((c) => <span key={c} className="dot" style={{ background: c }} />)}</div>
          </section>
        )}

        {on("schedule") && W.schedule.length > 0 && (
          <section>
            <h2 data-fx="write">Lịch trình</h2>
            <ol className="prog" data-fx-stagger="fade-up">
              {W.schedule.map((x, i) => (
                <li key={`${x.time}-${i}`}>
                  <time>{x.time}</time>
                  <i aria-hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={HEART} /></svg></i>
                  <b>{x.title}</b>
                </li>
              ))}
            </ol>
          </section>
        )}

        {on("guestbook") && on("wishes") && (
          <section>
            <h2 data-fx="write">Sổ lời chúc</h2>
            <form onSubmit={sendWish} data-fx="fade-up">
              <input required maxLength={40} placeholder="Tên của bạn" aria-label="Tên của bạn" value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
              <textarea required minLength={3} maxLength={300} rows={3} placeholder="Lời chúc của bạn" aria-label="Lời chúc" value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
              <button className="btn solid" disabled={sending}>{sending ? "Đang gửi..." : "Gửi lời chúc"}</button>
              <p role="status">{error}</p>
            </form>
            <ul className="wishes">{wishes.map((w, i) => <li key={`${w.at}-${i}`}><b>{w.name}</b>{w.text}</li>)}</ul>
          </section>
        )}

        {on("gifts") && W.gifts.length > 0 && (
          <section>
            <h2 data-fx="write">Hộp mừng cưới</h2>
            <div className={`sh-envs ${W.gifts.length === 1 ? "one" : ""}`} data-fx="zoom">
              {W.gifts.map((g, i) => (
                <button type="button" key={i} className="sh-env" aria-haspopup="dialog" aria-label={`Mở thông tin mừng cưới ${g.label.toLowerCase()}`} onClick={() => { setCopied(""); setGiftIdx(i); }}>
                  <img src={`${IMG}phong-bi.webp`} alt="" ref={(el) => { if (el?.complete && !el.naturalWidth) el.parentElement?.classList.add("no-img"); }} onError={(e) => e.currentTarget.parentElement?.classList.add("no-img")} />
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
            <p data-fx="fade-up">Chạm vào phong bì để xem thông tin tài khoản</p>
          </section>
        )}

        <footer className="red">
          <p className="hy" data-fx="zoom" aria-hidden>囍</p>
          <p data-fx="write">{W.closing || "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi."}</p>
          <h2 data-fx="write">{names}</h2>
        </footer>
      </main>

      {W.music && stage === "open" && (
        <button type="button" className={`music ${playing ? "on" : ""}`} onClick={toggle} aria-pressed={playing} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>♫</button>
      )}

      {gift && (
        <div className="sh-modal" onClick={(e) => e.target === e.currentTarget && setGiftIdx(null)}>
          <div role="dialog" aria-modal="true" aria-label={`Mừng cưới ${gift.label}`}>
            <button type="button" className="sh-close" onClick={() => setGiftIdx(null)} aria-label="Đóng">×</button>
            <h3>Mừng cưới · {gift.label}</h3>
            {gift.qr ? <img src={gift.qr} alt={`Mã QR ${gift.label}`} /> : <p>Chưa có mã QR</p>}
            <dl>
              <dt>Ngân hàng</dt><dd>{gift.bank || "—"}</dd>
              <dt>Số tài khoản</dt><dd>{gift.no || "—"}</dd>
              <dt>Chủ tài khoản</dt><dd>{gift.name ? gift.name.toUpperCase() : "—"}</dd>
            </dl>
            <button type="button" className="btn solid" onClick={() => copy(gift.no)}>{copied === gift.no ? "Đã sao chép" : "Sao chép số tài khoản"}</button>
          </div>
        </div>
      )}

      {lb !== null && W.album[lb] && (
        <div className="lb" role="dialog" aria-label="Xem ảnh"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          }}>
          <img src={W.album[lb].url} alt="" />
          <button type="button" className="x" onClick={() => setLb(null)} aria-label="Đóng">✕</button>
          <button type="button" className="prev" onClick={() => step(-1)} aria-label="Ảnh trước">‹</button>
          <button type="button" className="next" onClick={() => step(1)} aria-label="Ảnh sau">›</button>
        </div>
      )}
    </div>
  );
}

const CSS = `
.sh{--do:#B3121B;--do-dam:#7E0A12;--vang:#E8C36A;--giay:#FFF6EC;--muc:#3A0D0F;font:300 15px/1.75 var(--f-sans,sans-serif),sans-serif;color:var(--muc);background:var(--do-dam);min-height:100dvh}
.sh *{box-sizing:border-box;margin:0;padding:0}
.sh main{max-width:480px;margin:0 auto;background:var(--giay) center/cover;overflow:clip;text-align:center}
.sh section,.sh .sh-cover,.sh footer{padding:56px 24px}
.sh section>*+*,.sh footer>*+*{margin-top:16px}
.sh .red{background:var(--do) url(${IMG}nen-do.webp);color:var(--giay)}
.sh h1,.sh h2,.sh h3,.sh .big{font-family:var(--f-serif,serif),serif;font-weight:500;line-height:1.3;overflow-wrap:anywhere}
.sh h1{font:400 clamp(52px,17vw,80px)/1.15 var(--f-script,cursive);color:var(--vang);margin:28px 0 8px;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.sh h1 i{display:flex;align-items:center;justify-content:center;gap:16px;font-style:normal;font-size:.75em;color:#FFF1C9}
.sh h1 i::before,.sh h1 i::after{content:"";width:56px;height:1px;background:linear-gradient(90deg,transparent,var(--vang),transparent)}
.sh h2{font-size:26px;letter-spacing:.12em;text-transform:uppercase;color:var(--do)}
.sh h2::after{content:"❖";display:block;font-size:12px;margin-top:6px;color:#B8893A}
.sh footer h2{font:400 46px/1.3 var(--f-script,cursive);letter-spacing:0;text-transform:none}
.sh footer h2::after{content:none}
.sh h3{font-size:21px}
.sh .red h2{color:var(--vang)}
.sh .big{font-size:36px}
.sh section.sh-le{padding:48px 16px}
.sh .sh-le-head{position:relative;padding:14px 0 18px}
.sh .sh-le-head::before{content:"";position:absolute;left:0;top:-8px;width:44%;height:130px;background:url(${IMG}le-cuoi.webp) center/contain no-repeat;opacity:.85;pointer-events:none}
.sh .sh-le-head>*{position:relative}
.sh .sh-le-head p{font-size:13px;font-weight:500;letter-spacing:.4em;text-transform:uppercase;color:var(--vang)}
.sh .sh-le h2{font:400 clamp(34px,11vw,48px)/1.6 var(--f-head,cursive);letter-spacing:0;text-transform:none}
.sh .sh-le h2::after{content:none}
.sh .sh-card{border:1px solid var(--vang);border-radius:18px;background:rgba(122,12,22,.55);padding:30px 12px}
.sh .sh-card h3{font-size:28px;color:#F3D49A}
.sh .sh-time{margin-top:14px;font-weight:500;font-size:17px;letter-spacing:.3em;color:var(--vang)}
.sh .sh-date{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin-top:14px}
.sh .sh-date span{border-block:1px solid rgba(232,195,106,.75);padding:9px 0;font-size:13px;white-space:nowrap}
.sh .sh-date span:first-child{text-transform:capitalize}
.sh .sh-date b{font:600 62px/1 var(--f-serif,serif);color:#FFF1C9}
.sh .sh-lunar{margin-top:16px;font-style:italic;color:#F3D49A}
.sh .sh-place{margin-top:14px;font-weight:500}
.sh main>.sh-le.red::after{display:none}
.sh .cap::first-letter{text-transform:uppercase}
.sh .hy{font:64px/1 serif;color:var(--do)}
.sh .red .hy{color:var(--vang)}
.sh img{display:block;max-width:100%}
.sh .sh-cover{position:relative}
.sh .sh-cover::before,.sh .sh-cover::after{content:"";position:absolute;top:0;width:45%;aspect-ratio:1;background:url(${IMG}hoa-goc.webp) center/contain no-repeat;z-index:1;pointer-events:none}
.sh .sh-cover::before{left:0}
.sh .sh-cover::after{right:0;transform:scaleX(-1)}
.sh .arch{aspect-ratio:3/4;border-radius:999px 999px 4px 4px;overflow:clip;border:2px solid var(--vang);outline:1px solid var(--vang);outline-offset:6px;background:var(--do-dam)}
.sh .sh-cover .arch{width:82%;margin:12px auto 0}
.sh .arch img{width:100%;height:100%;object-fit:cover}
.sh .two{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:32px}
.sh .fam p{font-size:15px}
.sh figcaption{margin-top:14px}
.sh figcaption b{display:block;font:600 21px/1.3 var(--f-serif,serif),serif}
.sh .cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.sh .cal span{aspect-ratio:1;display:grid;place-items:center}
.sh .cal .on{background:var(--do);color:var(--vang);border-radius:50%;font-weight:700}
.sh .cd{display:flex;justify-content:center;gap:24px}
.sh .cd b{display:block;font:32px var(--f-serif,serif),serif;color:var(--do);font-variant-numeric:tabular-nums}
.sh .album{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sh .album button{overflow:hidden;border:0;cursor:pointer;aspect-ratio:3/4}
.sh .album button:nth-child(3n+1){grid-column:span 2;aspect-ratio:4/3}
.sh .album img{width:100%;height:100%;object-fit:cover}
.sh iframe{width:100%;height:240px;border:2px solid var(--vang)}
.sh .btns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.sh .btn{display:inline-block;padding:11px 20px;border:1px solid var(--vang);border-radius:4px;background:var(--vang);color:var(--muc);font:700 16px var(--f-sans,sans-serif),sans-serif;text-decoration:none;cursor:pointer}
.sh .solid{background:var(--do);border-color:var(--do);color:var(--giay)}
.sh .btn:disabled{opacity:.6}
.sh .dot{width:28px;height:28px;border-radius:50%;border:2px solid var(--giay)}
.sh ol,.sh ul{list-style:none}
.sh li{text-align:left}
.sh .prog{display:grid;gap:14px;margin-top:24px}
.sh .prog li{display:grid;grid-template-columns:62px 46px 1fr;align-items:center;width:86%;padding:14px 16px 14px 12px;background:#fff;border:1px solid var(--vang);border-radius:18px;box-shadow:0 14px 24px -18px rgba(90,10,18,.6);rotate:-1.2deg}
.sh .prog li:nth-child(2n){margin-left:auto;rotate:1.2deg;background:#FFF1E4}
.sh .prog time{font:600 21px var(--f-serif,serif);color:var(--do)}
.sh .prog i{justify-self:center;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:var(--do);border:1px solid var(--vang)}
.sh .prog b{font-weight:500;padding-left:6px;overflow-wrap:anywhere}
.sh form{display:grid;gap:10px}
.sh input,.sh textarea{width:100%;padding:12px;font:16px var(--f-sans,sans-serif),sans-serif;border:1px solid var(--vang);border-radius:4px;background:#fff;color:var(--muc)}
.sh .wishes{max-height:320px;overflow-y:auto}
.sh .wishes li{padding:12px 0;border-bottom:1px solid var(--vang);overflow-wrap:anywhere}
.sh .wishes b{display:block}
.sh .sh-envs{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:20px 0;padding:20px 0 18px}
.sh .sh-env{position:relative;width:46%;border:0;background:none;cursor:pointer;rotate:-9deg;transition:translate .35s,scale .35s}
.sh .sh-env:nth-child(2n){rotate:10deg;margin:40px 0 0 -5%}
.sh .sh-env:nth-child(2n+1){z-index:1}
.sh .one .sh-env{width:62%;rotate:-6deg}
.sh .sh-env img{width:100%;height:auto;filter:drop-shadow(0 18px 20px rgba(90,10,18,.35))}
.sh .sh-env.no-img{aspect-ratio:3/4;border-radius:10px;background:var(--do);border:2px solid var(--vang)}
.sh .sh-env.no-img img{display:none}
.sh .sh-env.no-img::before{content:"囍";font:48px serif;color:var(--vang)}
.sh .sh-env span{position:absolute;left:50%;bottom:-14px;translate:-50% 0;white-space:nowrap;padding:2px 20px 4px;border-radius:999px;background:var(--do);border:1px solid var(--vang);color:#FFF1C9;font:400 25px/1.25 var(--f-script,cursive);box-shadow:0 8px 14px -6px rgba(90,10,18,.55)}
.sh .sh-envs+p{font:500 18px var(--f-serif,serif);letter-spacing:.03em;color:var(--do)}
.sh .sh-modal{position:fixed;inset:0;z-index:55;display:flex;align-items:flex-end;justify-content:center;background:rgba(30,3,5,.7);animation:sh-fade .3s}
.sh .sh-modal>div{position:relative;width:100%;max-width:480px;max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;padding:28px 24px calc(24px + env(safe-area-inset-bottom));background:var(--giay);border-radius:22px 22px 0 0;border-top:3px solid var(--vang);text-align:center;animation:sh-up .4s cubic-bezier(.2,.7,.2,1)}
.sh .sh-modal h3{color:var(--do);padding:0 28px;font:400 34px/1.4 var(--f-script,cursive)}
.sh .sh-modal img{width:200px;height:200px;object-fit:contain;margin:16px auto;background:#fff}
.sh .sh-modal dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:14px 0 18px;text-align:left}
.sh .sh-modal dt{font:500 17px var(--f-serif,serif)}
.sh .sh-modal dd{text-align:right;font:600 19px var(--f-serif,serif);overflow-wrap:anywhere}
.sh .sh-close{position:absolute;top:8px;right:12px;border:0;background:none;font-size:30px;color:var(--do);cursor:pointer}
@keyframes sh-fade{from{opacity:0}}
@keyframes sh-up{from{translate:0 100%}}
.sh .gate{position:fixed;inset:0;z-index:50;max-width:480px;margin:0 auto;overflow:hidden}
.sh .door{position:absolute;top:0;bottom:0;width:50%;background:var(--do) url(${IMG}nen-do.webp);transition:transform 1.2s .25s cubic-bezier(.7,0,.2,1)}
.sh .door::after{content:"";position:absolute;inset:18px 10px;border:2px solid var(--vang);background:url(${IMG}long-phung.webp) center 14%/80% no-repeat}
.sh .door.l{left:0}
.sh .door.r{right:0}
.sh .go .l{transform:translateX(-101%)}
.sh .go .r{transform:translateX(101%)}
.sh .seal{position:absolute;left:50%;top:48%;translate:-50% -50%;width:128px;height:128px;border-radius:50%;border:4px double var(--do-dam);background:var(--vang);color:var(--do-dam);font:72px/1 serif;cursor:pointer;transition:opacity .4s,scale .4s}
.sh .go .seal{opacity:0;scale:1.4}
.sh .gate-text{position:absolute;left:24px;right:24px;bottom:calc(48px + env(safe-area-inset-bottom));text-align:center;color:var(--vang);font:28px var(--f-serif,serif),serif;transition:opacity .3s}
.sh .gate-text small{display:block;margin-top:8px;font:16px var(--f-sans,sans-serif),sans-serif;color:var(--giay)}
.sh .go .gate-text{opacity:0}
.sh .music{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;width:46px;height:46px;border-radius:50%;border:1px solid var(--vang);background:var(--do);color:var(--vang);font-size:22px;opacity:.65}
.sh .music.on{opacity:1}
.sh .lb{position:fixed;inset:0;z-index:60;background:rgba(30,3,5,.96);display:grid;place-items:center}
.sh .lb img{max-width:100%;max-height:86dvh}
.sh .lb button{position:absolute;border:0;background:none;color:#fff;font-size:36px;padding:12px;cursor:pointer}
.sh .lb .x{top:env(safe-area-inset-top);right:4px}
.sh .lb .prev{left:4px;bottom:16px}
.sh .lb .next{right:4px;bottom:16px}
/* nền nhiều lớp: ảnh thiếu thì vẫn còn hoa văn CSS và khung vàng */
.sh main>*{position:relative;isolation:isolate;overflow:clip}
.sh main>section:not(.red){background:url(${IMG}giay.webp),radial-gradient(rgba(184,137,58,.16) 1px,transparent 1.5px) 0 0/22px 22px}
.sh main>section:not(.red)::before,.sh main>section:not(.red)::after{content:"";position:absolute;z-index:-1;width:42%;height:360px;top:24px;left:-6%;background:url(${IMG}canh-doc.webp) center/contain no-repeat;opacity:.22;pointer-events:none;animation:sh-sway 9s ease-in-out infinite alternate}
.sh main>section:not(.red)::after{top:auto;bottom:24px;left:auto;right:-6%;scale:-1 1}
.sh main>.red:not(.sh-cover)::after,.sh main>footer::after{content:"";position:absolute;inset:12px;border:1px solid rgba(232,195,106,.55);outline:1px solid rgba(232,195,106,.25);outline-offset:4px;pointer-events:none;z-index:-1}
.sh .sh-cover{background:radial-gradient(90% 55% at 50% 32%,rgba(255,190,110,.28),transparent),url(${IMG}nen-do.webp),var(--do)}
.sh .kicker{font:600 15px var(--f-serif,serif),serif;letter-spacing:.32em;text-transform:uppercase;color:var(--vang);margin-bottom:12px}
.sh .sh-cover .big{display:inline-block;letter-spacing:.14em;border-block:1px solid var(--vang);padding:6px 18px;font-size:28px}
.sh .arch{position:relative;box-shadow:0 24px 48px -20px rgba(0,0,0,.6)}
.sh .arch:empty::after{content:"囍";position:absolute;inset:0;display:grid;place-items:center;font:80px serif;color:var(--vang)}
.sh footer{padding-block:88px}
.sh .sh-cover::before,.sh .sh-cover::after{animation:sh-sway 7s ease-in-out infinite alternate;transform-origin:top center}
.sh .hy{animation:sh-breathe 4s ease-in-out infinite}
.sh .seal::after{content:"";position:absolute;inset:-14px;border:1px solid var(--vang);border-radius:50%;animation:sh-ring 2s ease-out infinite}
.sh .petals{position:fixed;inset:0;max-width:480px;margin:0 auto;overflow:hidden;pointer-events:none;z-index:30}
.sh .petals i{position:absolute;top:-20px;left:8%;width:9px;height:13px;border-radius:100% 0 100% 0;background:var(--vang);opacity:.7;animation:sh-fall 14s linear infinite}
.sh .petals i:nth-child(2){left:24%;animation-delay:-5s;animation-duration:18s;background:#E4575C}
.sh .petals i:nth-child(3){left:41%;animation-delay:-11s}
.sh .petals i:nth-child(4){left:57%;animation-delay:-2s;animation-duration:17s;background:#E4575C}
.sh .petals i:nth-child(5){left:70%;animation-delay:-8s;animation-duration:12s}
.sh .petals i:nth-child(6){left:83%;animation-delay:-13s;animation-duration:19s;background:#E4575C}
.sh .petals i:nth-child(7){left:94%;animation-delay:-4s}
.sh .lb img{animation:sh-zoom .4s ease-out}
.sh h1 span{display:block;padding:0 8px}
.sh [data-fx=write][data-writing]{-webkit-mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr,115%) + 18%));mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr,115%) + 18%))}
.sh .album img{transition:scale .8s}
@keyframes sh-sway{from{rotate:-2.5deg}to{rotate:2.5deg}}
@keyframes sh-breathe{50%{scale:1.07;opacity:.8}}
@keyframes sh-ring{from{scale:.9;opacity:1}to{scale:1.35;opacity:0}}
@keyframes sh-fall{to{translate:60px 105vh;rotate:540deg}}
@keyframes sh-zoom{from{opacity:0;scale:.94}}
@media (hover:hover){.sh .btn:hover,.sh .sh-env:hover,.sh .music:hover{scale:1.04}.sh .album button:hover img{scale:1.07}}
@media (prefers-reduced-motion:reduce){.sh *,.sh *::before,.sh *::after{animation:none!important;transition:none!important}.sh .petals{display:none}}
`;