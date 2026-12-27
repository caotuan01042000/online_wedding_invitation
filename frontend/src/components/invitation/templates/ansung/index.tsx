"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { Be_Vietnam_Pro, Great_Vibes, Lora } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { smoothScrollTo } from "@/utils/smoothScroll";
import { useWishes } from "../../shared/useWishes";
import { toAnSung } from "./adapter";

const script = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: ["400"], variable: "--script" });
const serif = Lora({ subsets: ["vietnamese", "latin"], weight: ["400", "500"], variable: "--serif" });
const sans = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500"], variable: "--sans" });
// TODO(asset): đặt ảnh vào public/ansung/. Thiếu ảnh thì hiện nền CSS thay thế.
const A = "/ansung/";

const Cross = () => (
  <svg className="cross" viewBox="0 0 24 36" aria-hidden="true"><path d="M10.5 0h3v9H24v3H13.500v24h-3V12H0V9h10.500z" fill="currentColor" /></svg>
);
// Có ảnh thì dùng ảnh, thiếu ảnh thì hiện bản vẽ dự phòng.
function Art({ name, className, children = null }: { name: string; className: string; children?: React.ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) return <>{children}</>;
  return <img className={className} src={A + name} alt="" aria-hidden="true" onError={() => setBad(true)} ref={(el) => { if (el?.complete && !el.naturalWidth) setBad(true); }} />;
}
const VERSE = "Sự gì Thiên Chúa đã kết hợp, loài người không được phân ly.";
const Sprig = () => (
  <Art name="olive-sprig.png" className="sprig">
  <svg className="sprig" viewBox="0 0 60 24" aria-hidden="true">
    <path d="M2 20Q28 20 58 4" fill="none" stroke="currentColor" />
    {[[12,19,-35],[18,22,20],[26,15,-45],[33,18,10],[41,9,-50],[47,12,0]].map(([x,y,r]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="2.4" fill="currentColor" transform={`rotate(${r} ${x} ${y})`} />)}
  </svg>
  </Art>
);
const Crest = () => <div className="crest"><Sprig /><Cross /><Sprig /></div>;
const pad = (n: number) => String(n).padStart(2, "0");
const Ext = ({ href, children }: { href: string; children: string }) =>
  href ? <a className="btn" href={href} target="_blank" rel="noreferrer">{children}</a> : null;

export default function AnSungTemplate({ data, preview }: TemplateProps) {
  const w = useMemo(() => toAnSung(data), [data]);
  const on = (k: string) => data.sections[k] !== false;
  const { wishes, send, sending, error } = useWishes(data, preview);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [photo, setPhoto] = useState(0);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sent, setSent] = useState(false);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const main = useRef<HTMLElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrolled = useRef(false);
  const names = `${w.groom.short} & ${w.bride.short}`;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase === "open") return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [phase]);
  useEffect(() => {
    if (!w.target) return;
    const target = w.target;
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [w.target]);
  useEffect(() => {
    if (phase === "closed" || !main.current) return;
    const io = new IntersectionObserver((list) => list.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    }), { threshold: 0.12 });
    main.current.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [phase, data]);

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  const open = () => {
    if (phase !== "closed") return;
    audio.current?.play().catch(() => {});
    setPhase("opening");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => setPhase("open"), reduced ? 300 : 5300);
  };
  const autoScroll = (e: React.MouseEvent) => {
    if (preview || phase !== "open" || scrolled.current || (e.target as HTMLElement).closest("a,button,input,textarea,select,summary,label,dialog")) return;
    scrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 30000 });
  };
  const copy = (text: string) =>
    navigator.clipboard?.writeText(text).then(() => setCopied(text)).catch(() => {});
  const show = (i: number) => {
    setPhoto((i + w.photos.length) % w.photos.length);
    if (!box.current?.open) box.current?.showModal();
  };
  // TODO: nối POST RSVP khi có API. Hiện chỉ soạn tin để khách tự gửi, không báo "đã gửi".
  const makeRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvp.name.trim()) return;
    setNote(`${rsvp.name.trim()} ${rsvp.attend === "yes" ? `sẽ tham dự (${rsvp.guests} người)` : "xin phép không tham dự được"} lễ cưới của ${names}.`);
  };
  const submitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSent(false);
    if (wish.name.trim() && wish.text.trim() && (await send(wish.name, wish.text))) {
      setWish({ name: "", text: "" });
      setSent(true);
    }
  };

  return (
    <div className={`as ${serif.variable} ${sans.variable} ${script.variable}`} style={data.theme.primary ? ({ "--blue": data.theme.primary } as React.CSSProperties) : undefined}>
      <style>{CSS}</style>
      {w.music && <audio ref={audio} src={w.music} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />}

      {phase !== "open" && (
        <div className={`intro ${phase}`}>
          <div className="corner" />
          <Crest />
          <p className="to">Trân trọng kính mời</p>
          <p className="script">Đến dự lễ cưới của chúng tôi<br />Hôn phối &amp; Thành hôn</p>
          <div className="env">
            <div className="back" />
            <div className="letter">
              <img src={A + "card.webp"} alt="" />
              <span style={{ fontSize: `min(6.6cqw, ${150 / names.length}cqw)` }}>{names}</span>
            </div>
            <div className="front" />
            <div className="flap"><i /><p><b>{names}</b>{w.dateShort}</p></div>
            <button className="seal" onClick={open} aria-label="Mở thiệp">
              <Art name="wax-seal.png" className="wax"><span className="wax"><Cross /></span></Art>
            </button>
          </div>
          <p>Chạm vào dấu sáp để mở thiệp</p>
          <div className="tap" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 2l18 9-8 2-3 8z" fill="currentColor" /></svg></div>
          <p className="verse">{VERSE}</p>
          <div className="bloom" />
        </div>
      )}

      <main ref={main} onClick={autoScroll} inert={phase !== "open"}>
        <header className="as-cover">
          <Crest />
          <h2>Save our date<br />Hôn phối &amp; Thành hôn</h2>
          <div className="portal">
            <div className="arch">{w.hero ? <img src={w.hero} alt={names} fetchPriority="high" /> : <div className="glass" />}</div>
            <Art name="arch-frame.png" className="portal-art" />
            <Art name="wax-seal.png" className="stamp"><div className="stamp"><Cross /></div></Art>
          </div>
          <h1><span>{w.groom.short}</span><i>&amp;</i><span>{w.bride.short}</span></h1>
          <p className="date">{w.dateShort}</p>
          <blockquote>{VERSE}<br />(Mt 19,6)</blockquote>
        </header>

        <section className="families rv">
          {[w.groom, w.bride].map((f, i) => (
            <div key={f.label}>
              <h3>{f.label}</h3>
              {f.parentNames && <p>Ông bà:<br />{f.parentNames}</p>}
              <p>{f.rank || (i ? "Cô dâu" : "Chú rể")}:<br />{f.full}</p>
              <small>{f.address}</small>
            </div>
          ))}
        </section>

        {w.ceremony.place && (
          <section className="mass rv">
            <Art name="ceremony-frame.png" className="mass-art" />
            <svg className="frame" viewBox="0 0 320 370" preserveAspectRatio="none" aria-hidden="true">
              <path className="pane" d="M10 360V180Q20 105 62 70Q42 130 42 190V360ZM310 360V180Q300 105 258 70Q278 130 278 190V360Z" />
              <path pathLength="1" d="M4 366V175Q18 60 160 4Q302 60 316 175V366ZM12 358V178Q26 70 160 14Q294 70 308 178V358Z" />
              <path d="M12 230Q42 200 42 170M12 180Q34 160 36 120M308 230Q278 200 278 170M308 180Q286 160 284 120" />
            </svg>
            <Art name="church-lineart.png" className="church">
            <svg className="church" viewBox="0 0 100 110" aria-hidden="true">
              <path d="M50 2v14M45 7h10M22 106V48L50 16l28 32v58M28 48L50 24l22 24M10 106V50l6-16 6 16M78 50l6-16 6 16v56M4 106h92M41 106V88q9-18 18 0v18M28 102V74q4-9 8 0v28M64 102V74q4-9 8 0v28" />
              <circle cx="50" cy="56" r="11" /><path d="M50 45v22M39 56h22M42 48l16 16M58 48L42 64" />
            </svg>
            </Art>
            <h2>Thánh lễ Hôn phối</h2>
            <p className="big">{w.ceremony.time}</p>
            <p>{w.ceremony.date}<br /><small>{w.lunar}</small></p>
            <p>Tại {w.ceremony.place}</p>
            <p><em>Sự hiện diện của Quý khách<br />là niềm vinh hạnh của gia đình chúng tôi</em></p>
            <div className="pair"><Sprig /><Sprig /></div>
          </section>
        )}

        <section className="party framed rv">
          <h2>Tiệc cưới</h2>
          <p>{w.party.date}</p>
          {w.party.guestTime && <p>Đón khách {w.party.guestTime}</p>}
          <p className="big">{w.party.time}</p>
          <p>{w.party.place}</p>
          <p>{w.party.address}</p>
          {w.dressCode && <p>Trang phục: {w.dressCode}</p>}
          <div className="dots">{w.dressColors.map((c) => <i key={c} style={{ background: c }} />)}</div>
          {on("map") && <div className="maps">
            {w.ceremony.place && <Ext href={w.ceremony.mapUrl}>Bản đồ Nhà thờ</Ext>}
            <Ext href={w.party.mapUrl}>Bản đồ Tiệc cưới</Ext>
          </div>}
          {w.party.calendarUrl && <a className="link" href={w.party.calendarUrl} target="_blank" rel="noreferrer">Thêm vào lịch</a>}
        </section>

        {on("countdown") && !!left && (
          <section className="count framed rv" aria-label="Đếm ngược">
            {([[Math.floor(left / 86400), "Ngày"], [Math.floor(left / 3600) % 24, "Giờ"], [Math.floor(left / 60) % 60, "Phút"], [left % 60, "Giây"]] as const).map(([n, unit]) => (
              <p key={unit}><b>{pad(n)}</b>{unit}</p>
            ))}
          </section>
        )}

        {on("schedule") && w.schedule.length > 0 && (
          <section className="rv">
            <h2>Chương trình lễ cưới</h2>
            <ol>{w.schedule.map((x, i) => <li key={i}><b>{x.time}</b> - {x.title}</li>)}</ol>
          </section>
        )}

        {on("album") && w.photos.length > 0 && (
          <section className="rv">
            <h2>Khoảnh khắc yêu thương</h2>
            <div className="grid">
              {w.photos.map((x, i) => (
                <button key={x.id} onClick={() => show(i)} aria-label={`Xem ảnh ${i + 1}`}>
                  <img src={x.url} alt="" loading="lazy" decoding="async" style={{ objectPosition: x.pos }} />
                </button>
              ))}
            </div>
            <dialog ref={box} aria-label="Xem ảnh">
              {w.photos[photo] && <img src={w.photos[photo].url} alt={`Ảnh cưới ${photo + 1}`} />}
              <button className="btn" onClick={() => show(photo - 1)}>Trước</button>
              <button className="btn" onClick={() => box.current?.close()}>Đóng</button>
              <button className="btn" onClick={() => show(photo + 1)}>Sau</button>
            </dialog>
          </section>
        )}

        {/* {on("rsvp") && (
          <section className="card framed rv">
            <h2>Xác nhận tham dự</h2>
            <form onSubmit={makeRsvp} onChange={() => setNote("")}>
              <input aria-label="Tên của bạn" placeholder="Tên của bạn..." required maxLength={150} value={rsvp.name} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} />
              {rsvp.attend === "yes" && (
                <label className="row">Số người tham dự
                  <select value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>
                    {["1", "2", "3", "4", "5"].map((n) => <option key={n} value={n}>{n} người</option>)}
                  </select>
                </label>
              )}
              <fieldset>
                <legend>Bạn sẽ tham dự chứ?</legend>
                {[["yes", "Tham dự"], ["no", "Không thể tham dự"]].map(([v, t]) => (
                  <label key={v} className="chip"><input type="radio" name="attend" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{t}</label>
                ))}
              </fieldset>
              <button className="gold">Soạn xác nhận</button>
            </form>
            {note && (
              <div role="status">
                <p>{note}</p>
                <p><small>Chưa gửi tự động. Bạn hãy sao chép và nhắn cho gia đình.</small></p>
                <button className="btn" onClick={() => copy(note)}>{copied === note ? "Đã sao chép" : "Sao chép"}</button>
              </div>
            )}
          </section>
        )} */}

        {on("guestbook") && (
          <section className="card framed rv">
            <h2>Gửi lời chúc đến cặp đôi</h2>
            <form onSubmit={submitWish}>
              <input aria-label="Tên của bạn" placeholder="Tên của bạn..." required maxLength={150} value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
              <textarea aria-label="Lời chúc" placeholder="Lời chúc..." required rows={3} maxLength={1000} value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
              <button className="gold" disabled={sending}>{sending ? "Đang gửi…" : "Gửi lời chúc"}</button>
              <button type="button" className="link" onClick={() => setWish({ ...wish, text: "Xin Chúa chúc lành cho hai bạn, trăm năm hạnh phúc." })}>Gợi ý lời chúc</button>
              <p role="status">{error || (sent ? "Lời chúc đã được gửi. Cảm ơn bạn!" : "")}</p>
            </form>
            {wishes.length > 0 && <ul>{wishes.map((x, i) => <li key={`${x.at}-${i}`}><b>{x.name}</b><br />{x.text}</li>)}</ul>}
          </section>
        )}

        {on("gifts") && w.gifts.length > 0 && (
          <section className="rv">
            <h2>Mừng cưới / Quà tặng</h2>
            <Crest />
            <div className="gifts">
              {w.gifts.map((g, i) => (
                <details key={i}>
                  <summary>
                    <span className="box" aria-hidden="true">
                      <Art name="gift-base.png" className="base"><i className="base" /></Art>
                      <Art name="gift-lid.png" className="lid"><i className="lid" /></Art>
                      {[0, 1, 2, 3, 4, 5].map((n) => <em key={n} style={{ "--a": `${n * 36 - 90}deg` } as React.CSSProperties} />)}
                    </span>
                    {g.side === "groom" ? "Nhà trai" : "Nhà gái"}<small>Chạm để mở hoặc đóng quà</small>
                  </summary>
                  {g.qr_url && <img className="qr" src={g.qr_url} alt={`Mã QR ${g.bank}`} loading="lazy" />}
                  <p>{g.bank}<br />{g.account_name}<br />{g.account_no}</p>
                  <button className="btn" onClick={() => copy(g.account_no)}>{copied === g.account_no ? "Đã chép" : "Sao chép"}</button>
                </details>
              ))}
            </div>
          </section>
        )}

        <footer className="rv">
          <Cross />
          <h2>Thank you</h2>
          <p>{w.closing || "Trân trọng cảm ơn Quý khách"}</p>
          <h3>{names}</h3>
          <div className="pair"><Sprig /><Sprig /></div>
          <div className="flowers" />
        </footer>
      </main>
      {w.music && phase === "open" && (
        <button className="btn music" onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>♪</button>
      )}
    </div>
  );
}

