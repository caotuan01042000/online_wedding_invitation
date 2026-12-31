"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Be_Vietnam_Pro, Cormorant_Garamond, Imperial_Script } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toThuMoc } from "./adapter";
import { useWishes } from "../../shared/useWishes";

const fScript = Imperial_Script({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--tm-script" });
const fSerif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["500", "600"], variable: "--tm-serif" });
const fSans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "600"], variable: "--tm-sans" });

// Ảnh trang trí: frontend/public/thumoc/. Thiếu file thì hiện nền màu có tên file.
const art = (n: string) => `/thumoc/${n}.webp`;
const TZ = "Asia/Ho_Chi_Minh";

function Pic({ src, alt = "", ratio, className = "", pos, eager }: { src?: string | null; alt?: string; ratio: string; className?: string; pos?: string; eager?: boolean }) {
  const [bad, setBad] = useState("");
  return (
    <span className={`tm-pic ${className}`} style={{ aspectRatio: ratio }}>
      {src && bad !== src ? <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectPosition: pos }} onError={() => setBad(src)} /> : <small>{src?.split("/").pop()}</small>}
    </span>
  );
}
const Deco = ({ n, c }: { n: string; c: string }) => <img className={c} src={art(n)} alt="" aria-hidden loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />;
const Cross = () => <svg className="tm-cross" viewBox="0 0 24 36" aria-hidden><path d="M12 1v34M3 11h18" /></svg>;
// Ảnh thánh giá; thiếu file thì dùng nét vẽ SVG.
function HolyCross() {
  const [bad, setBad] = useState(false);
  return bad ? <Cross /> : <img className="tm-holy" src={art("thanh-gia")} alt="Thánh giá" onError={() => setBad(true)} />;
}

// Icon lịch trình chọn theo từ khóa trong tên mốc; không khớp thì dùng trái tim.
const ICONS: [RegExp, string][] = [
  [/lễ|nhà thờ|thánh/i, "M12 2v6M9 4h6M5 21V12l7-5 7 5v9zM10 21v-5h4v5"],
  [/tiệc|ăn|bữa/i, "M7 3v18M4 3v6h6V3M17 21V3c-3 2-3 9 0 10"],
  [/rượu|chúc|ly/i, "M5 3h6l-1 7H6zM8 10v9M5 20h6M13 3h6l-1 7h-4zM16 10v9M13 20h6"],
  [/đón|rước|xe/i, "M4 16v-5l2-5h12l2 5v5zM4 11h16M7 16v3M17 16v3"],
];
const Icon = ({ title }: { title: string }) => <svg className="tm-icon" viewBox="0 0 24 24" aria-hidden><path d={ICONS.find(([r]) => r.test(title))?.[1] ?? "M12 20C-3 10 6-1 12 7c6-8 15 3 0 13z"} /></svg>;

const Img = ({ n, c }: { n: string; c: string }) => <img className={c} src={art(n)} alt="" aria-hidden draggable={false} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />;
function Heart() {
  const [bad, setBad] = useState(false);
  return bad ? <span className="tm-heart" aria-hidden>♥</span> : <img className="tm-heart" src={art("tim")} alt="" aria-hidden onError={() => setBad(true)} />;
}

