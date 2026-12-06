"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Noto_Serif, Great_Vibes } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toCrimsonW } from "./adapter";

const serif = Noto_Serif({ subsets: ["vietnamese", "latin"], weight: ["400", "600"], variable: "--f-serif" });
const script = Great_Vibes({ subsets: ["vietnamese", "latin", "latin-ext"], weight: "400", variable: "--f-script" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH CẦN BỔ SUNG (đặt trong frontend/public/crimson/) ============
   rong.webp   : rồng vàng (line art, nền trong suốt), nhìn sang phải
   phuong.webp : phượng vàng (line art, nền trong suốt), nhìn sang trái
   Thiếu file thì tự ẩn ảnh, chỉ còn chữ 龍 / 鳳 mờ làm nền.
   Ảnh nền hoa văn: dùng kind "background" trong trang admin (tuỳ chọn).
   Ảnh bìa: kind "cover" (tuỳ chọn). Ảnh cô dâu chú rể: kind "groom" / "bride".
================================================================================ */
const IMG = { dragon: "/crimson/rong.webp", phoenix: "/crimson/phuong.webp" };
const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display = "none"; };

// Mặc định theo tông của mẫu tham khảo. Ghi đè bằng tbl_templates.config.theme hoặc settings từng thiệp.
const DEFAULTS = { page: "#2A0408", bg: "#8C121E", card: "#A31C2B", txt: "#F6E2B3", acc: "#E8C26A", dim: "#E0A98F", cover: "#2A0408" };

// Chữ 囍 trôi nhẹ ở bìa: vị trí cố định (không random) để tránh lệch SSR
const SHI = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 41 + 9) % 92,
  top: (i * 47 + 5) % 88,
  size: 16 + ((i * 9) % 26),
  delay: -((i % 6) * 1.4),
  dur: 8 + (i % 5) * 2,
  op: 0.18 + ((i * 11) % 5) * 0.1,
}));

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];

const CJK = `"Noto Serif TC","Songti TC","SimSun","MS Mincho",serif`;