const CSS = `
.as{--blue:#557A91;--navy:#213d59;--gold:#C5A66A;--pale:#e6edf1;--ivory:#FBF8F0;--ink:#2f343a;background:var(--pale);color:var(--ink);font:400 13.5px/1.65 var(--sans),sans-serif;overflow-wrap:anywhere}
.as *{box-sizing:border-box;margin:0;padding:0}
.as main{max-width:430px;margin:auto;overflow:hidden;overflow:clip;text-align:center;background:var(--ivory) url(${A}paper.webp)}
.as h1,.as h2,.as h3,.as .big,.as .date,.as .letter,.as .count b{font-family:var(--serif),serif;font-weight:500;line-height:1.35;color:var(--navy)}
.as h2{font-size:clamp(17px,5vw,20px);text-transform:uppercase;margin-bottom:12px;text-wrap:balance}.as h3{font-size:16px;margin-bottom:4px}.as .big{font-size:26px}
.as section,.as header,.as footer{position:relative;margin:0 26px 32px}
.as .cross{display:block;width:18px;height:27px;margin:auto;color:var(--gold)}
.as .crest{display:flex;justify-content:center;align-items:center;gap:4px;margin-bottom:10px}
.as .sprig{width:54px;height:22px;color:#9aab8c}.as .crest .sprig:first-child,.as .pair .sprig:first-child{transform:scaleX(-1)}
.as .crest .cross{margin:0}
.as .pair{display:flex;justify-content:space-between}
.as header{padding-top:calc(24px + env(safe-area-inset-top))}
.as .portal{position:relative;width:74%;max-width:290px;margin:4px auto 46px;padding:10px 14px 14px;background:linear-gradient(90deg,#eadfc4,#fbf6e8 8%,#eadfc4 14%,transparent 14% 86%,#eadfc4 86%,#fbf6e8 92%,#eadfc4);border-bottom:6px double var(--gold)}
.as .portal:before{content:"";position:absolute;z-index:0;inset:0;background:#eadfc4;clip-path:polygon(0 100%,0 34%,4% 24%,13% 14%,28% 5%,50% 0,72% 5%,87% 14%,96% 24%,100% 34%,100% 100%)}
.as .arch,.as .glass{clip-path:polygon(0 100%,0 34%,4% 24%,13% 14%,28% 5%,50% 0,72% 5%,87% 14%,96% 24%,100% 34%,100% 100%)}
.as .arch{position:relative;aspect-ratio:7/10;padding:3px;background:var(--gold)}
.as .arch img,.as .glass{width:100%;height:100%;object-fit:cover;clip-path:inherit}
.as .glass{background:url(${A}stained-glass.webp) center/cover,linear-gradient(var(--pale),#eadfc4)}
.as .stamp{position:absolute;left:50%;bottom:-32px;width:64px;height:64px;margin-left:-32px;display:grid;place-items:center;border-radius:50%;background:url(${A}wax-seal.png) center/cover,radial-gradient(circle at 35% 30%,#ead9ae,#b99a5c);box-shadow:0 3px 8px #0003,inset 0 0 0 6px #c5a66a88}
.as .stamp .cross{color:#fff6dc}
.as h1{font-size:clamp(27px,8vw,33px);text-transform:uppercase}.as h1 span{display:block}
.as h1 i{display:flex;align-items:center;justify-content:center;gap:12px;font-style:normal;font-size:22px;color:var(--gold)}
.as h1 i:before,.as h1 i:after{content:"";width:48px;border-top:1px solid var(--gold)}
.as .date{font-size:17px;margin:4px 0 12px}.as .date:before,.as .date:after{content:"~❧";color:var(--gold);margin:0 10px}.as .date:after{content:"❧~"}
.as blockquote{font:italic 12px/1.6 var(--sans),sans-serif}
.as .families{display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:12.5px}.as .families h3{text-transform:uppercase;font-size:14px}
.as .mass{padding:28px 44px 8px}
.as .frame{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--gold);pointer-events:none}.as .frame .pane{fill:#dceaf3aa;stroke:none}
.as .frame path[pathLength]{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 2s}.as .in .frame path{stroke-dashoffset:0}
.as .church{width:100px;height:110px;margin:0 auto 14px;display:block;fill:none;stroke:var(--blue);stroke-width:1}
.as .mass p,.as .party p{position:relative;margin-bottom:4px}
.as .framed{border:1px solid #c5a66a99;padding:22px 16px;outline:1px solid #c5a66a55;outline-offset:-6px;border-radius:3px}
.as .framed:before,.as .framed:after{content:"";position:absolute;width:14px;height:14px;border:1px solid var(--gold);background:var(--ivory);border-radius:50%;top:-7px;left:-7px;box-shadow:0 0 0 2px var(--ivory)}
.as .framed:after{left:auto;right:-7px}
.as .party{background:var(--pale)}
.as .dots{display:flex;gap:6px;justify-content:center}.as .dots i{width:16px;height:16px;border-radius:50%;border:1px solid var(--gold)}
.as .maps{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}
.as .btn,.as .gold{display:inline-block;min-height:44px;padding:8px 14px;border:1px solid var(--gold);border-radius:999px;background:var(--ivory);color:var(--ink);font:500 12.5px/26px var(--sans),sans-serif;text-decoration:none;cursor:pointer;touch-action:manipulation}
.as .gold{justify-self:center;padding-inline:26px;background:#cfaa4f;color:#2b2410;text-transform:uppercase}
.as .link{display:inline-block;min-height:44px;padding-top:12px;border:0;background:none;color:var(--navy);font:inherit;text-decoration:underline;cursor:pointer}
.as .count{display:grid;grid-template-columns:repeat(4,1fr);padding:14px 10px}.as .count p+p{border-left:1px solid #c5a66a66}.as .count b{display:block;font-size:22px;font-variant-numeric:tabular-nums}
.as ol,.as ul{list-style:none;text-align:left}.as ol{width:max-content;max-width:100%;margin:auto}
.as ol li{position:relative;padding:0 0 14px 22px}.as ol li:before{content:"";position:absolute;left:0;top:6px;width:9px;height:9px;border-radius:50%;background:var(--blue)}
.as ol li:first-child:before,.as ol li:last-child:before{background:var(--gold)}.as ol li:not(:last-child):after{content:"";position:absolute;left:4px;top:18px;bottom:0;border-left:2px dotted var(--gold)}
.as .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.as .grid button{border:0;background:var(--pale);aspect-ratio:1;cursor:pointer;min-width:0}
.as .grid button:nth-child(4n+1),.as .grid button:nth-child(4n),.as .grid button:nth-child(4n+2):last-child{grid-column:1/-1;aspect-ratio:16/10}
.as .grid img{width:100%;height:100%;object-fit:cover;display:block}
.as dialog{margin:auto;max-width:94vw;border:0;padding:8px;background:var(--ivory);text-align:center}.as dialog::backdrop{background:#202a30e6}.as dialog img{display:block;max-width:100%;max-height:75svh;margin:auto}
.as form{display:grid;gap:10px;text-align:left}.as input:not([type=radio]),.as select,.as textarea{width:100%;font:400 16px var(--sans),sans-serif;color:var(--ink);background:#fff;border:1px solid #c5a66a88;border-radius:6px;padding:9px 10px}
.as .row{display:flex;align-items:center;justify-content:space-between;gap:10px}.as .row select{width:auto}
.as fieldset{border:0}.as legend{margin-bottom:6px}.as .chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-right:6px;padding:0 12px;border:1px solid #c5a66a88;border-radius:999px;background:#fff}
.as ul{max-height:260px;overflow:auto}.as ul li{padding:8px 0;border-bottom:1px solid #c5a66a44}
.as .gifts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}.as details{border:1px solid #c5a66a88;border-radius:6px;padding:8px}
.as summary{list-style:none;cursor:pointer;min-height:44px;font-weight:500}.as summary::-webkit-details-marker{display:none}.as summary span{display:block;font-weight:400;font-size:11px;color:var(--blue)}
.as .qr{width:100%;aspect-ratio:1;object-fit:contain}
.as footer{margin-bottom:0;padding-bottom:calc(12px + env(safe-area-inset-bottom))}
.as .flowers{aspect-ratio:16/7;margin-top:-14px;background:url(${A}floral-footer.png) bottom/contain no-repeat}
.as .music{position:fixed;z-index:20;width:44px;padding:8px 0;right:8px;bottom:calc(8px + env(safe-area-inset-bottom))}
.as .music[aria-pressed=true]{background:var(--gold)}
.as :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.as .rv{opacity:0;transform:translateY(16px);transition:opacity .8s ease,transform .8s ease}.as .rv.in{opacity:1;transform:none}
.as .intro{position:fixed;z-index:30;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:min(16px,2svh);padding:max(20px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));text-align:center;background:linear-gradient(#e3ebf0,#dde7ee);color:var(--navy);transition:opacity .6s 4.6s}
.as .intro>*{flex:none}.as .intro>.bloom{position:absolute}
.as .corner{position:absolute;top:0;left:0;width:min(78vw,44svh,520px);aspect-ratio:15/16;background:url(${A}floral-corner.png) top left/contain no-repeat;pointer-events:none}
.as .intro>.crest{margin:min(9svh,70px) 0 0;position:relative}.as .intro .crest .cross{width:26px;height:40px}
.as .to{position:relative;font:400 clamp(15px,4.6vw,19px) var(--serif),serif;text-transform:uppercase}
.as .script{position:relative;font:400 clamp(21px,min(6.8vw,3.9svh),34px)/1.45 var(--script),cursive}
.as .env{position:relative;z-index:2;width:min(80vw,46svh,460px);aspect-ratio:4/3;perspective:1000px;container-type:inline-size;}
.as .back,.as .front,.as .letter{position:absolute;inset:0}
.as .back{background:#e9dfc6}
.as .back{box-shadow:0 10px 14px #33465a2e}
.as .letter{box-shadow:0 4px 12px #33465a26;will-change:transform}
.as .flap{will-change:transform}
.as .seal{-webkit-tap-highlight-color:transparent}
.as .letter{inset:8% 6%;z-index:1;background:var(--ivory);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;font-size:6cqw;border:1px solid var(--gold);outline:1px solid #c5a66a66;outline-offset:-7px}
.as .front{z-index:2;background:linear-gradient(32deg,transparent 49.6%,#c5a66a40 50%,transparent 51%) left/50% 100% no-repeat,linear-gradient(-32deg,transparent 49.6%,#c5a66a40 50%,transparent 51%) right/50% 100% no-repeat,#f8f1e0;clip-path:polygon(0 0,50% 55%,100% 0,100% 100%,0 100%)}
.as .flap{position:absolute;z-index:3;top:0;left:0;width:100%;height:62%;transform-origin:top;transition:transform .9s .35s cubic-bezier(.65,0,.35,1),z-index 0s .8s}
.as .flap i{position:absolute;inset:0;background:linear-gradient(#fbf6e9,#f4ead3);clip-path:polygon(0 0,100% 0,55% 95%,52% 99%,50% 100%,48% 99%,45% 95%)}
.as .flap p{position:relative;padding-top:11%;font:400 4.8cqw/1.7 var(--serif),serif;color:#a98a48;transition:opacity .3s .5s}
.as .flap b{display:block;text-transform:uppercase;font-weight:500;padding:0 10%;line-height:1.4}
.as .seal{position:absolute;z-index:4;width:22cqw;height:22cqw;left:39cqw;top:calc(46.5cqw - 11cqw);border:0;background:none;cursor:pointer;transition:transform .5s,opacity .5s}
.as .wax{display:grid;place-items:center;width:100%;height:100%;object-fit:contain}
.as span.wax{border-radius:47% 53% 50% 50%;background:radial-gradient(circle at 35% 30%,#e8d199,#b28f48);box-shadow:inset 0 0 0 1.6cqw #d9bd7c,0 3px 8px #0004}
.as .seal .cross{color:#fff3d2;width:6cqw;height:9cqw}
.as .tap{position:relative;width:34px;height:34px;border-radius:50%;background:#c5a66a55;color:var(--gold);animation:as-tap 1.8s ease-in-out infinite}
.as .tap svg{position:absolute;width:30px;height:30px;left:13px;top:13px}
@keyframes as-tap{50%{transform:scale(.85)}}
.as .verse{font:italic 400 clamp(12px,3.6vw,15px) var(--serif),serif;color:#8a6f35}
.as .bloom{position:absolute;z-index:5;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle,#fff 10%,#f8f7f2cc 40%,transparent 75%);transition:opacity .7s 4.3s}
.as .opening{opacity:0}.as .opening .seal{transform:scale(1.35) rotate(12deg);opacity:0;pointer-events:none}.as .opening .flap{transform:rotateX(180deg);z-index:0}.as .opening .flap p{opacity:0}.as .opening .bloom{opacity:1}
.as .opening .letter{animation:as-letter 2.2s 1.1s cubic-bezier(.45,0,.25,1) both}
@keyframes as-letter{
  0%{transform:none;z-index:1}
  48%{transform:translateY(-105%);z-index:1}
  48.1%{transform:translateY(-105%);z-index:5}
  100%{transform:translateY(0) scale(1.1);z-index:5}
}
@media(max-height:600px){.as .verse,.as .tap{display:none}}
.as img.sprig{object-fit:contain}
.as img.stamp{background:none;box-shadow:none;object-fit:contain}
.as .portal-art,.as .mass-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.as .portal:has(>.portal-art){padding:0;aspect-ratio:3/4;background:none;border:0}.as .portal:has(>.portal-art):before{display:none}
.as .portal:has(>.portal-art) .arch{position:absolute;inset:8% 10% 5%;aspect-ratio:auto}
.as .mass:has(>.mass-art) .frame{display:none}
.as img.church{object-fit:contain}
.as summary{text-align:center}.as summary small{display:block;font-weight:400;color:var(--blue)}
.as .box{display:block;position:relative;width:min(92%,150px);aspect-ratio:100/69;margin:48px auto 10px;filter:drop-shadow(0 8px 8px #5a46202e)}
.as .box .base{position:absolute;left:2.5%;bottom:0;width:95%;height:auto}
.as .box .lid{position:absolute;z-index:1;left:0;top:0;width:100%;height:auto;transform-origin:20% 40%;transition:transform .7s cubic-bezier(.34,1.45,.64,1)}
.as .box i.base,.as .box i.lid{border-radius:4px;background:linear-gradient(90deg,transparent 42%,#c5a66a 42% 58%,transparent 58%),#f1e6cc;border:1px solid var(--gold)}
.as .box i.base{height:75%}.as .box i.lid{height:32%}
.as .box em{position:absolute;left:50%;top:15%;width:7px;height:7px;border-radius:50%;background:var(--gold);opacity:0}
.as details{transition:background-color .4s}.as details[open]{background:#fffdf7}.as .gifts details:only-child{grid-column:1/-1}
.as details:not([open]) summary:hover .lid,.as details:not([open]) summary:active .lid{transform:translateY(-6px) rotate(-2deg)}
.as details[open] .lid{transform:translate(-4%,-40%) rotate(-12deg)}
.as details[open] em{animation:as-pop .9s .2s ease-out}
.as details[open]>:not(summary){animation:as-in .5s .55s both}
@keyframes as-pop{from{opacity:1;transform:rotate(var(--a))}to{opacity:0;transform:rotate(var(--a)) translateY(-52px)}}
@keyframes as-in{from{opacity:0;transform:translateY(-12px) scale(.94)}}
@media(min-width:900px){.as main{max-width:500px;font-size:15px;box-shadow:0 0 40px #33465a26}}
@media(prefers-reduced-motion:reduce){.as *{animation:none!important;transition:none!important}.as .rv{opacity:1;transform:none}.as .frame path{stroke-dashoffset:0}.as .intro{transition:opacity .3s!important}}
.as .letter{padding:0;border:0;outline:0;font-size:inherit}
.as .letter img{width:100%;height:100%;object-fit:cover;display:block}
.as .letter span{position:absolute;left:8%;right:8%;bottom:7%;text-align:center;white-space:nowrap;line-height:1.5;font-family:var(--script),cursive;font-weight:400;color:var(--navy)}
`;