export default function ThuMocTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toThuMoc(data), [data]);
  const on = (k: string) => data.sections[k] !== false;
  const photos = data.media.photos;
  const urls = photos.map((p) => p.url);
  const pos = (u?: string | null) => photos.find((p) => p.url === u)?.pos || "50% 25%";
  const hero = data.media.hero_url ?? data.media.cover_url ?? urls[0];
  const music = data.media.music_url ?? "";
  const { wishes, send, sending, error } = useWishes(data, preview);

  const [gate, setGate] = useState<"closed" | "opening" | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [lb, setLb] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [burst, setBurst] = useState<number[]>([]);
  const [mine, setMine] = useState<{ name: string; text: string } | null>(null);
  const burstId = useRef(0);
  const giftTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [gift, setGift] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const giftDlg = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const touchX = useRef(0);

  const at = W.party.at ? new Date(W.party.at) : null;
  const date = at && !Number.isNaN(at.getTime()) ? at : null;
  const [y, m, d] = date ? new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date).split("-").map(Number) : [0, 0, 0];
  const dateText = (iso?: string | null) => {
    const x = iso ? new Date(iso) : null;
    return x && !Number.isNaN(x.getTime()) ? new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(x) : "";
  };
  const left = date && now !== null ? Math.max(0, date.getTime() - now) : null;
  const initial = (s: string) => s.trim().split(/\s+/).pop()?.charAt(0) ?? "";

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (gate !== "open" || !el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -10%" });
    el.querySelectorAll(".tm-rv").forEach((n) => io.observe(n));
    el.dataset.js = "1";
    return () => io.disconnect();
  }, [data, gate]);

  useEffect(() => {
    if (gate !== "opening") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => { setGate("open"); window.scrollTo({ top: 0, behavior: "instant" }); }, still ? 0 : 2300);
    return () => clearTimeout(id);
  }, [gate]);

  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { a.pause(); setPlaying(false); }
  };
  const open = () => {
    if (gate !== "closed") return;
    if (music && !playing) toggleMusic(); // phải gọi ngay trong lúc chạm
    setGate("opening");
  };
  // Thả tim: chỉ hiện hiệu ứng; số lượt vẫn lưu như cũ nhưng không đưa ra giao diện.
  const heart = () => {
    const first = burstId.current;
    burstId.current += 7;
    setBurst((b) => [...b, ...Array.from({ length: 7 }, (_, i) => first + i)]);
    try { localStorage.setItem("thu-moc-hearts", String((Number(localStorage.getItem("thu-moc-hearts")) || 0) + 1)); } catch {}
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim(), t = note.trim();
    if (!n) return setMsg("Vui lòng nhập họ và tên.");
    if (t.length < 3) return setMsg("Lời chúc quá ngắn.");
    setMsg("");
    if (await send(n, t)) { setMine({ name: n, text: t }); heart(); setNote(""); setMsg(`Cảm ơn ${n}, lời nhắn đã được gửi.`); }
    else setMsg("Gửi chưa được, bạn thử lại nhé.");
  };
  const step = (k: number) => setLb((i) => (i === null ? i : (i + k + urls.length) % urls.length));
  useEffect(() => {
    const el = dlg.current;
    if (!el) return;
    if (lb !== null && !el.open) el.showModal();
    if (lb === null && el.open) el.close();
  }, [lb]);

  const openGift = (i: number) => {
    if (gift !== null) return; // đang mở, bỏ qua lần chạm thứ hai
    setGift(i);
    setCopied(false);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    giftTimer.current = setTimeout(() => giftDlg.current?.showModal(), still ? 0 : 850);
  };
  useEffect(() => () => clearTimeout(giftTimer.current), []);
  const g = gift === null ? null : W.gifts[gift];

  const style = data.theme?.primary ? ({ "--accent": data.theme.primary } as CSSProperties) : undefined;
  const notes = mine && !wishes.some((w) => w.name === mine.name && w.text === mine.text) ? [mine, ...wishes] : wishes;
  const families = [W.groom, W.bride];
  const names = <><span>{W.groom.short}</span><i>&amp;</i><span>{W.bride.short}</span></>;

  return (
    <div ref={root} className={`tm ${gate} ${fScript.variable} ${fSerif.variable} ${fSans.variable}`} style={style}>
      <style>{CSS}</style>
      {music && <audio ref={audio} src={music} loop preload="none" />}

      {gate !== "open" && (
        <div className="tm-intro">
          <div className="tm-scene">
            <div className="tm-body" style={{ backgroundImage: `url(${art("envelope-body")})` }} />
            <div className="tm-lower">
              <p>Trân trọng kính mời</p>
              <h2>{W.groom.short} &amp; {W.bride.short}</h2>
              {d > 0 && <p>{d}.{m}.{y}</p>}
            </div>
            <div className="tm-flap" style={{ backgroundImage: `url(${art("envelope-flap")})` }} />
            <button type="button" className="tm-seal" onClick={open} disabled={gate !== "closed"} aria-label="Mở thiệp tại dấu sáp">
              <Img n="dau-sap" c="" />
              <span>Chạm để mở</span>
            </button>
          </div>
        </div>
      )}

      <main>
        <header className="tm-cover">
          <Deco n="hoa-goc" c="tm-fl tl" />
          <HolyCross />
          <blockquote>“Trên hết mọi đức tính, anh em hãy có lòng bác ái: đó là mối dây liên kết tuyệt hảo.”<cite>Cl 3,14</cite></blockquote>
          <div className="tm-mono">{initial(W.groom.short)}<i />{initial(W.bride.short)}</div>
          <h1>{names}</h1>
          <Pic className="tm-bleed" ratio="4/5" src={hero} pos={pos(hero)} alt={`${W.groom.short} và ${W.bride.short}`} eager />
          {date && (
            <div className="tm-date">
              <small>Tháng {m}</small>
              <span>{new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(date)}</span><b>{d}</b><span>{y}</span>
            </div>
          )}
        </header>

        <section className="tm-rv tm-invite">
          <Deco n="hoa-goc" c="tm-deco r" />
          <p>Với tình yêu của chúng con, trong hồng ân Thiên Chúa và phúc lành của cha mẹ</p>
          <div className="tm-two">
            {families.map((f) => (
              <div key={f.title}>
                <h3>{f.title}</h3>
                {f.parents.map((p) => <p key={p}>{p}</p>)}
                {f.addr && <small>{f.addr}</small>}
              </div>
            ))}
          </div>
          {families.map((f, i) => {
            const src = f.photo || urls[i];
            return (
              <div key={f.title} className="tm-person">
                <Pic ratio="3/4" src={src} pos={pos(src)} alt={f.full} />
                <div><h2>{f.full}</h2><p>{f.role}</p></div>
              </div>
            );
          })}
          <p>Trân trọng kính mời Quý khách đến chung vui cùng gia đình chúng tôi.</p>
        </section>

        {on("countdown") && left !== null && (
          <section className="tm-rv">
            <h2>Còn lại</h2>
            <div className="tm-count">
              {[["Ngày", 864e5, 1e5], ["Giờ", 36e5, 24], ["Phút", 6e4, 60], ["Giây", 1e3, 60]].map(([l, u, mod]) => (
                <div key={l}><b>{Math.floor(left / Number(u)) % Number(mod)}</b><small>{l}</small></div>
              ))}
            </div>
          </section>
        )}

        {(W.ceremony.place || W.ceremony.time) && (
          <section className="tm-rv tm-mass">
              <HolyCross />
            <h2>Thánh lễ Hôn phối</h2>
            <p className="tm-big">{W.ceremony.time}</p>
            <p>{dateText(W.ceremony.at)}</p>
            <small>{W.ceremony.lunar}</small>
            <h3>{W.ceremony.place}</h3>
            {on("map") && W.ceremony.mapEmbed && (
              <>
                <iframe title="Bản đồ nhà thờ" src={W.ceremony.mapEmbed} loading="lazy" />
                <a href={W.ceremony.mapUrl} target="_blank" rel="noreferrer">Chỉ đường đến nhà thờ</a>
              </>
            )}
          </section>
        )}

        <section className="tm-rv tm-party">
          <Deco n="hoa-goc" c="tm-deco l" />
          <h2>Tiệc cưới</h2>
          <p className="tm-big">{W.party.time}</p>
          <p>{dateText(W.party.at)}</p>
          <small>{W.party.lunar}</small>
          {date && (
            <div className="tm-cal" aria-label={`Lịch tháng ${m}/${y}`}>
              <strong>Tháng {m}, {y}</strong>
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <small key={x}>{x}</small>)}
              {Array.from({ length: (new Date(y, m - 1, 1).getDay() + 6) % 7 }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => <span key={i} className={i + 1 === d ? "on" : ""}>{i + 1}</span>)}
            </div>
          )}
          <h3>{W.party.place}</h3>
          <p>{W.party.address}</p>
          {on("map") && W.party.mapEmbed && <iframe title="Bản đồ tiệc cưới" src={W.party.mapEmbed} loading="lazy" />}
          <nav>
            {on("map") && [["Google Maps", W.party.googleUrl], ["Apple Maps", W.party.appleUrl]].map(([l, u]) => u && <a key={l} href={u} target="_blank" rel="noreferrer">{l}</a>)}
            {W.party.calendarUrl && <a href={W.party.calendarUrl} target="_blank" rel="noreferrer">Thêm vào lịch</a>}
          </nav>
        </section>

        {on("schedule") && W.schedule.length > 0 && (
          <section className="tm-rv">
            <h2>Lịch trình ngày cưới</h2>
            <ol className="tm-line">{W.schedule.map((s, i) => <li key={i}><b>{s.n}<small>{s.t}</small></b><Icon title={s.n} /><span /></li>)}</ol>
          </section>
        )}

        {urls[2] && <Pic className="tm-bleed" ratio="4/5" src={urls[2]} pos={pos(urls[2])} />}

        {on("album") && urls.length > 0 && (
          <section className="tm-album">
            <h2>Khoảnh khắc của chúng mình</h2>
            <div>
              {urls.map((u, i) => (
                <button type="button" key={u} className="tm-rv" onClick={() => setLb(i)} aria-label={`Xem ảnh ${i + 1}`}>
                  <Pic ratio={i % 3 === 0 ? "4/5" : "3/4"} src={u} pos={pos(u)} />
                </button>
              ))}
            </div>
          </section>
        )}

        {(on("rsvp") || on("guestbook") || on("wishes")) && (
          <section className="tm-rv tm-book">
            <Deco n="hoa-canh" c="tm-fl" />
            <h2>Gửi lời chúc</h2>
            <form onSubmit={submit}>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ và tên" aria-label="Họ và tên" autoComplete="name" />
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={3} placeholder="Lời chúc gửi cô dâu chú rể" aria-label="Lời chúc" />
              <button type="submit" disabled={sending}>{sending ? "Đang gửi…" : "Gửi lời chúc"}</button>
              <p role="status">{msg || error}</p>
            </form>
            <button type="button" className="tm-love" onClick={heart}><Heart /> </button>
            {(on("guestbook") || on("wishes")) && (
              <ul>{notes.map((w, i) => <li key={i}><Heart /><p>{w.text}</p><cite>{w.name}</cite></li>)}</ul>
            )}
            <div className="tm-burst" aria-hidden>
              {burst.map((id) => (
                <span key={id} style={{ left: `${12 + ((id * 37) % 76)}%`, animationDelay: `${(id % 7) * 90}ms`, scale: String(0.7 + (id % 3) * 0.25) }} onAnimationEnd={() => setBurst((b) => b.filter((x) => x !== id))}><Heart /></span>
              ))}
            </div>
          </section>
        )}

        {on("gifts") && W.gifts.length > 0 && (
          <section className="tm-rv">
            <h2>Hộp mừng cưới</h2>
            <div className="tm-gifts">
              {W.gifts.map((x, i) => (
                <button type="button" key={i} className={`tm-box ${gift === i ? "on" : ""}`} aria-haspopup="dialog" onClick={() => openGift(i)}>
                  <span><Img n="hop-than" c="tm-l" /><Img n="hop-nap" c="tm-l lid" /></span>
                  Mừng {x.side === "groom" ? "chú rể" : "cô dâu"}
                </button>
              ))}
            </div>
          </section>
        )}

        <footer className="tm-rv">
          <Pic ratio="4/5" src={urls[urls.length - 1] ?? hero} />
          <Deco n="hoa-canh" c="tm-fl" />
          <p className="tm-big">Xin cảm ơn</p>
          <p>{W.closing || "Sự hiện diện của Quý khách là niềm vinh hạnh của gia đình chúng tôi."}</p>
          <HolyCross />
        </footer>
      </main>

      {gate === "open" && (
        <div className="tm-fab">
          {music && <button type="button" onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? "Tắt nhạc nền" : "Bật nhạc nền"}>{playing ? "❚❚" : "♪"}</button>}
          <button type="button" onClick={() => window.scrollTo({ top: 0 })} aria-label="Lên đầu thiệp">↑</button>
        </div>
      )}

      <dialog ref={giftDlg} onClose={() => setGift(null)} className="tm-modal" aria-label="Mã QR mừng cưới" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {g && (
          <div>
            <h3>Mừng {g.side === "groom" ? "chú rể" : "cô dâu"}</h3>
            {g.qr ? <Pic className="tm-qr" ratio="1" src={g.qr} alt="Mã QR mừng cưới" eager /> : <p>Chưa có ảnh QR</p>}
            <p>{g.bank}<br /><b>{g.no}</b><br />{g.name}</p>
            <button type="button" onClick={() => navigator.clipboard?.writeText(g.no).then(() => setCopied(true), () => {})}>{copied ? "Đã sao chép ✓" : "Sao chép số tài khoản"}</button>
            <button type="button" onClick={() => giftDlg.current?.close()}>Đóng</button>
          </div>
        )}
      </dialog>

      <dialog ref={dlg} className="tm-lb" aria-label="Xem ảnh" onClose={() => setLb(null)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {lb !== null && <img src={urls[lb]} alt={`Ảnh ${lb + 1}`} />}
        <nav><button type="button" onClick={() => step(-1)}>Trước</button><button type="button" onClick={() => setLb(null)}>Đóng</button><button type="button" onClick={() => step(1)}>Sau</button></nav>
      </dialog>
    </div>
  );
}