const CSS = `
.cr{min-height:100vh;background:var(--page);font-family:var(--f-serif),Georgia,serif;color:var(--txt)}
.cr *{box-sizing:border-box}
.cr h1,.cr h2,.cr h3,.cr p{margin:0;font-weight:400}
.script{font-family:var(--f-script),cursive;line-height:1.15}
.zh{font-family:${CJK};letter-spacing:.14em}
.dim{color:var(--dim)}
.col{width:100%;max-width:var(--col-w,880px);container-type:inline-size;margin:0 auto;background-color:var(--bg);position:relative;overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.4)}
.sec{padding:80px 26px;text-align:center;position:relative}
.sec:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 10% 15%,color-mix(in srgb,var(--acc) 9%,transparent) 0 70px,transparent 72px),radial-gradient(circle at 92% 75%,color-mix(in srgb,var(--acc) 7%,transparent) 0 90px,transparent 92px)}
.sec>*{position:relative}
.h{font-size:22px;letter-spacing:.06em;text-transform:uppercase}
.hz{font-size:14px;color:var(--dim);margin:6px 0 40px}
.btn{display:inline-block;background:none;border:1px solid var(--acc);color:var(--acc);padding:11px 30px;font:inherit;font-size:14px;letter-spacing:.08em;cursor:pointer;text-decoration:none;border-radius:2px;transition:background .2s,color .2s}
.btn:hover{background:var(--acc);color:var(--bg)}
.btn.solid{background:var(--acc);color:var(--page);font-weight:600}
.lnk{color:var(--txt);text-decoration:underline;text-underline-offset:6px;font-size:17px}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px}

/* BÌA */
.cover{position:fixed;inset:0;z-index:50;background:var(--cover);display:flex;align-items:center;justify-content:center;padding:20px;transition:opacity .9s,visibility .9s;overflow:hidden}
.cover.off{opacity:0;visibility:hidden}
.shi{position:absolute;color:var(--acc);font-family:${CJK};animation:fl var(--d) ease-in-out var(--dl) infinite alternate;pointer-events:none}
@keyframes fl{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-24px) rotate(6deg)}}
.cd0{position:relative;z-index:1;width:100%;max-width:640px;min-height:560px;background:var(--bg);border:1px solid color-mix(in srgb,var(--acc) 35%,transparent);border-radius:6px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 24px;box-shadow:0 0 90px -10px color-mix(in srgb,var(--acc) 25%,transparent)}
.cd0:before{content:"";position:absolute;inset:10px;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);pointer-events:none}
.cd0>*{position:relative}
.cd0 h1{font-size:clamp(44px,11vw,62px)}
.cd0 .amp{font-size:28px;margin:4px 0}
.orn{display:flex;align-items:center;justify-content:center;gap:14px;margin:18px 0;color:var(--acc)}
.orn i{width:56px;height:1px;background:var(--acc);opacity:.7}
.art{position:absolute!important;top:50%;transform:translateY(-50%);width:44%;max-width:230px;opacity:.9;pointer-events:none}
.art.l{left:-6%}.art.r{right:-6%}
.glyph{position:absolute!important;font-size:260px;line-height:1;opacity:.08;color:var(--acc);pointer-events:none;font-family:${CJK}}

/* HERO */
.hero{min-height:760px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 20px 40px;position:relative}
.hero h1{font-size:clamp(56px,17vw,88px);position:relative;z-index:1}
.hero .amp{font-size:clamp(40px,11vw,60px);margin:18px 0;position:relative;z-index:1}
.hero img{position:absolute;width:46%;max-width:240px;opacity:.55;pointer-events:none}
.hero img.l{left:-4%;top:6%}.hero img.r{right:-4%;bottom:6%}

/* ALBUM */
.cf{position:relative;height:430px;perspective:1100px;margin:0 auto}
.cf .s{position:absolute;left:50%;top:10px;width:230px;height:380px;margin-left:-115px;border-radius:4px;border:2px solid color-mix(in srgb,var(--acc) 55%,transparent);background-size:cover;background-position:center;transition:transform .6s,opacity .6s;cursor:pointer;box-shadow:0 20px 40px -20px rgba(0,0,0,.8)}
.cf .nv{position:absolute;top:50%;z-index:20;width:42px;height:42px;margin-top:-21px;border-radius:50%;border:0;background:rgba(0,0,0,.5);color:var(--txt);font-size:22px;cursor:pointer}
.dots{display:flex;gap:10px;justify-content:center;margin-top:10px}
.dots button{width:10px;height:10px;border-radius:99px;border:0;padding:0;background:color-mix(in srgb,var(--acc) 40%,transparent);cursor:pointer;transition:width .3s}
.dots button.on{width:32px;background:var(--acc)}

/* THÔNG TIN */
.pr{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:60px}
.pr .m{font-size:17px;margin-bottom:12px}
.pr .n{font-size:20px;line-height:1.9}
.pr small{display:block;font-size:15px;line-height:1.7;margin-top:10px}
.ann{font-size:20px;line-height:1.9;font-weight:600}
.pt{width:170px;height:170px;border-radius:50%;object-fit:cover;border:2px solid var(--acc);margin:44px auto 0;display:block}
.nm{font-size:clamp(46px,13vw,66px);margin-top:48px}
.tag{font-size:13px;letter-spacing:.38em;margin-top:14px}
.tm{font-size:44px;line-height:1.2;margin:22px 0}
.dr{display:flex;align-items:center;justify-content:center;gap:22px;margin:30px 0 20px}
.dr b{font-size:56px;font-weight:400;line-height:1}
.dr span{font-size:18px;letter-spacing:.04em}
.dr i{width:2px;height:50px;background:var(--acc)}
.two{display:flex;gap:46px;justify-content:center;margin:38px 0}
.two small{display:block;font-size:14px;margin-bottom:6px}
.two b{font-size:30px;font-weight:400}
.cdn{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 0 44px}
.cdn div{border:1px solid color-mix(in srgb,var(--acc) 40%,transparent);border-radius:4px;padding:14px 0}
.cdn b{display:block;font-size:28px;font-weight:400}
.cdn span{font-size:12px;letter-spacing:.06em}

/* LỊCH */
.cal{border:1px solid color-mix(in srgb,var(--acc) 60%,transparent);border-radius:6px;margin:0 auto 30px;max-width:340px;overflow:hidden}
.cal h3{padding:14px;font-size:17px;font-weight:600;border-bottom:1px solid color-mix(in srgb,var(--acc) 40%,transparent)}
.cal .g{display:grid;grid-template-columns:repeat(7,1fr);padding:0 8px 14px}
.cal .w{padding:10px 0;color:var(--dim);font-size:14px;border-bottom:3px solid var(--acc);margin-bottom:10px}
.cal i{font-style:normal;padding:11px 0;position:relative;font-size:16px}
.cal .on:before{content:"♥";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:42px;color:var(--acc)}
.cal u{position:relative;text-decoration:none}
.cal .on u{color:var(--page);font-weight:600;font-size:14px}

/* LỊCH TRÌNH, DRESS, LƯU BÚT, QUÀ */
.tl{max-width:340px;margin:0 auto;position:relative}
.tl:before{content:"";position:absolute;left:50%;top:14px;bottom:14px;width:1px;background:var(--acc)}
.tl div{display:grid;grid-template-columns:1fr 24px 1fr;align-items:center;padding:17px 0;font-size:19px}
.tl div span:first-child{text-align:right;padding-right:18px}
.tl div i{width:14px;height:14px;border-radius:50%;background:var(--acc);justify-self:center}
.tl div span:last-child{text-align:left;padding-left:18px}
.dc{display:flex;gap:26px;justify-content:center;margin-top:24px}
.dc i{width:54px;height:54px;border-radius:50%;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent)}
.fc{max-width:340px;margin:0 auto 6px;text-align:left}
.fc input,.fc textarea{display:block;width:100%;border:1px solid color-mix(in srgb,var(--acc) 55%,transparent);border-radius:4px;padding:11px 13px;font:inherit;font-size:15px;color:var(--txt);background:rgba(0,0,0,.18);resize:none}
.fc input{margin-bottom:10px}
.fc input::placeholder,.fc textarea::placeholder{color:var(--dim)}
.fc .rw{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
.wand{width:44px;height:38px;border:1px solid color-mix(in srgb,var(--acc) 50%,transparent);border-radius:4px;background:none;font-size:18px;cursor:pointer}
.wish{background:var(--card);border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);border-radius:4px;padding:16px 20px;text-align:left;margin-top:14px}
.wish b{font-weight:600;font-size:16px}.wish p{font-size:15px;margin-top:4px;overflow-wrap:anywhere}
.env{display:flex;justify-content:center;height:250px;align-items:center;cursor:pointer;background:none;border:0;margin:0 auto;color:inherit}
.env i{display:block;width:104px;height:200px;border-radius:4px;background:linear-gradient(145deg,#F2D9A0,#D9B368);box-shadow:0 14px 30px -10px rgba(0,0,0,.7);position:relative}
.env i:before{content:"";position:absolute;left:0;right:0;top:0;height:60px;background:linear-gradient(145deg,#F7E4B5,#E2C183);clip-path:polygon(0 0,100% 0,50% 100%)}
.env i:nth-child(1){transform:rotate(-16deg) translateX(14px)}
.env i:nth-child(2){transform:rotate(14deg) translateX(-14px) scale(.9)}

/* MODAL + NHẠC */
.modal{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px}
.box{width:100%;max-width:380px;max-height:92vh;overflow:auto;background:var(--card);color:var(--txt);border:1px solid color-mix(in srgb,var(--acc) 55%,transparent);border-radius:6px;padding:26px;text-align:left}
.box h3{text-align:center;margin-bottom:18px;font-size:18px;letter-spacing:.06em;text-transform:uppercase}
.box label{display:block;font-size:14px;margin-bottom:14px}
.box input,.box textarea,.box select{width:100%;margin-top:4px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);background:rgba(0,0,0,.22);color:var(--txt);border-radius:4px;font:inherit}
.box select option{color:#000}
.seg{display:flex;gap:10px;margin-bottom:14px}
.seg label{flex:1;margin:0;text-align:center;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);border-radius:4px;padding:9px 4px;cursor:pointer;font-size:14px}
.seg label.on{background:var(--acc);color:var(--page)}
.seg input{position:absolute;opacity:0;width:0}
.qr{width:190px;height:190px;margin:14px auto;border:1px dashed var(--acc);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;padding:12px;text-align:center}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.mus{position:fixed;right:18px;bottom:18px;z-index:60;width:46px;height:46px;border-radius:50%;border:0;background:var(--acc);color:var(--page);cursor:pointer;display:flex;align-items:flex-end;justify-content:center;gap:3px;padding:14px 0;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.mus b{display:block;width:4px;border-radius:2px;background:var(--page);height:6px}
.mus.on b{animation:eq 1s ease-in-out infinite alternate}
.mus.on b:nth-child(2){animation-delay:-.4s}.mus.on b:nth-child(3){animation-delay:-.7s}
@keyframes eq{from{height:5px}to{height:16px}}
/* MÀN HÌNH RỘNG: cột rộng từ 700px trở lên thì phóng to chữ và khoảng cách (giống mẫu Rừng xanh - Kem) */
@container (min-width:700px){
  .sec{padding:110px 70px}
  .h{font-size:30px}
  .hz{font-size:16px;margin-bottom:54px}
  .hero{min-height:960px}
  .hero h1{font-size:112px}
  .hero .amp{font-size:76px}
  .hero img{max-width:340px}
  .cf{height:570px}
  .cf .s{width:300px;height:490px;margin-left:-150px}
  .pr{gap:30px}
  .pr .m{font-size:19px}
  .pr .n{font-size:24px}
  .pr small{font-size:17px}
  .ann{font-size:24px}
  .pt{width:210px;height:210px}
  .nm{font-size:82px}
  .tm{font-size:56px}
  .dr b{font-size:68px}
  .dr span{font-size:21px}
  .two b{font-size:36px}
  .cdn{max-width:560px;margin-left:auto;margin-right:auto}
  .cdn b{font-size:36px}
  .cal{max-width:420px}
  .tl{max-width:460px}
  .tl div{font-size:22px}
  .fc{max-width:480px}
  .sec iframe{height:360px!important}
}
@media (prefers-reduced-motion:reduce){.cover,.cf .s,.dots button,.shi,.mus.on b{transition:none;animation:none}}
`;

