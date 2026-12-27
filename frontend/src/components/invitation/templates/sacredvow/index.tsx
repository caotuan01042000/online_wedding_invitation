"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Be_Vietnam_Pro, Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { Wishes } from "./Wishes";
import { toSacredVow } from "./adapter";
import { Envelope } from "./Envelope";
import { ASSET, Countdown, Cross, Modal, SafeImg } from "./parts";
import { useFx } from "./Fx";
import { Schedule } from "./Schedule";
import "./sacred.css";
import { smoothScrollTo } from "@/utils/smoothScroll";

const serif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--sv-serif" });
const script = Pinyon_Script({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--sv-script" });
const sans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["300", "400", "500"], variable: "--sv-sans" });

const TZ = "Asia/Ho_Chi_Minh";
const fmt = (iso: string | null | undefined, o: Intl.DateTimeFormatOptions) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, ...o }).format(d) : "";
};
const longDate = (iso?: string | null) => fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function SacredVowTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toSacredVow(data), [data]);
  const on = (k: string) => data.sections[k] !== false;
  const photos = data.media.photos;
  const hero = data.media.hero_url ?? data.media.cover_url ?? photos[0]?.url;
  const heroPos = photos.find((p) => p.url === hero)?.pos ?? "50% 25%";
  const music = data.media.music_url;

  const [stage, setStage] = useState<"closed" | "opening" | "leaving" | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dir, setDir] = useState("open");
  const [gift, setGift] = useState<number | null>(null);
  const [copied, setCopied] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const touchX = useRef(0);
  const scrolled = useRef(false);

  useFx(root, stage === "leaving" || stage === "open");

  useEffect(() => {
    if (stage === "open") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = prev; };
  }, [stage]);

  useEffect(() => {
    if (stage !== "open") return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    root.current?.querySelectorAll("[data-r]:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stage, photos.length]);

  const autoScroll = (e: React.MouseEvent) => {
    if (preview || stage !== "open" || scrolled.current) return;
    if ((e.target as HTMLElement).closest("a,button,input,textarea,select,summary,label,form,dialog,[role=dialog]")) return;
    scrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 45000 });
  };

  const openEnvelope = () => {
    if (music) audio.current?.play().then(() => setPlaying(true)).catch(() => {});
    // Giảm chuyển động: vào thẳng trang. Bấm liên tục chỉ tính lần đầu.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStage((s) => (s !== "closed" ? s : reduce ? "open" : "opening"));
  };
  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); } else a.play().then(() => setPlaying(true)).catch(() => {});
  };
  const step = (d: number) => {
    setDir(d > 0 ? "next" : "prev");
    setLb((i) => (i === null ? i : (i + d + photos.length) % photos.length));
  };
  const initials = [W.groom.short, W.bride.short].map((n) => n?.trim().split(/\s+/).pop()?.[0] ?? "");
  const names = <>{W.groom.short}<i>&amp;</i>{W.bride.short}</>;
  const churchMap = W.ceremony.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(W.ceremony.place)}` : "";
  const g = gift === null ? null : W.gifts[gift];

  return (
    <div ref={root} className={`sv ${serif.variable} ${script.variable} ${sans.variable}`} style={data.theme.primary ? ({ "--green": data.theme.primary } as CSSProperties) : undefined}>
      {music && <audio ref={audio} src={music} loop preload="none" />}

      {stage !== "open" && (
        <Envelope stage={stage} names={names} date={longDate(W.ceremony.at ?? W.party.at)} initials={initials.join(" ")} onOpen={openEnvelope} onRevealed={() => setStage((s) => (s === "opening" ? "leaving" : s))} onDone={() => setStage("open")} />
      )}

      <main className="sv-page" onClick={autoScroll} inert={stage !== "open" ? true : undefined}>
        <header className="sv-sec sv-hero">
          <Cross />
          <p data-fx="fade-down">Lễ Thành Hôn</p>
          <div className="sv-arch" data-fx="zoom-out" data-fx-dur="1.4">{hero && <SafeImg src={hero} alt={`${W.groom.short} và ${W.bride.short}`} style={{ objectPosition: heroPos }} />}<SafeImg className="sv-bouquet" src={`${ASSET}white-bouquet-corner.webp`} /></div>
          <h1 className={Math.max(W.groom.short.length, W.bride.short.length) > 14 ? "sv-long" : undefined} data-fx="write" data-fx-delay="0.3" data-fx-dur="1.8">{names}</h1>
          <p className="sv-date" data-fx="fade-up" data-fx-delay="0.15">{longDate(W.ceremony.at ?? W.party.at)}</p>
          <blockquote data-fx="blur">“Sự gì Thiên Chúa đã kết hợp, loài người không được phân ly.”<cite>Mt 19,6</cite></blockquote>
        </header>

        <section className="sv-sec">
          <h2 data-fx="write" data-fx-dur="1.5">Chuyện chúng mình</h2>
          <p className="sv-lead" data-fx="fade-up">Hai con đường, một lời hẹn ước. Chúng con xin được bước vào đời sống hôn nhân trong ân sủng của Chúa và lời cầu chúc của quý vị.</p>
          {photos[1] && <div data-fx="clip-left"><SafeImg className="sv-story" src={photos[1].url} loading="lazy" /></div>}
          <div className="sv-families" data-fx-stagger="fade-up">
            {[W.groom, W.bride].map((f) => (
              <div key={f.title}>
                <h3>{f.title}</h3>
                {f.parents.map((p) => <p key={p}>{p}</p>)}
                <p className="sv-small">{f.addr}</p>
                <p className="sv-script">{f.full}</p>
                <p className="sv-small">{f.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sv-sec sv-mass" data-r="glass">
          <h2 data-fx="write" data-fx-dur="1.5">Lễ thành hôn</h2>
          {W.ceremony.time && <p className="sv-time" data-fx="zoom">{W.ceremony.time}</p>}
          <p className="sv-date" data-fx="fade-up" data-fx-delay="0.15">{longDate(W.ceremony.at)}</p>
          <p className="sv-small">{W.ceremony.lunar}</p>
          <p className="sv-lead" data-fx="fade-up">{W.ceremony.place}</p>
          {on("map") && churchMap && <a className="sv-btn" href={churchMap} target="_blank" rel="noreferrer">Xem đường đến nhà thờ</a>}
          {on("countdown") && <Countdown at={W.ceremony.at ?? W.party.at} />}
        </section>

        <section className="sv-sec">
          <h2 data-fx="write" data-fx-dur="1.5">Tiệc cưới</h2>
          <p className="sv-time" data-fx="zoom">{W.party.time}</p>
          <p className="sv-date" data-fx="fade-up" data-fx-delay="0.15">{longDate(W.party.at)}</p>
          <p className="sv-lead" data-fx="fade-up">{W.party.place}</p>
          <p className="sv-small">{W.party.address}</p>
          {data.event.dress_code && <p>Trang phục: {data.event.dress_code}</p>}
          <div className="sv-dress">{data.event.dress_colors?.map((c) => <span key={c} style={{ background: c }} />)}</div>
          {on("map") && W.party.mapEmbed && <iframe className="sv-map" src={W.party.mapEmbed} title="Bản đồ tiệc cưới" loading="lazy" />}
          <div className="sv-actions">
            {on("map") && W.party.googleUrl && <a className="sv-btn" href={W.party.googleUrl} target="_blank" rel="noreferrer">Mở Google Maps</a>}
            {W.party.calendarUrl && <a className="sv-btn" href={W.party.calendarUrl} target="_blank" rel="noreferrer">Thêm vào lịch</a>}
          </div>
        </section>

        {on("schedule") && W.schedule.length > 0 && <Schedule items={W.schedule} />}

        {on("album") && photos.length > 0 && (
          <section className="sv-sec">
            <h2 data-fx="write" data-fx-dur="1.5">Khoảnh khắc</h2>
            <div className="sv-grid" data-fx-stagger="clip-left">
              {photos.map((p, i) => (
                <button type="button" key={p.id} onClick={() => { setDir("open"); setLb(i); }} aria-label={`Xem ảnh ${i + 1}`}>
                  <SafeImg src={p.url} loading="lazy" style={{ objectPosition: p.pos }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {on("guestbook") && <Wishes data={data} preview={preview} />}

        {on("gifts") && W.gifts.length > 0 && (
          <section className="sv-sec">
            <h2 data-fx="write" data-fx-dur="1.5">Hộp mừng cưới</h2>
            <p>Chạm vào phong bao để xem mã QR</p>
            <div className="sv-lixi" data-r="lixi" data-fx="zoom">
              <i className="sv-spark" aria-hidden>✦</i><i className="sv-spark" aria-hidden>✦</i>
              {W.gifts.map((x, i) => (
                <button type="button" key={i} onClick={() => { setGift(i); setCopied(""); }}>
                  <span><SafeImg src={`${ASSET}gift-envelope.webp`} loading="lazy" /></span>
                  Mừng {x.side === "groom" ? "chú rể" : "cô dâu"}
                </button>
              ))}
            </div>
          </section>
        )}

        <footer className="sv-sec sv-end">
          <Cross />
          <p className="sv-lead" data-fx="fade-up">{W.closing || "Xin cảm ơn quý vị đã hiệp ý cầu nguyện và chung vui cùng gia đình chúng con."}</p>
          <blockquote data-fx="blur">“Sự gì Thiên Chúa đã kết hợp, loài người không được phân ly.”<cite>Mt 19,6</cite></blockquote>
          <SafeImg className="sv-branch" src={`${ASSET}closing-branch.webp`} loading="lazy" />
          <p className="sv-script">{W.groom.short} &amp; {W.bride.short}</p>
        </footer>
      </main>

      {music && stage === "open" && <button type="button" className="sv-music" onClick={toggleMusic} aria-pressed={playing}><span aria-hidden>♪</span><b>{playing ? "Tắt nhạc" : "Bật nhạc"}</b></button>}

      <Modal open={lb !== null} onClose={() => setLb(null)} label="Xem ảnh">
        {lb !== null && photos[lb] && (
          <div onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          }}>
            <img key={lb} className={`sv-full sv-${dir}`} src={photos[lb].url} alt={`Ảnh ${lb + 1}`} />
            <div className="sv-actions">
              <button type="button" className="sv-btn" onClick={() => step(-1)}>Ảnh trước</button>
              <button type="button" className="sv-btn" onClick={() => step(1)}>Ảnh sau</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={g !== null} onClose={() => setGift(null)} label="Thông tin mừng cưới">
        {g && (
          <div className="sv-gift">
            {g.qr ? <img src={g.qr} alt="Mã QR ngân hàng" width={220} height={220} /> : <p>Chưa có ảnh QR</p>}
            <p>{g.bank}</p>
            <p className="sv-time">{g.no}</p>
            <p>{g.name}</p>
            <button type="button" className="sv-btn" onClick={() => navigator.clipboard?.writeText(g.no).then(() => setCopied("Đã sao chép")).catch(() => setCopied("Không sao chép được"))}>{copied || "Sao chép số tài khoản"}</button>
          </div>
        )}
      </Modal>
    </div>
  );
}