const CSS = `
.tm{--accent:#B8703C;--ink:#3F342C;--gold:#C9986B;--ivory:#F5F1EA;--pale:#EDE5DA;background:#8F6B50;color:var(--ink);font:400 15px/1.7 var(--tm-sans),sans-serif;text-align:center;overflow-wrap:anywhere}
.tm *{box-sizing:border-box;margin:0;padding:0}
.tm main{max-width:480px;margin:auto;background:var(--ivory) url(${art("giay")});overflow:clip}
.tm h1,.tm h2,.tm h3,.tm .tm-big{font-family:var(--tm-serif),serif;font-weight:600;line-height:1.3;color:color-mix(in srgb,var(--accent) 80%,#000)}
.tm h1,.tm .tm-big,.tm h2{font-family:var(--tm-script),cursive;font-weight:400}
.tm h1{font-size:clamp(52px,17vw,78px);display:grid}.tm h1 i{font-size:.6em;color:var(--gold)}
.tm h2{font-size:40px}.tm h3{font-size:23px}.tm .tm-big{font-size:48px}
.tm section,.tm header,.tm footer{position:relative;padding:56px 24px;display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.tm img{max-width:100%}
.tm-pic{display:grid;place-items:center;width:100%;overflow:hidden;background:var(--pale);position:relative}
.tm-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tm-cross{width:24px;height:36px;margin:auto;stroke:var(--gold);stroke-width:1.6;fill:none}
.tm cite{display:block;font-size:13px}.tm blockquote{font:500 20px/1.5 var(--tm-serif),serif}
.tm-fl{width:60%;margin:auto;pointer-events:none}.tm-fl.tl{position:absolute;top:0;left:0;width:46%}
.tm-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tm-person{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center}.tm-person:nth-of-type(odd)>:first-child{order:1}
.tm-count{display:flex;justify-content:center;gap:22px}.tm-count b{display:block;font:600 38px var(--tm-serif),serif;font-variant-numeric:tabular-nums;color:var(--accent)}
.tm iframe{width:100%;height:220px;border:1px solid var(--gold)}
.tm nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.tm a,.tm button,.tm input,.tm textarea{font:inherit;font-size:16px;color:inherit;border:1px solid var(--gold);border-radius:4px;padding:10px 14px;background:#fff9;text-decoration:none;min-height:44px;touch-action:manipulation}
.tm button{cursor:pointer;transition:transform .12s}.tm button:active{transform:scale(.97)}
.tm button[aria-pressed=true],.tm button[type=submit]{background:var(--accent);color:#fff}
.tm-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.tm-cal strong{grid-column:1/-1}.tm-cal .on{background:var(--accent);color:#fff;border-radius:50% 50% 4px 4px}
.tm-line{list-style:none;display:grid;gap:28px}.tm-line small{display:block;font-weight:400}
.tm-line li{display:grid;grid-template-columns:1fr 40px 1fr;gap:16px;align-items:center}.tm-line b{text-align:right}.tm-line span{text-align:left}
.tm-line li:nth-child(even)>b{order:1;text-align:left}.tm-line li:nth-child(even)>span{order:-1}
.tm-album>div{display:grid;grid-template-columns:1fr 1fr;gap:18px}.tm-album button{border:0;padding:0;background:none}.tm-album button:nth-child(3n+1){grid-column:1/-1}
.tm-book form{display:grid;gap:10px}.tm .tm-qr{max-width:200px;margin:auto}.tm-qr img{object-fit:contain}
.tm-fab{position:fixed;z-index:5;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px}.tm .tm-fab button{width:44px;padding:0;background:var(--ivory)}
.tm:not(.closed) .tm-cover>*:not(.tm-fl){animation:tm-in .8s .9s cubic-bezier(.23,1,.32,1) backwards}
.tm:not(.closed) .tm-cover>:nth-child(3){animation-delay:1s}.tm:not(.closed) .tm-cover>:nth-child(4){animation-delay:1.12s}.tm:not(.closed) .tm-cover>:nth-child(5){animation-delay:1.24s}.tm:not(.closed) .tm-cover>:nth-child(6){animation-delay:1.36s}.tm:not(.closed) .tm-cover>:nth-child(n+7){animation-delay:1.48s}
.tm:not(.closed) .tm-fl.tl{animation:tm-in 1.4s .3s ease-out backwards}
.tm[data-js] .tm-rv>*,.tm[data-js] .tm-rv li{opacity:0;translate:0 28px;transition:opacity .8s ease,translate .8s cubic-bezier(.23,1,.32,1),scale .9s cubic-bezier(.23,1,.32,1)}
.tm[data-js] .tm-rv li{translate:-28px 0}.tm[data-js] .tm-rv li:nth-child(even){translate:28px 0}
.tm[data-js] .tm-rv>.tm-pic,.tm[data-js] .tm-rv>.tm-cal{scale:.92}
.tm[data-js] .tm-rv.in>*,.tm[data-js] .tm-rv.in li{opacity:1;translate:none;scale:1}
.tm-rv>:nth-child(2),.tm-rv li:nth-child(2){transition-delay:.1s!important}.tm-rv>:nth-child(3),.tm-rv li:nth-child(3){transition-delay:.2s!important}.tm-rv>:nth-child(4),.tm-rv li:nth-child(4){transition-delay:.3s!important}.tm-rv>:nth-child(n+5),.tm-rv li:nth-child(n+5){transition-delay:.4s!important}
.tm .tm-deco{position:absolute;top:0;width:38%;pointer-events:none}.tm .tm-deco.l{left:0}.tm .tm-deco.r{right:0;transform:scaleX(-1)}
.tm[data-js] .tm-rv.in>.tm-deco,.tm-deco{opacity:.55}
.tm-invite,.tm-party,.tm-mass{background:radial-gradient(90% 40% at 50% 0,#c9986b26,transparent)}
.tm .tm-holy{width:72px;height:96px;object-fit:contain;margin:auto}
.tm .tm-modal{margin:auto;width:min(90vw,340px);max-height:90dvh;border:1px solid var(--gold);border-radius:12px;background:var(--ivory);color:var(--ink);text-align:center}
.tm-modal>div{display:grid;gap:12px;padding:24px}.tm-modal::backdrop{background:#2b211bb3}
.tm-modal[open]{animation:tm-pop .4s cubic-bezier(.23,1,.32,1)}.tm-modal[open]::backdrop{animation:tm-fade .4s}
.tm-lb{margin:auto;border:0;background:#2b211b;padding:12px;max-width:min(96vw,800px)}.tm-lb::backdrop{background:#000c}.tm-lb img{display:block;max-height:75dvh;margin:0 auto 12px}.tm .tm-lb button{color:#fff;background:none}
.tm-icon{width:40px;height:40px;fill:none;stroke:var(--accent);stroke-width:1.3}
.tm .tm-bleed{position:relative;width:calc(100% + 48px);margin:0 -24px}.tm main>.tm-bleed{width:100%;margin:0}
.tm-bleed::before,.tm-bleed::after{content:"";position:absolute;z-index:1;left:0;right:0;height:18px;background:var(--ivory) url(${art("giay")});clip-path:polygon(0 0,100% 0,100% 40%,93% 75%,86% 45%,78% 90%,69% 55%,61% 80%,52% 35%,44% 70%,35% 50%,27% 95%,18% 48%,9% 72%,0 42%)}
.tm-bleed::before{top:-1px}.tm-bleed::after{bottom:-1px;transform:scaleY(-1)}
.tm-mono{display:flex;justify-content:center;align-items:center;gap:18px;font:500 46px var(--tm-serif),serif}.tm-mono i{width:1px;height:48px;background:var(--accent)}
.tm-date{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px}.tm-date small{grid-column:1/-1}.tm-date span{border-block:1px solid var(--accent)}.tm-date b{font:400 56px var(--tm-script),cursive;color:var(--accent)}
.tm-count>div+div{position:relative}.tm-count>div+div::before{content:":";position:absolute;left:-13px;font-size:30px;color:var(--accent)}
.tm a,.tm button[type=submit]{background:var(--accent);color:#fff}
@keyframes tm-pop{from{opacity:0;transform:translateY(40px) scale(.94)}}
@keyframes tm-fade{from{opacity:0}}
.tm-l{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.tm-gifts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.tm .tm-box{flex:1;max-width:190px;padding:0;border:0;background:none}.tm-box>span{display:block;position:relative;aspect-ratio:1}
.tm-box .lid{transform-origin:20% 40%;transition:transform .7s cubic-bezier(.77,0,.175,1)}.tm-box.on .lid{transform:translate(-6%,-24%) rotate(-18deg)}
.tm .tm-love{display:flex;gap:8px;align-items:center;justify-content:center;border:0;background:none;color:var(--accent)}
.tm-heart{width:22px;height:22px;object-fit:contain;color:var(--accent);font-size:20px;line-height:1}
.tm-book ul{list-style:none;display:grid;gap:18px;max-height:420px;overflow-y:auto}
.tm-book li{display:grid;justify-items:center;gap:6px;padding:20px 18px;background:#fff8;border-block:1px solid var(--gold)}
.tm-book li p{font:500 19px/1.5 var(--tm-serif),serif}.tm-book li cite{font:400 28px var(--tm-script),cursive}
.tm-burst{position:fixed;inset:0;z-index:6;pointer-events:none;overflow:hidden}
.tm-burst>span{position:absolute;bottom:18%;opacity:0;animation:tm-float 2.2s cubic-bezier(.23,1,.32,1) forwards}.tm-burst .tm-heart{width:34px;height:34px;font-size:32px}
@keyframes tm-float{15%{opacity:1}to{opacity:0;transform:translateY(-45vh) rotate(12deg)}}
.tm-intro{position:fixed;inset:0;z-index:10;background:#8F6B50;touch-action:none;transition:background-color .8s .5s}
.tm-scene{position:relative;width:min(100%,480px);height:100svh;margin:auto;overflow:hidden;perspective:1600px}
.tm-body,.tm-flap,.tm-lower{position:absolute;left:0;right:0;transition:transform 1.5s .34s cubic-bezier(.22,.61,.36,1),opacity 1.5s .34s ease}
.tm-body{top:0;bottom:0;background:#b9643c center/cover}
.tm-flap{z-index:3;top:0;height:54svh;background:center bottom/cover no-repeat;transform-origin:50% 0;filter:drop-shadow(0 6px 8px #2b110655)}
.tm-lower{z-index:2;top:66svh;color:#fff6ea;text-shadow:0 1px 6px #0006;padding:0 20px}.tm .tm-lower h2{color:#fff6ea;font-size:clamp(40px,12vw,54px)}
.tm .tm-seal{position:absolute;z-index:4;left:50%;top:50svh;width:min(27vw,120px);translate:-50% -50%;padding:0;border:0;background:none;color:#fff6ea;filter:drop-shadow(0 8px 14px #0007)}
.tm-seal img{display:block;width:100%;aspect-ratio:1;object-fit:contain;animation:tm-pulse 2.2s ease-in-out infinite}
.tm-seal span{position:absolute;top:100%;left:-20%;right:-20%;font-size:12px}
.tm.opening .tm-intro{background-color:transparent;pointer-events:none}
.opening .tm-seal{animation:tm-fly .45s cubic-bezier(.22,.61,.36,1) forwards}
.opening .tm-body{transform:translateY(100%);opacity:0}
.opening .tm-flap{transform:translateY(-104%) rotateX(9deg);opacity:0}
.opening .tm-lower{transform:translateY(60svh);opacity:0}
@keyframes tm-pulse{50%{transform:scale(1.06)}}
@keyframes tm-fly{25%{transform:scale(1.12)}50%{transform:scale(.96)}to{transform:translateY(-42px) rotate(10deg) scale(.9);opacity:0}}
@keyframes tm-in{from{opacity:0;transform:translateY(18px)}}
@media (prefers-reduced-motion:reduce){.tm *{animation:none!important;transition:none!important}.tm[data-js] .tm-rv>*,.tm[data-js] .tm-rv li{opacity:1;translate:none;scale:1}}
`;