const num = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));

// "10:58:41 30/7/2026" theo giờ Việt Nam
function stamp(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", hour: "numeric", minute: "2-digit", second: "2-digit", day: "numeric", month: "numeric", year: "numeric" }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("hour")}:${g("minute")}:${g("second")} ${g("day")}/${g("month")}/${g("year")}`;
}

// Tiêu đề: tiếng Việt + dòng chữ Hán nhỏ bên dưới
const Title = ({ vi, zh }: { vi: string; zh: string }) => (
  <>
    <h2 className="h">{vi}</h2>
    <p className="hz zh" lang="zh-Hant">{zh}</p>
  </>
);

export default function CrimsonTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toCrimsonW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const PATTERN = data.media.background_url;
  const COVER = data.media.cover_url;
  const MUSIC = data.media.music_url ?? "";
  const GROOM_IMG = data.media.groom_url;
  const BRIDE_IMG = data.media.bride_url;
  const N = PHOTOS.length || 6;

  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [a, setA] = useState(0);
  const [modal, setModal] = useState<null | "rsvp" | "wish" | number>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const touch = useRef(0);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [wishes, setWishes] = useState(data.wishes.map((w) => ({ name: w.guest_name, text: w.message, at: w.created_at })));

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);
  const dd = String(day).padStart(2, "0");
  const dateVi = `${day} tháng ${m}, ${y}`;
  const dateZh = `${y}年${m}月${day}日`;

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [d]);

  useEffect(() => {
    document.body.style.overflow = open ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const openCard = () => {
    setOpen(true);
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const cdv = [
    s === null ? "–" : Math.floor(s / 86400),
    s === null ? "–" : Math.floor((s % 86400) / 3600),
    s === null ? "–" : Math.floor((s % 3600) / 60),
    s === null ? "–" : s % 60,
  ];
  const UNITS = [["Ngày", "日"], ["Giờ", "時"], ["Phút", "分"], ["Giây", "秒"]];

  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // thứ Hai đầu tuần
  const cells = [...Array(offset).fill(0), ...Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => i + 1)];

  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${W.groom.short} & ${W.bride.short}`)}&dates=${fmt(d)}/${fmt(new Date(d.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(place)}`;
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;
  const POS = data.media.photos.map((p) => p.pos ?? "50% 30%");

  const slide = (i: number): React.CSSProperties => {
    let o = i - a;
    if (o > N / 2) o -= N;
    if (o < -N / 2) o += N;
    const ab = Math.abs(o);
    return {
      background: PHOTOS[i] ? `url(${PHOTOS[i]}) center/cover` : `linear-gradient(${140 + i * 28}deg,var(--card),var(--acc))`,
      transform: `translateX(${o * 58}%) translateZ(${-ab * 140}px) rotateY(${-o * 36}deg)`,
      opacity: ab > 2 ? 0 : 1 - ab * 0.28,
      zIndex: 10 - ab,
      pointerEvents: ab > 2 ? "none" : "auto",
    };
  };

  const DateRow = () => (
    <div className="dr"><span>{weekday}</span><i /><b>{dd}</b><i /><span>Tháng {m}</span></div>
  );

  const sendWish = () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    // TODO: gọi POST /api/public/invitations/{slug}/wishes khi có API (bỏ qua nếu preview)
    void preview;
    setWishes([{ name: wish.name.trim(), text: wish.text.trim(), at: new Date().toISOString() }, ...wishes]);
    setWish({ name: "", text: "" });
  };
  const sendRsvp = () => {
    if (!rsvp.name.trim()) return;
    // TODO: gọi POST /api/public/invitations/{slug}/rsvp khi có API (bỏ qua nếu preview)
    setRsvpDone(true);
  };
  const suggest = () => {
    setWish((w) => ({ ...w, text: SUGGEST[sug % SUGGEST.length] }));
    setSug(sug + 1);
  };

  const vars = { "--page": th.page, "--bg": th.bg, "--card": th.card, "--txt": th.txt, "--acc": th.acc, "--dim": th.dim, "--cover": th.cover } as React.CSSProperties;
  const colStyle: React.CSSProperties = PATTERN
    ? { backgroundImage: `linear-gradient(color-mix(in srgb,${th.bg} 82%,transparent),color-mix(in srgb,${th.bg} 82%,transparent)),url(${PATTERN})`, backgroundSize: "100% auto", backgroundRepeat: "repeat-y" }
    : {};

  return (
    <div className={`cr ${serif.variable} ${script.variable}`} style={{ ...vars, fontFamily: "var(--f-serif),Georgia,serif" }}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop />}

      {/* BÌA */}
      <section className={`cover ${open ? "off" : ""}`} aria-hidden={open}
        style={COVER ? { background: `linear-gradient(rgba(0,0,0,.6),rgba(0,0,0,.6)),url(${COVER}) center/cover` } : undefined}>
        {SHI.map((x, i) => (
          <span key={i} className="shi" aria-hidden
            style={{ left: `${x.left}%`, top: `${x.top}%`, fontSize: x.size, opacity: x.op, ["--d" as string]: `${x.dur}s`, ["--dl" as string]: `${x.delay}s` }}>囍</span>
        ))}
        <div className="cd0">
          <span className="glyph" style={{ left: -30, top: 30 }} aria-hidden>龍</span>
          <span className="glyph" style={{ right: -30, bottom: 20 }} aria-hidden>鳳</span>
          <img className="art l" src={IMG.dragon} alt="" onError={hide} />
          <img className="art r" src={IMG.phoenix} alt="" onError={hide} />
          <h1 className="script">{W.groom.short}</h1>
          <p className="script amp">&amp;</p>
          <h1 className="script">{W.bride.short}</h1>
          <div className="orn" aria-hidden><i />❦<i /></div>
          <p style={{ fontSize: 22 }}>{dateVi}</p>
          <p className="zh" lang="zh-Hant" style={{ fontSize: 18, marginTop: 4, color: "var(--dim)" }}>{dateZh}</p>
          <p style={{ fontSize: 20, margin: "26px 0 4px", opacity: 0.9 }}>Thân mời</p>
          <p className="zh" lang="zh-Hant" style={{ fontSize: 16, marginBottom: 26, color: "var(--dim)" }}>誠摯邀請</p>
          <button className="btn solid" style={{ padding: "13px 40px", fontSize: 17 }} onClick={openCard}>
            Mở thiệp <span className="zh" lang="zh-Hant">/ 開啟喜帖</span>
          </button>
        </div>
      </section>

      <main className="col" style={colStyle}>
        {/* HERO */}
        <section className="hero">
          <img className="l" src={IMG.dragon} alt="" onError={hide} />
          <img className="r" src={IMG.phoenix} alt="" onError={hide} />
          <h1 className="script">{W.groom.short}</h1>
          <p className="script amp">&amp;</p>
          <h1 className="script">{W.bride.short}</h1>
        </section>

        {/* ALBUM */}
        {on("album") && (
          <section className="sec" style={{ paddingTop: 30 }}>
            <Title vi="Album ảnh cưới" zh="婚紗相簿" />
            <div className="cf"
              onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
              onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) setA((a + (dx < 0 ? 1 : N - 1)) % N); }}>
              <button className="nv" style={{ left: 8 }} onClick={() => setA((a + N - 1) % N)} aria-label="Ảnh trước">‹</button>
              {Array.from({ length: N }).map((_, i) => <div key={i} className="s" style={slide(i)} onClick={() => setA(i)} role="img" aria-label={`Ảnh cưới ${i + 1}`} />)}
              <button className="nv" style={{ right: 8 }} onClick={() => setA((a + 1) % N)} aria-label="Ảnh sau">›</button>
            </div>
            <div className="dots">{Array.from({ length: N }).map((_, i) => <button key={i} className={i === a ? "on" : ""} onClick={() => setA(i)} aria-label={`Đến ảnh ${i + 1}`} />)}</div>
          </section>
        )}

        {/* THÔNG TIN LỄ CƯỚI */}
        <section className="sec">
          <Title vi="Thông tin lễ cưới" zh="婚禮資訊" />
          <div className="pr">
            {[W.groom, W.bride].map((p, i) => (
              <div key={i}>
                <p className="m dim">Ông bà</p>
                {p.parents.map((x) => <p className="n" key={x}>{x}</p>)}
                {p.addr && <small>{p.addr}</small>}
              </div>
            ))}
          </div>
          <p className="ann">Trân trọng báo tin<br />lễ thành hôn của con chúng tôi</p>
          <p className="zh dim" lang="zh-Hant" style={{ fontSize: 15, marginTop: 8 }}>謹此報喜 · 小兒女完婚</p>

          {GROOM_IMG && <img className="pt" src={GROOM_IMG} alt={W.groom.full} />}
          <h3 className="script nm">{W.groom.full}</h3>
          <p className="tag">CHÚ RỂ</p>
          <p className="script" style={{ fontSize: 54, margin: "26px 0" }}>&amp;</p>
          {BRIDE_IMG && <img className="pt" src={BRIDE_IMG} alt={W.bride.full} />}
          <h3 className="script nm" style={{ marginTop: BRIDE_IMG ? 48 : 0 }}>{W.bride.full}</h3>
          <p className="tag">CÔ DÂU</p>

          <p style={{ fontSize: 20, lineHeight: 1.9, margin: "64px 0 12px" }}>{W.ceremonyPlace || "Lễ thành hôn được cử hành tại tư gia"}</p>
          <p style={{ fontSize: 17 }}>vào lúc</p>
          <p className="tm">{W.ceremonyTime}</p>
          <DateRow />
          <p style={{ fontSize: 24 }}>{y}</p>
          {W.lunar && <p className="dim" style={{ fontSize: 15, marginTop: 10 }}>({W.lunar})</p>}
        </section>

        {/* THÔNG TIN TIỆC CƯỚI */}
        <section className="sec">
          <Title vi="Thông tin tiệc cưới" zh="喜宴資訊" />
          <p style={{ fontSize: 20, marginBottom: 14 }}>Tiệc cưới sẽ diễn ra vào lúc:</p>
          <p className="tm" style={{ margin: "0 0 6px" }}>{W.partyTime}</p>
          <DateRow />
          <p style={{ fontSize: 24 }}>{y}</p>
          <div className="two">
            <div><small>Đón khách</small><b>{W.guestTime}</b></div>
            <div><small>Khai tiệc</small><b>{W.partyTime}</b></div>
          </div>

          {on("countdown") && (
            <>
              <h3 style={{ fontSize: 20, margin: "50px 0 4px" }}>Cùng đếm ngược</h3>
              <p className="zh dim" lang="zh-Hant" style={{ fontSize: 14, marginBottom: 18 }}>倒數計時</p>
              <div className="cdn">{cdv.map((v, i) => <div key={i}><b>{String(v).padStart(2, "0")}</b><span>{UNITS[i][0]} <span className="zh" lang="zh-Hant">{UNITS[i][1]}</span></span></div>)}</div>
            </>
          )}

          <div className="cal">
            <h3>Tháng {m} / {y}</h3>
            <div className="g">
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <div key={x} className="w">{x}</div>)}
              {cells.map((c, i) => <i key={i} className={c === day ? "on" : ""}><u>{c || ""}</u></i>)}
            </div>
          </div>
          <a className="lnk" href={calUrl} target="_blank" rel="noreferrer">Thêm vào lịch</a>
          <div style={{ marginTop: 44 }}><button className="btn" onClick={() => setModal("rsvp")}>Xác nhận tham dự</button></div>
        </section>

        {/* ĐỊA ĐIỂM */}
        {on("map") && (
          <section className="sec">
            <Title vi="Địa điểm tổ chức tiệc" zh="會場地點" />
            <p style={{ fontSize: 19 }}>{W.venue}</p>
            <p className="dim" style={{ margin: "6px 0 20px", fontSize: 15, lineHeight: 1.7 }}>{W.address}</p>
            <iframe title="Bản đồ" src={mapEmbed} loading="lazy" style={{ width: "100%", height: 230, border: 0, borderRadius: 4, filter: "grayscale(.3)" }} />
            <div style={{ marginTop: 22 }}><a className="btn" href={mapUrl} target="_blank" rel="noreferrer">Chỉ đường</a></div>
          </section>
        )}

        {/* DRESS CODE + LỊCH TRÌNH */}
        {(on("dresscode") || on("schedule")) && (
          <section className="sec">
            {on("dresscode") && (W.dress || W.dressColors.length > 0) && (
              <>
                <Title vi="Dress code" zh="服裝建議" />
                {W.dress && <p className="dim" style={{ marginTop: -24 }}>{W.dress}</p>}
                {W.dressColors.length > 0 && <div className="dc">{W.dressColors.map((c) => <i key={c} style={{ background: c }} />)}</div>}
              </>
            )}
            {on("schedule") && W.schedule.length > 0 && (
              <div style={{ marginTop: on("dresscode") && (W.dress || W.dressColors.length > 0) ? 80 : 0 }}>
                <Title vi="Lịch trình ngày cưới" zh="婚禮流程" />
                <div className="tl">{W.schedule.map((x, i) => <div key={i}><span>{x.t}</span><i /><span>{x.n}</span></div>)}</div>
              </div>
            )}
          </section>
        )}

        {/* LƯU BÚT */}
        {on("guestbook") && (
          <section className="sec">
            <Title vi="Sổ lưu bút" zh="祝福留言" />
            <div className="fc">
              <input placeholder="Nhập tên của bạn*" value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} maxLength={150} />
              <textarea rows={4} placeholder="Nhập lời chúc của bạn*" value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} maxLength={1000} />
              <div className="rw">
                <button className="wand" onClick={suggest} aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">🪄</button>
                <button className="btn" onClick={sendWish}>Gửi lời chúc</button>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              {wishes.map((x, i) => (
                <div className="wish" key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                    <b>{x.name}</b><time className="dim" style={{ fontSize: 12 }}>{stamp(x.at)}</time>
                  </div>
                  <p>{x.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* HỘP QUÀ */}
        {on("gifts") && W.gifts.length > 0 && (
          <section className="sec">
            <Title vi="Hộp quà mừng" zh="賀禮" />
            <button className="env" onClick={() => setModal(0)} aria-label="Mở hộp quà mừng"><i /><i /></button>
            <p className="dim" style={{ marginTop: 8, fontSize: 15 }}>Chạm để mở</p>
          </section>
        )}

        <section className="sec" style={{ paddingTop: 20 }}>
          <p className="script" style={{ fontSize: 32, lineHeight: 1.4 }}>{W.closing || "Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!"}</p>
          <p className="zh" lang="zh-Hant" style={{ fontSize: 40, marginTop: 28, color: "var(--acc)" }} aria-hidden>囍</p>
        </section>
      </main>

      {MUSIC && open && (
        <button className={`mus ${playing ? "on" : ""}`} onClick={toggleMusic} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}><b /><b /><b /></button>
      )}

      {/* MODAL */}
      {modal !== null && (
        <div className="modal" onClick={() => setModal(null)}>
          <div className="box" onClick={(e) => e.stopPropagation()} style={{ textAlign: typeof modal === "number" ? "center" : "left" }}>
            {modal === "rsvp" && (rsvpDone ? (
              <>
                <p style={{ textAlign: "center" }}>Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                <div style={{ textAlign: "center", marginTop: 18 }}><button className="btn" onClick={() => setModal(null)}>Đóng</button></div>
              </>
            ) : (
              <>
                <h3>Xác nhận tham dự</h3>
                <label>Họ và tên<input value={rsvp.name} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} /></label>
                <div className="seg">
                  {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                    <label key={v} className={rsvp.attend === v ? "on" : ""}><input type="radio" name="at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}</label>
                  ))}
                </div>
                {rsvp.attend === "yes" && (
                  <label>Số người đi cùng
                    <select value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} người</option>)}</select>
                  </label>
                )}
                <div style={{ textAlign: "center" }}><button className="btn" onClick={sendRsvp}>Gửi xác nhận</button></div>
              </>
            ))}
            {typeof modal === "number" && W.gifts[modal] && (
              <>
                <div className="seg">
                  {W.gifts.map((g, i) => <label key={i} className={modal === i ? "on" : ""} onClick={() => setModal(i)}>{g.who}</label>)}
                </div>
                <div className="qr">{W.gifts[modal].qr ? <img src={W.gifts[modal].qr} alt="Mã QR" /> : "Chưa có ảnh QR"}</div>
                <p style={{ fontWeight: 600 }}>{W.gifts[modal].bank}</p>
                <p>{W.gifts[modal].no}</p>
                <p className="dim" style={{ fontSize: 14 }}>{W.gifts[modal].name}</p>
                <div style={{ marginTop: 18 }}><button className="btn" onClick={() => setModal(null)}>Đóng</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}