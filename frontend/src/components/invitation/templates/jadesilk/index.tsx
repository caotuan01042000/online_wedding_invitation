"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Cormorant_Garamond } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toJadeSilkW } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const serif = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--f-jsg",
});

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH TRANG TRÍ (đặt trong frontend/public/jadesilk/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   jade-silk.webp      : nền lụa xanh ngọc (bìa, hero, sổ lưu bút, chân trang)
   jade-band.webp      : dải lụa xanh đậm (khối hai bên gia đình, nút "Mở thiệp")
   jade-reception.webp : nền lụa khối tiệc cưới
   paper.webp          : nền giấy kem
   paper-roofs.webp    : giấy kem có mái nhà ở đầu khối thời gian - địa điểm
   paper-clouds.webp   : mây mờ ở nửa dưới khối đó
   roof-ink.webp       : mái nhà mực xanh ở góc khối lời mời
   seal.webp           : con dấu chữ Hỷ         knot.webp : nút thắt đồng tâm
   cloud-a.webp, cloud-b.webp, cloud-line.webp : mây trang trí
   red-packet.webp     : bao lì xì ở khối quà mừng
   Ảnh bìa: kind "cover". Ảnh chính: "hero". Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/jadesilk/";
const IMG = {
  silk: `${B}jade-silk.webp`, band: `${B}jade-band.webp`, reception: `${B}jade-reception.webp`,
  paper: `${B}paper.webp`, roofs: `${B}paper-roofs.webp`, clouds: `${B}paper-clouds.webp`, roofInk: `${B}roof-ink.webp`,
  seal: `${B}seal.webp`, knot: `${B}knot.webp`, cloudA: `${B}cloud-a.webp`, cloudB: `${B}cloud-b.webp`,
  cloudLine: `${B}cloud-line.webp`, packet: `${B}red-packet.webp`,
};

// Mặc định theo mẫu tham khảo. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { jade: "#0b3c2b", deep: "#071b16", ink: "#123e31", ivory: "#eee0c4", paper: "#f1e3ca", red: "#a72e23", gold: "#b78b40" };
const DEFAULT_DRESS = ["#0d4a35", "#6f8a78", "#ead2b8", "#a8231d", "#e6d8bd"];

const T = {
  eyebrow: "Thiệp cưới", salutation: "Trân trọng kính mời", guest: "Quý khách", open: "Mở thiệp",
  family: "Hai bên gia đình", welcome: "Rất hân hạnh được đón tiếp quý khách",
  events: "Thời gian và địa điểm", ceremony: "Lễ thành hôn", directions: "Xem chỉ đường",
  reception: "Thông tin tiệc cưới", party: "Tiệc mừng", partyIntro: "Trân trọng kính mời bạn đến chung vui",
  at: "Vào lúc", venue: "Địa điểm tiệc cưới", mapDirections: "Bản đồ chỉ đường",
  guestArrival: "Đón khách", start: "Khai tiệc", countdown: "Cùng đếm ngược", addCal: "Thêm vào lịch",
  schedule: "Lịch trình ngày cưới", album: "Album ảnh", albumMore: "Xem thêm ảnh",
  dressEyebrow: "Gợi ý sắc màu", dress: ["Trang phục", "dự tiệc"],
  wishes: ["Lời chúc", "yêu thương"], wishesEmpty: "Hãy là người đầu tiên gửi lời chúc\nđến hai bạn nhé!",
  wishOpen: "Gửi lời chúc", wishIntro: "Một lời chúc nhỏ, một kỷ niệm thật lâu.", wishName: "Tên của bạn",
  wishText: "Lời chúc của bạn", wishSaved: "Cảm ơn bạn, lời chúc đã được lưu.",
  rsvpTitle: "Xác nhận tham dự", rsvpIntro: "Sự hiện diện của bạn là niềm hạnh phúc\ntrong ngày đặc biệt của chúng mình.",
  rsvpSend: "Gửi xác nhận", gifts: "Quà mừng hạnh phúc", giftOpen: "Mở hộp quà mừng",
  thanks: "Cảm ơn bạn", meet: "Hẹn gặp bạn trong ngày vui!", top: "Về đầu thiệp",
  close: "Đóng", noQr: "Chưa có ảnh QR",
};

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];

// Trái tim rơi ở màn hình bìa: vị trí cố định (không random) để tránh lệch SSR
const TONES = ["#f6ead2", "#e7c98f", "#a9c7a0", "#c0392b"];
const FALL = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 8) % 94,
  size: 12 + ((i * 7) % 12),
  dur: 9 + (i % 5) * 1.7,
  delay: -((i * 2.3) % 12),
  sway: ((i * 19) % 56) - 28,
  tone: TONES[i % 4],
}));
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const OCT = "polygon(4% 0,96% 0,100% 4%,100% 96%,96% 100%,4% 100%,0 96%,0 4%)";
const f = (v: number, min = 11) => `max(${min}px,${v}cqw)`; // cỡ chữ co giãn theo chiều rộng cột

/* Co giãn: mọi kích thước tính theo chiều rộng cột (cqw), cột tối đa 600px. */
const CSS = `
.jsg{min-height:100vh;background:var(--deep);font-family:var(--f-jsg),"Cormorant Garamond","Times New Roman",Georgia,serif;font-variant-numeric:lining-nums;color:var(--ink)}
.jsg *{box-sizing:border-box}
.jsg :is(h1,h2,h3,h4,p,ol){margin:0;font-weight:400}
.jsg :focus-visible{outline:2px solid var(--red);outline-offset:3px}
.col{width:100%;max-width:600px;margin:0 auto;container-type:inline-size;position:relative;isolation:isolate;overflow:hidden;box-shadow:0 0 55px rgba(0,0,0,.4)}
.silk{background-color:#092e24;background-image:url(${IMG.silk});background-size:100% 100%;color:var(--ivory)}
.pap{background-color:var(--paper);background-image:url(${IMG.paper});background-size:100% 100%;color:#082d23}
.rel{position:relative;overflow:hidden}
.abs{position:absolute;max-width:none;pointer-events:none;user-select:none}
.it{font-style:italic}
.up{text-transform:uppercase}
.ln{display:inline-block;border:0;border-bottom:1px solid;background:none;padding:0 0 .4cqw;font:inherit;font-style:italic;color:inherit;text-decoration:none;cursor:pointer;min-height:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border:0;border-radius:999px;padding:0 24px;font:inherit;letter-spacing:.04em;cursor:pointer;background:var(--jade);color:#f1e4cb;transition:transform .2s}
.btn:hover{transform:scale(1.02)}
.btn:disabled{opacity:.6;cursor:not-allowed}

/* ===== BÌA (phong bì) ===== */
.cv{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:20px;background:#10281f url(${IMG.silk}) center/cover;transition:opacity .9s,visibility .9s}
.cv.off{opacity:0;visibility:hidden;pointer-events:none}
.fall{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.fall i{position:absolute;top:-30px;opacity:0;animation:jsg-fall var(--d) ease-in-out var(--dl) infinite}
@keyframes jsg-fall{0%{transform:translate(0,-8vh) rotate(0);opacity:0}10%{opacity:.55}50%{transform:translate(var(--sw),48vh) rotate(180deg);opacity:.6}92%{opacity:.45}100%{transform:translate(0,105vh) rotate(360deg);opacity:0}}
.cwrap{position:relative;z-index:10;container-type:inline-size;
  width:min(90vw,calc(86svh * .714),420px)}              /* to hơn, không tràn màn hình thấp */
@media(min-width:640px){.cwrap{width:min(520px,calc(86svh * .714))}}

.cseal{position:absolute;left:50%;top:0;z-index:30;
  width:clamp(72px,19cqw,100px);height:clamp(72px,19cqw,100px);
  transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;
  border-radius:50%;background:radial-gradient(circle at 35% 30%,#b9382c,#7d1d15);color:#f1e4cb;font-size:36px;
  filter:drop-shadow(0 4px 10px rgba(5,25,18,.45));animation:jsg-pulse 2s ease-in-out infinite;will-change:transform,opacity}
.cseal img{width:100%;height:100%;object-fit:contain;border-radius:50%}
@keyframes jsg-pulse{50%{transform:translate(-50%,-50%) scale(1.06)}}

/* seal: nhấn xuống một nhịp, rồi phóng to, mờ dần và biến mất */
.cseal.go{animation:jsg-seal-open .95s cubic-bezier(.3,.1,.2,1) forwards}
@keyframes jsg-seal-open{
  0%{transform:translate(-50%,-50%) scale(1);opacity:1;filter:blur(0)}
  22%{transform:translate(-50%,-50%) scale(.86);opacity:1;filter:blur(0)}
  100%{transform:translate(-50%,-50%) scale(7);opacity:0;filter:blur(8px)}
}

.ccard{position:relative;display:flex;align-items:center;justify-content:center;
  aspect-ratio:3/4.2;border-radius:10px;
  background-color:var(--paper);background-image:url(${IMG.paper});background-size:100% 100%;
  border:1px solid rgba(184,154,98,.55);
  box-shadow:0 25px 60px -12px rgba(2,14,10,.6),0 8px 24px rgba(2,14,10,.35);
  overflow:hidden;color:#082d23}
.ccard:before{content:"";position:absolute;inset:3.2cqw;border:1px solid #b89a62;border-radius:4px;pointer-events:none}
/* thiệp hơi phóng lên và mờ đi trong lúc seal bung ra */
.ccard.go{animation:jsg-card-open .8s .25s ease-in forwards}
@keyframes jsg-card-open{to{transform:scale(1.12);opacity:0;filter:blur(4px)}}

.cin{position:relative;z-index:2;width:100%;padding:14cqw 8cqw 10cqw;text-align:center}
.cin .eb{font-size:clamp(11px,2.8cqw,14px);letter-spacing:.3em;text-transform:uppercase;color:rgba(18,62,49,.75);margin-bottom:3cqw}
.cin h1{display:flex;flex-direction:column;align-items:center;font-style:italic;line-height:1.1;font-size:clamp(34px,12.5cqw,66px);color:var(--jade)}
.cin h1 b{font-style:normal;font-size:clamp(16px,4.2cqw,22px);line-height:1.6;color:var(--red)}
.cin .dt{font-size:clamp(18px,5.2cqw,26px);letter-spacing:.06em;color:var(--ink)}
.cin .sal{font-size:clamp(16px,4.4cqw,22px);margin-top:6cqw;font-style:italic}
.cin .gn{font-size:clamp(22px,6cqw,30px);color:var(--jade);margin:1cqw 0 7cqw;font-style:italic}
.cbtn:disabled{cursor:default}
.cbtn{position:relative;overflow:hidden;border:1px solid #b89a62;border-radius:6px;padding:11px 36px;font:inherit;font-size:15px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;color:var(--ivory);background:#063b2b url(${IMG.band}) center/cover;box-shadow:0 4px 14px rgba(3,25,18,.35)}
.cbtn:after{content:"";position:absolute;top:0;bottom:0;width:32px;left:-40px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:jsg-shine 3s ease-in-out infinite}
@keyframes jsg-shine{0%{left:-40px}50%,100%{left:120%}}

/* ===== HERO ===== */
.hero{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;text-align:center;min-height:150cqw;max-height:230cqw;height:100svh;padding:clamp(14px,3svh,32px) 0;overflow:hidden;background-color:#10281f}
.hero .seal{display:block;height:auto;width:12.5cqw;flex:none;filter:drop-shadow(2px 6px 5px rgba(0,0,0,.6))}
.hero .tt{width:100%;padding:0 3%;text-shadow:1px 2px 2px rgba(0,0,0,.6),0 0 8px rgba(10,18,14,.5)}
.hero .fig{position:relative;margin:0;flex:none;aspect-ratio:785/840;width:min(83.5%,51.4svh);filter:drop-shadow(6px 12px 7px rgba(0,0,0,.73))}
.hero .fig>div{position:absolute;inset:0;background-size:cover;background-position:50% 18%;background-color:#1c4a3a;clip-path:polygon(3% 0,97% 0,100% 3%,100% 97%,97% 100%,3% 100%,0 97%,0 3%)}
.hero .fig svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;animation:jsg-gleam 2.5s ease-in-out 1.5s 2 alternate}
@keyframes jsg-gleam{from{opacity:.8}to{opacity:1}}
.chev{display:block;width:1.3cqw;height:1.3cqw;min-width:7px;min-height:7px;transform:rotate(45deg);border-right:1px solid #d8ccb4;border-bottom:1px solid #d8ccb4;opacity:.85}

/* ===== KHỐI NỘI DUNG ===== */
.fam-grid{display:grid;gap:0 4cqw;grid-template-columns:1fr 1fr;position:relative}
.ev{position:relative;z-index:1;width:75%;line-height:1.27;letter-spacing:.07em}
.ev.l{margin-left:12.5%}
.ev.r{margin-left:auto;margin-right:12%;text-align:right}
.ev .row{display:flex;align-items:center;gap:2.5cqw;white-space:nowrap;line-height:1.03}
.ev.r .row{justify-content:flex-end}
.ev .md{display:block;line-height:1.35;letter-spacing:.06em;border-left:1px solid #8d9380;padding-left:3cqw;text-align:left}
.ev.r .md{border-left:0;border-right:1px solid #8d9380;padding-right:3cqw;text-align:right}
.ev strong{font-weight:400;line-height:.9;letter-spacing:-.07em}
.slist{list-style:none;margin:0 auto;padding:0;width:77%;text-align:left}
.slist li{display:grid;grid-template-columns:33% 1fr;align-items:center;min-height:11cqw;line-height:1.15;border-bottom:1px solid rgba(171,141,105,.41)}
.slist li:last-child{border-bottom:0}
.slist time{letter-spacing:.035em;color:#9d271e}
.frame{margin:0;filter:drop-shadow(2px 7px 6px rgba(111,81,59,.4))}
.frame>div{height:100%;width:100%;padding:5px;background:#f5ebd8;clip-path:${OCT}}
.frame img{display:block;height:100%;width:100%;object-fit:cover;clip-path:${OCT}}
.ph{position:absolute;display:block;overflow:hidden;padding:0;cursor:zoom-in;border:3px solid #f9eedc;background:#efe3cd;box-shadow:1px 4px 9px rgba(96,73,54,.3);clip-path:polygon(1.3% 0,99% 0,100% 1%,100% 99%,98.8% 100%,0 100%,0 1.5%)}
.ph img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.ph:hover img{transform:scale(1.035)}
.p0{left:6%;top:0;height:92cqw;width:68%;transform:rotate(-.5deg);z-index:1}
.p1{right:5%;top:43cqw;height:55cqw;width:31%;transform:rotate(.6deg);z-index:2}
.p2{left:5%;top:87cqw;height:55cqw;width:40%;transform:rotate(-.7deg);z-index:3}
.p3{left:47%;top:105cqw;height:34cqw;width:47%;transform:rotate(.5deg);z-index:4}
.dcs{display:flex;flex-wrap:wrap;gap:2.8cqw;justify-content:center;width:100%;padding:1cqw 2cqw 3cqw}
.dcs i{display:block;flex:none;width:13.5cqw;aspect-ratio:1;border-radius:50%;border:2px solid #f5e8d2;box-shadow:0 1px rgba(138,106,76,.3),0 5px 9px rgba(96,73,54,.18),inset 1px 2px 6px rgba(255,255,255,.53),inset -2px -3px 8px rgba(52,33,29,.16)}
.wq{position:relative;padding:0 0 4cqw 5cqw}
.wq+.wq{margin-top:5cqw}
.wq:not(:last-child){border-bottom:1px solid rgba(201,178,139,.34)}
.wq q{display:block;quotes:none;font-style:italic;line-height:1.33;letter-spacing:.01em;overflow-wrap:anywhere}
.wq small{display:block;margin-top:3cqw;text-align:right;text-transform:uppercase;letter-spacing:.24em;color:#e8d5b6;overflow-wrap:anywhere}
.wq:before{content:"“";position:absolute;left:-4cqw;top:-1.2cqw;line-height:1;color:#b52d22;font-family:Georgia,serif;font-size:${f(9, 30)}}
.pg{display:flex;justify-content:center;gap:2cqw;margin-top:5cqw}
.pg button{position:relative;width:24px;height:24px;border:0;background:none;padding:0;cursor:pointer}
.pg button i{position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:50%;transform:translate(-50%,-50%);background:rgba(219,201,169,.51)}
.pg button.on i{background:#f0debe}
.packet{display:block;margin:6cqw auto 0;border:0;background:none;cursor:pointer;color:inherit}
.packet img{display:block;width:34cqw;height:auto;margin:0 auto;animation:jsg-bob 3s ease-in-out infinite alternate}
@keyframes jsg-bob{to{transform:translateY(-6px)}}

/* ===== DIALOG ===== */
.mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(7,27,22,.85)}
.dlg{position:relative;width:100%;max-width:420px;max-height:90svh;overflow:auto;padding:36px 24px 24px;border:1px solid #bda680;color:var(--ink);background-color:var(--paper);background-image:url(${IMG.paper});background-size:cover;box-shadow:0 20px 70px rgba(0,0,0,.6);font-size:17px}
.dlg .x{position:absolute;right:8px;top:4px;width:40px;height:40px;border:0;background:none;cursor:pointer;color:var(--ink);font:30px/1 Georgia,serif}
.dlg h2{text-align:center;font-size:30px;line-height:1.15}
.dlg .sub{text-align:center;margin-top:8px;font-style:italic;color:#63705d}
.dlg label{display:block;margin-top:16px}
.dlg input,.dlg textarea,.dlg select{display:block;width:100%;margin-top:6px;min-height:44px;padding:8px 12px;border:1px solid #8f7b60;border-radius:4px;font:inherit;color:var(--ink);background:rgba(249,240,223,.55)}
.dlg input::placeholder,.dlg textarea::placeholder{color:#998b74;font-style:italic;opacity:1}
.dlg textarea{min-height:110px;resize:vertical;line-height:1.4}
.dlg .err{margin-top:12px;text-align:right;font-size:14px;color:#c0392b}
.dlg .acts{display:flex;align-items:center;gap:12px;margin-top:20px}
.dlg .wand{flex:none;min-height:44px;border:1px solid #8f7b60;border-radius:999px;background:none;padding:0 12px;font-size:15px;cursor:pointer}
.dlg .acts .btn{flex:1;font-size:18px}
.seg{display:flex;gap:10px;margin-top:16px}
.seg button{flex:1;min-height:44px;border:1px solid #8f7b60;border-radius:4px;background:none;font:inherit;cursor:pointer;color:var(--ink)}
.seg button.on{background:var(--jade);color:#f1e4cb;border-color:var(--jade)}
.rd{display:flex;gap:10px;margin-top:16px}
.rd label{flex:1;margin:0;text-align:center;border:1px solid #8f7b60;border-radius:4px;padding:10px 4px;cursor:pointer}
.rd label.on{background:var(--jade);color:#f1e4cb;border-color:var(--jade)}
.rd input{position:absolute;opacity:0;width:0;min-height:0}
.qr{width:190px;height:190px;margin:16px auto;border:1px dashed var(--ink);border-radius:8px;display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;font-size:13px}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px;background:rgba(7,27,22,.92)}
.lb .big{width:min(360px,72vw);aspect-ratio:3/4;border-radius:6px;background-size:cover;background-position:center}
.lb button{border:0;background:none;color:#fff;font-size:34px;cursor:pointer;padding:6px}
.lb .x{position:absolute;top:10px;right:16px}
.mus{position:fixed;right:16px;bottom:56px;z-index:40;width:48px;height:48px;border-radius:50%;border:1px solid #b89a62;cursor:pointer;color:#fff;font-size:18px;background:linear-gradient(135deg,#a72e23cc,#a72e23);box-shadow:0 8px 22px rgba(0,0,0,.35)}
.mus.on{animation:jsg-spin 3s linear infinite}
@keyframes jsg-spin{to{transform:rotate(360deg)}}

.rv{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .8s cubic-bezier(.2,.75,.2,1)}
.rv.rv-in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){
  .cv{transition:none}
  .fall i,.cseal,.cbtn:after,.packet img,.mus.on,.hero .fig svg{animation:none}
  .rv{opacity:1;transform:none;transition:none}
}
`;

const num = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));

// Ảnh trang trí: thiếu file thì ẩn (hoặc hiện fallback), không để lại icon ảnh vỡ.
function Asset({ src, className, style, fallback = null }: { src: string; className?: string; style?: React.CSSProperties; fallback?: React.ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) return <>{fallback}</>;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

function Lines({ children }: { children: string }) {
  return <>{children.split("\n").map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>)}</>;
}

export default function JadeSilkTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toJadeSilkW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "50% 22%");
  const COVER = data.media.cover_url;
  const MAIN = data.media.hero_url ?? COVER ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";
  const dress = W.dressColors.length > 0 ? W.dressColors : DEFAULT_DRESS;
  const names = `${W.groom.short} & ${W.bride.short}`;

  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState(false); // đang chạy hiệu ứng mở
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "wish" | "rsvp" | number>(null); // number = chỉ số tài khoản quà mừng
  const [page, setPage] = useState(0);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [saved, setSaved] = useState(false);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useScrollReveal(root, ".rvx");
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const dd = String(day).padStart(2, "0"), mm = String(m).padStart(2, "0");
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);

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

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setDlg(null); setLb(null); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb]);
  useEffect(() => () => { if (openTimer.current) clearTimeout(openTimer.current); }, []);

  const openCard = () => {
    if (opening || open) return; // chặn bấm đúp
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    // khách bật "giảm chuyển động" thì mở luôn, không chạy hiệu ứng
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(true); return; }
    setOpening(true);
    openTimer.current = setTimeout(() => setOpen(true), 900); // seal chạy xong thì bìa mới mờ đi
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const countdown = s === null ? "…" : `${Math.floor(s / 86400)} ngày ${Math.floor((s % 86400) / 3600)} giờ ${Math.floor((s % 3600) / 60)} phút ${s % 60} giây`;

  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${names}`)}&dates=${fmt(d)}/${fmt(new Date(d.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(place)}`;
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;

  const PER = 2;
  const pages = Math.max(1, Math.ceil(wishes.length / PER));
  const cur = Math.min(page, pages - 1);
  const shownWishes = wishes.slice(cur * PER, (cur + 1) * PER);

  const collage = PHOTOS.slice(0, 4);
  const side1 = PHOTOS[4], side2 = PHOTOS[5];
  const thanksPhoto = PHOTOS[PHOTOS.length - 1];

  const sendWish = async () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) {
      setWish({ name: "", text: "" });
      setPage(0);
      setSaved(true);
      setDlg(null);
    }
  };
  const suggest = () => {
    setWish((w) => ({ ...w, text: SUGGEST[sug % SUGGEST.length] }));
    setSug(sug + 1);
  };
  const sendRsvp = () => {
    if (!rsvp.name.trim()) return;
    // TODO: gọi POST /api/public/invitations/{slug}/rsvp khi có API (bỏ qua nếu preview)
    setRsvpDone(true);
  };

  const vars = {
    "--jade": th.jade, "--deep": th.deep, "--ink": th.ink, "--ivory": th.ivory, "--paper": th.paper, "--red": th.red, "--gold": th.gold,
  } as React.CSSProperties;

  const Divider = ({ color = "rgba(187,159,120,.42)" }: { color?: string }) => (
    <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "3cqw", margin: "4.5cqw 0 4.2cqw" }}>
      <span style={{ height: 1, width: "10cqw", background: color }} />
      <span style={{ width: 6, height: 6, transform: "rotate(45deg)", background: "#a52d24" }} />
      <span style={{ height: 1, width: "10cqw", background: color }} />
    </div>
  );

  const Family = ({ p }: { p: typeof W.groom }) => (
    <div style={{ minWidth: 0, textAlign: "center" }}>
      <h3 className="it" style={{ fontSize: f(5.2, 18), lineHeight: 1.1, marginBottom: "2.3cqw" }}>{p.title}</h3>
      {p.parents.map((x) => <p key={x} style={{ fontSize: f(3.45, 12.5), lineHeight: 1.34, overflowWrap: "anywhere" }}>{x}</p>)}
      {p.addr && <p className="it" style={{ fontSize: f(3.7, 13), lineHeight: 1.2, marginTop: "1.3cqw", whiteSpace: "pre-line" }}>{p.addr}</p>}
    </div>
  );

  return (
    <div ref={root} className={`jsg ${serif.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" />}

      {/* BÌA */}
      <section className={`cv ${opening ? "opening" : ""} ${open ? "off" : ""}`} aria-hidden={open}
        style={COVER ? { backgroundImage: `linear-gradient(rgba(7,27,22,.55),rgba(7,27,22,.72)),url(${COVER})` } : undefined}>
        <div className="fall" aria-hidden>
          {FALL.map((x, i) => (
            <i key={i} style={{ left: `${x.left}%`, color: x.tone, ["--d" as string]: `${x.dur}s`, ["--dl" as string]: `${x.delay}s`, ["--sw" as string]: `${x.sway}px` }}>
              <svg viewBox="0 0 24 24" width={x.size} height={x.size} fill="currentColor"><path d={HEART} /></svg>
            </i>
          ))}
        </div>
         <div className="cwrap">
            <div className={`cseal ${opening ? "go" : ""}`} aria-hidden><Asset src={IMG.seal} fallback={<span>囍</span>} /></div>
            <div className={`ccard ${opening ? "go" : ""}`}>
            <Asset src={IMG.knot} className="abs" style={{ top: "-2%", right: -22, height: 112, width: "auto", opacity: 0.95 }} />
            <Asset src={IMG.cloudA} className="abs" style={{ bottom: "2%", left: -40, height: 80, width: "auto", opacity: 0.4 }} />
            <div className="cin">
              <p className="eb">{T.eyebrow}</p>
              <h1><span>{W.groom.short}</span><b aria-hidden>❖</b><span>{W.bride.short}</span></h1>
              <div className="orn" aria-hidden><i /><span>✦</span><i /></div>
              <p className="dt">{dd}.{mm}.{y}</p>
              <p className="sal">{T.salutation}</p>
              <p className="gn">{T.guest}</p>
               <button className="cbtn" onClick={openCard} disabled={opening}>{T.open}</button>
              </div>
            </div>
          </div>
        </section>

      <main className="col" style={{ color: th.ink }}>
        {/* HERO */}
        <header className="hero silk">
          <Asset src={IMG.seal} className="seal" />
          <div className="tt">
            <p className="up" style={{ fontSize: f(8, 26), lineHeight: 1.12, letterSpacing: ".09em" }}>{T.eyebrow}</p>
            <h1 className="it" style={{ fontSize: f(7.6, 24), lineHeight: 1.15, marginTop: "1cqw", whiteSpace: "nowrap" }}>{names}</h1>
          </div>
          {MAIN && (
            <figure className="fig">
              <div role="img" aria-label={names} style={{ backgroundImage: `url(${MAIN})` }} />
              <svg viewBox="0 0 720 770" preserveAspectRatio="none" aria-hidden focusable="false">
                <defs>
                  <linearGradient id="jsg-edge" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff9e9" /><stop offset=".36" stopColor="#d7c9a8" /><stop offset=".68" stopColor="#fff8e8" /><stop offset="1" stopColor="#a79a7c" />
                  </linearGradient>
                </defs>
                <path d="M22 5H698L715 23V747L697 765H23L5 747V23Z" fill="none" stroke="url(#jsg-edge)" strokeWidth="10" />
                <path d="M25 12H695L708 26V744L694 758H26L12 744V26Z" fill="none" stroke="#fff9e9" strokeOpacity=".58" strokeWidth="1.4" />
              </svg>
            </figure>
          )}
          <span className="chev" aria-hidden />
        </header>

        {/* LỜI MỜI */}
        <section className="pap rel" style={{ color: "#082d23" }}>
          <Asset src={IMG.roofInk} className="abs" style={{ left: 0, top: 0, width: "70cqw", height: "auto", marginTop: "-14cqw", opacity: 0.95,
            WebkitMaskImage: "linear-gradient(to right,#000 0 75%,transparent 100%),linear-gradient(to bottom,#000 0 55%,transparent 100%)",
            maskImage: "linear-gradient(to right,#000 0 75%,transparent 100%),linear-gradient(to bottom,#000 0 55%,transparent 100%)",
            WebkitMaskComposite: "source-in", maskComposite: "intersect" }} />
          <div style={{ position: "relative", zIndex: 1, padding: "30cqw 5cqw 7cqw", textAlign: "center" }}>
            <p className="rvx up" style={{ fontSize: f(3.6, 12), lineHeight: 1.35, letterSpacing: ".22em" }}>{T.salutation}</p>
            <h2 className="rvx it" style={{ fontSize: f(10.4, 32), lineHeight: 1.03, letterSpacing: "-.035em", margin: "3.5cqw 0 3cqw" }}>{T.guest}</h2>
            <p className="rvx" style={{ fontSize: f(4.1, 14), lineHeight: 1.34, letterSpacing: ".075em" }}>Trân trọng kính mời quý vị đến chung vui cùng gia đình chúng tôi</p>
          </div>
        </section>

        {/* HAI BÊN GIA ĐÌNH */}
        {(W.groom.parents.length > 0 || W.bride.parents.length > 0) && (
          <section className="rel" style={{ padding: "6cqw 6.5cqw", textAlign: "center", color: "#f1dec0", backgroundColor: "#064531",
            backgroundImage: `linear-gradient(rgba(0,24,15,.21),rgba(0,24,15,.21)),linear-gradient(90deg,rgba(0,28,21,.36),transparent 38%,transparent 65%,rgba(0,28,21,.29)),url(${IMG.band})`,
            backgroundSize: "auto,auto,100% auto", backgroundPosition: "center,center,center 45%" }}>
            <h2 className="rvx it" style={{ fontSize: f(5.8, 20), lineHeight: 1.15, marginBottom: "3.4cqw" }}>{T.family}</h2>
            <div className="rvx fam-grid">
              <span aria-hidden style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", color: "#bb332c", fontSize: f(6, 20), lineHeight: 1.05 }}>·</span>
              <Family p={W.groom} />
              <Family p={W.bride} />
            </div>
            <p className="rvx it" style={{ marginTop: "5cqw", fontSize: f(3.8, 13.5), lineHeight: 1.2 }}>{T.welcome}<span style={{ color: "#bb332c" }}>.</span></p>
          </section>
        )}

        {/* THỜI GIAN VÀ ĐỊA ĐIỂM */}
        <section className="rel" style={{ isolation: "isolate", padding: "7.6cqw 0 12cqw", color: "#003c2e", backgroundColor: "#f1d6b9", backgroundImage: `url(${IMG.roofs})`, backgroundSize: "100% 100%" }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: -1, backgroundImage: `url(${IMG.clouds})`, backgroundSize: "100% 100%",
            WebkitMaskImage: "linear-gradient(to bottom,transparent 58%,#000 69%)", maskImage: "linear-gradient(to bottom,transparent 58%,#000 69%)" }} />
          <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: -1, background: "rgba(249,236,219,.55)" }} />
          <h2 className="rvx up" style={{ textAlign: "center", whiteSpace: "nowrap", fontSize: f(3.5, 12), letterSpacing: ".27em" }}>{T.events}</h2>
          <div style={{ marginTop: "11cqw" }}>
            <article className="ev l" style={{ fontSize: f(3.5, 12.5) }}>
              <p className="rvx up" style={{ fontSize: f(3.4, 11.5), letterSpacing: ".25em" }}>{weekday}</p>
              <h3 className="rvx it" style={{ margin: "1.8cqw 0 1.2cqw", fontSize: f(7.3, 24), lineHeight: 1.08, letterSpacing: 0 }}>{T.ceremony}</h3>
              <div className="rvx row">
                <strong style={{ fontSize: f(22, 70) }}>{dd}</strong>
                <span className="md" style={{ fontSize: f(3.85, 13.5) }}>
                  Tháng {m} <i style={{ fontStyle: "normal", color: "#b1221d", fontSize: ".8em" }}>•</i> {y}<br />
                  <b style={{ fontWeight: 400, fontSize: f(4.7, 16) }}>{W.ceremonyTime}</b>
                </span>
              </div>
              {W.ceremonyPlace && <p className="rvx" style={{ margin: "1.6cqw 0", whiteSpace: "pre-line", lineHeight: 1.3 }}>{W.ceremonyPlace}</p>}
              {W.lunar && <p className="rvx it" style={{ fontSize: f(3.3, 12) }}>({W.lunar})</p>}
            </article>
            <Asset src={IMG.knot} className="rvx" style={{ display: "block", margin: "6cqw auto 0", height: "30cqw", width: "26cqw", objectFit: "contain", filter: "drop-shadow(1px 3px 2px rgba(92,24,6,.33))" }} />
          </div>
        </section>

        {/* THÔNG TIN TIỆC CƯỚI */}
        <section className="rel" style={{ isolation: "isolate", padding: "18cqw 5cqw 12cqw", textAlign: "center", color: "#eadabc", backgroundColor: "#082e23",
          backgroundImage: `linear-gradient(rgba(6,26,20,.18),rgba(6,26,20,.18)),url(${IMG.reception})`, backgroundSize: "100% 100%" }}>
          <h2 className="rvx up" style={{ whiteSpace: "nowrap", fontSize: f(4.4, 14), letterSpacing: ".21em" }}>{T.reception}</h2>
          <span aria-hidden style={{ display: "block", margin: "4cqw auto 0", height: 1, width: "28cqw", background: "#b2352d" }} />
          <h3 className="rvx it" style={{ margin: "6cqw 0 1.3cqw", fontSize: f(7.7, 26), lineHeight: 1.1 }}>{T.party}</h3>
          <p className="rvx up" style={{ fontSize: f(2.65, 10), letterSpacing: ".19em" }}>{T.partyIntro}</p>

          <div className="rvx" style={{ marginTop: "6cqw", display: "flex", alignItems: "center", justifyContent: "center", gap: "4.5cqw" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span className="up" style={{ fontSize: f(3.4, 12), letterSpacing: ".25em" }}>{weekday}</span>
              <strong style={{ marginTop: "1.5cqw", fontWeight: 400, lineHeight: 0.82, letterSpacing: "-.06em", fontSize: f(25, 80) }}>{dd}</strong>
              <span className="up" style={{ marginTop: "2cqw", whiteSpace: "nowrap", fontSize: f(3.5, 12), letterSpacing: ".18em" }}>
                Tháng {m} <i style={{ fontStyle: "normal", color: "#ba3328" }}>•</i> {y}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", minHeight: "15cqw", borderLeft: "1px solid rgba(188,182,158,.49)", paddingLeft: "5.5cqw", textAlign: "left" }}>
              <em style={{ fontSize: f(5, 17), lineHeight: 1.1 }}>{T.at}</em>
              <strong style={{ fontWeight: 400, lineHeight: 1.15, letterSpacing: ".06em", fontSize: f(7.2, 24) }}>{W.partyTime}</strong>
            </div>
          </div>
          {W.lunar && <p className="rvx it" style={{ marginTop: "3.2cqw", fontSize: f(3.3, 12), letterSpacing: ".045em" }}>{W.lunar}</p>}

          <div aria-hidden style={{ display: "flex", alignItems: "center", gap: "2.5cqw", width: "72%", margin: "6cqw auto 4.8cqw", color: "#bd3025", fontSize: f(5, 16), lineHeight: 1 }}>
            <span style={{ flex: 1, height: 1, background: "#b52b24" }} />❖<span style={{ flex: 1, height: 1, background: "#b52b24" }} />
          </div>

          {on("map") && (
            <>
              <h4 className="rvx up" style={{ fontSize: f(3.8, 12.5), letterSpacing: ".16em" }}>{T.venue}</h4>
              {W.venue && <p className="rvx it" style={{ margin: "1.5cqw 0 1.2cqw", fontSize: f(5.4, 19), lineHeight: 1.2 }}>{W.venue}</p>}
              {W.address && <p className="rvx" style={{ margin: "2cqw 0 3.4cqw", whiteSpace: "pre-line", lineHeight: 1.32, letterSpacing: ".09em", fontSize: f(4.25, 14.5) }}>{W.address}</p>}
              <iframe title="Bản đồ địa điểm tiệc cưới" src={mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"
                style={{ display: "block", width: "100%", aspectRatio: "4/3", margin: "2cqw 0 4cqw", border: "1px solid rgba(203,191,162,.6)" }} />
              <a className="rvx ln" href={mapUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: f(4.5, 15), borderColor: "#cbbfa2" }}>{T.mapDirections} →</a>
            </>
          )}

          <div className="rvx" style={{ marginTop: "7cqw", display: "flex", alignItems: "flex-start", justifyContent: "center", gap: "12cqw" }}>
            {[[T.guestArrival, W.guestTime], [T.start, W.partyTime]].map(([l, t]) => (
              <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span className="up" style={{ fontSize: f(2.65, 10), letterSpacing: ".2em" }}>{l}</span>
                <span style={{ marginTop: "1cqw", lineHeight: 1, fontSize: f(6.4, 22) }}>{t}</span>
              </div>
            ))}
          </div>

          {on("countdown") && (
            <div className="rvx" style={{ marginTop: "6cqw" }}>
              <span className="up" style={{ fontSize: f(2.65, 10), letterSpacing: ".2em" }}>{T.countdown}</span>
              <div className="it" suppressHydrationWarning style={{ marginTop: "1.4cqw", fontSize: f(4.4, 15) }}>{countdown}</div>
            </div>
          )}
          <a className="rvx ln" href={calUrl} target="_blank" rel="noopener noreferrer" style={{ marginTop: "5cqw", fontSize: f(3.4, 12.5), letterSpacing: ".11em", borderColor: "rgba(203,191,162,.6)", opacity: 0.85 }}>{T.addCal}</a>
        </section>

        {/* LỊCH TRÌNH + ALBUM + DRESS CODE */}
        {((on("schedule") && W.schedule.length > 0) || (on("album") && PHOTOS.length > 0) || (on("dresscode") && (W.dress || dress.length > 0))) && (
          <div className="pap" style={{ position: "relative", boxShadow: "0 10px 35px rgba(0,0,0,.33)" }}>
            {on("schedule") && W.schedule.length > 0 && (
              <section className="rel" style={{ paddingBottom: "8cqw", textAlign: "center", color: "#11392c" }}>
                <Asset src={IMG.cloudA} className="abs" style={{ left: "-4cqw", top: "-2cqw", width: "34cqw", opacity: 0.26 }} />
                <Asset src={IMG.cloudB} className="abs" style={{ right: "-3cqw", top: "2cqw", width: "27cqw", transform: "scaleX(-1)", opacity: 0.26 }} />
                {side1 && side2 ? (
                  <div style={{ position: "relative", height: "78cqw" }}>
                    <figure className="frame rvx" style={{ position: "absolute", left: "15%", top: "11cqw", height: "53%", width: "36%", transform: "rotate(-1deg)" }}>
                      <div><img src={side1} alt="" loading="lazy" style={{ objectPosition: POS[4] }} /></div>
                    </figure>
                    <figure className="frame rvx" style={{ position: "absolute", left: "49%", top: "25cqw", height: "48%", width: "38%", transform: "rotate(1deg)" }}>
                      <div><img src={side2} alt="" loading="lazy" style={{ objectPosition: POS[5] }} /></div>
                    </figure>
                    <Asset src={IMG.seal} className="abs rvx" style={{ left: "50%", top: "67cqw", height: "9.5cqw", width: "9.5cqw", transform: "translateX(-50%)", objectFit: "contain" }} />
                  </div>
                ) : (
                  <Asset src={IMG.seal} style={{ display: "block", margin: "12cqw auto 2cqw", height: "9.5cqw", width: "9.5cqw", objectFit: "contain" }} />
                )}
                <h2 className="rvx it" style={{ marginTop: "3cqw", whiteSpace: "nowrap", fontSize: f(7.6, 26), lineHeight: 1.2 }}>{T.schedule}</h2>
                <Divider />
                <ol className="rvx slist" style={{ fontSize: f(4.5, 15.5) }}>
                  {W.schedule.map((x, i) => <li key={i}><time>{x.t}</time><span style={{ overflowWrap: "anywhere" }}>{x.n}</span></li>)}
                </ol>
              </section>
            )}

            {on("schedule") && W.schedule.length > 0 && (PHOTOS.length > 0 || on("dresscode")) && (
              <Asset src={IMG.cloudLine} style={{ position: "relative", zIndex: 2, display: "block", margin: "0 auto", height: "19cqw", width: "58cqw", objectFit: "contain", opacity: 0.8 }} />
            )}

            {on("album") && PHOTOS.length > 0 && (
              <section style={{ position: "relative", paddingBottom: "6cqw", textAlign: "center", color: "#123e31" }}>
                <div style={{ paddingTop: "6cqw" }}>
                  <h2 className="rvx it" style={{ fontSize: f(7.6, 26), lineHeight: 1.15 }}>{T.album}<span style={{ fontStyle: "normal", color: "#9d2c23" }}>.</span></h2>
                  <div aria-hidden style={{ margin: "3cqw auto 0", height: 1, width: "16cqw", background: "rgba(168,146,113,.37)" }}>
                    <span style={{ display: "block", margin: "0 auto", width: 6, height: 6, transform: "translateY(-3px) rotate(45deg)", background: "#9d2c23" }} />
                  </div>
                </div>
                <div style={{ position: "relative", marginTop: "6cqw", height: collage.length > 2 ? "140cqw" : "95cqw" }}>
                  {collage.map((u, i) => (
                    <button key={i} type="button" className={`ph p${i} rvx`} aria-label={`Xem lớn ảnh ${i + 1}`} onClick={() => setLb(i)}>
                      <img src={u} alt="" loading="lazy" style={{ objectPosition: POS[i] }} />
                    </button>
                  ))}
                </div>
                <button type="button" className="rvx ln" onClick={() => setLb(PHOTOS.length > 4 ? 4 : 0)}
                  style={{ marginTop: "6cqw", fontSize: f(4.4, 15), color: "#385943", borderColor: "#9d2c23" }}>
                  {T.albumMore}<span style={{ marginLeft: "2cqw", fontStyle: "normal", color: "#a72e23" }}>→</span>
                </button>
              </section>
            )}

            {on("dresscode") && (W.dress || dress.length > 0) && (
              <section className="rel" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8cqw 5cqw 10cqw", textAlign: "center", color: "#123e31" }}>
                <Asset src={IMG.cloudA} className="abs" style={{ left: "-12cqw", top: "5cqw", height: "17cqw", width: "44cqw", objectFit: "contain", opacity: 0.2 }} />
                <Asset src={IMG.cloudA} className="abs" style={{ right: "-12cqw", bottom: "7cqw", height: "17cqw", width: "44cqw", objectFit: "contain", transform: "rotate(180deg)", opacity: 0.2 }} />
                <div aria-hidden style={{ display: "flex", alignItems: "center", gap: "3cqw", width: "38%", marginBottom: "4cqw", color: "#a72e23" }}>
                  <span style={{ flex: 1, height: 1, background: "rgba(167,46,35,.4)" }} />✦<span style={{ flex: 1, height: 1, background: "rgba(167,46,35,.4)" }} />
                </div>
                <p className="rvx up" style={{ fontSize: f(3.1, 11), letterSpacing: ".25em" }}>{T.dressEyebrow}</p>
                <h2 className="rvx" style={{ margin: "3cqw 0 6cqw", fontSize: f(7.8, 26), lineHeight: 1.12 }}>
                  {T.dress[0]}<br /><em style={{ fontSize: "1.08em" }}>{T.dress[1]}</em>
                </h2>
                <div className="dcs">{dress.map((c, i) => <i key={`${c}-${i}`} className="rvx" style={{ background: c }} />)}</div>
                {W.dress && <p className="rvx" style={{ marginTop: "5cqw", width: "79%", whiteSpace: "pre-line", lineHeight: 1.45, fontSize: f(3.9, 14) }}>{W.dress}</p>}
              </section>
            )}
          </div>
        )}

        {/* SỔ LƯU BÚT */}
        {on("guestbook") && (
          <section className="silk rel" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "12cqw 9cqw 10cqw", textAlign: "left" }}>
            <Asset src={IMG.cloudA} className="abs" style={{ left: "-7cqw", bottom: 0, height: "23cqw", width: "45cqw", objectFit: "contain", opacity: 0.17 }} />
            <Asset src={IMG.cloudB} className="abs" style={{ right: "-8cqw", top: "2cqw", height: "16cqw", width: "36cqw", objectFit: "contain", opacity: 0.12 }} />
            <h2 className="rvx" style={{ alignSelf: "flex-start", marginBottom: "7cqw", fontSize: f(7.5, 25), lineHeight: 1.2 }}>{T.wishes[0]} <em>{T.wishes[1]}</em></h2>
            {saved && <p role="status" aria-live="polite" className="it" style={{ width: "100%", marginBottom: "5cqw", padding: "8px 16px", textAlign: "center", border: "1px solid rgba(201,178,139,.4)", fontSize: f(3.6, 14) }}>{T.wishSaved}</p>}
            <div className="rvx" style={{ width: "100%" }} aria-live="polite">
              {wishes.length === 0 ? (
                <p className="it" style={{ textAlign: "center", lineHeight: 1.35, fontSize: f(4.25, 15) }}><Lines>{T.wishesEmpty}</Lines></p>
              ) : shownWishes.map((x, i) => (
                <article className="wq" key={`${x.at}-${i}`}>
                  <q style={{ fontSize: f(4.25, 15) }}>{x.text}</q>
                  <small style={{ fontSize: f(2.9, 10.5) }}>{x.name}</small>
                </article>
              ))}
            </div>
            {pages > 1 && (
              <nav className="pg" aria-label={T.wishes.join(" ")}>
                {Array.from({ length: pages }, (_, i) => (
                  <button key={i} type="button" aria-label={`Trang ${i + 1}`} aria-current={i === cur ? "page" : undefined} className={i === cur ? "on" : ""} onClick={() => setPage(i)}><i /></button>
                ))}
              </nav>
            )}
            <button type="button" className="rvx" onClick={() => { setSaved(false); setDlg("wish"); }}
              style={{ marginTop: "6cqw", display: "inline-flex", alignItems: "center", gap: "2cqw", minHeight: 44, padding: "2cqw 4.5cqw", borderRadius: 999, border: "1px solid #e2d1ad", background: "none", color: "#efe0c5", cursor: "pointer", font: "inherit", fontSize: f(4, 15) }}>
              {T.wishOpen}<span aria-hidden style={{ color: "#e4d1ab" }}>→</span>
            </button>
          </section>
        )}

        {/* XÁC NHẬN THAM DỰ */}
        <section className="pap rel" style={{ padding: "12cqw 7cqw 10cqw", textAlign: "center", color: "#12392c" }}>
          <Asset src={IMG.cloudA} className="abs" style={{ right: "-9cqw", top: "-1cqw", height: "28cqw", width: "42cqw", objectFit: "contain", opacity: 0.19 }} />
          <h2 className="rvx up" style={{ position: "relative", fontSize: f(7.2, 24), lineHeight: 1.15, letterSpacing: ".015em" }}>{T.rsvpTitle}</h2>
          <p className="rvx it" style={{ position: "relative", margin: "6cqw 0 4cqw", lineHeight: 1.35, fontSize: f(3.8, 14) }}><Lines>{T.rsvpIntro}</Lines></p>
          <span aria-hidden style={{ display: "block", margin: "0 auto", height: 1, width: "24cqw", background: "rgba(165,51,38,.44)" }} />
          <button type="button" className="btn rvx up" onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}
            style={{ position: "relative", marginTop: "8cqw", width: "83%", fontSize: f(4.2, 15), background: th.jade }}>{T.rsvpSend}</button>
        </section>

        {/* QUÀ MỪNG + CHÂN TRANG */}
        <div className="silk" style={{ position: "relative" }}>
          {on("gifts") && W.gifts.length > 0 && (
            <section className="rel" style={{ padding: "8cqw 4cqw 2cqw", textAlign: "center" }}>
              <Asset src={IMG.cloudA} className="abs" style={{ left: "-7cqw", top: "2cqw", height: "20cqw", width: "42cqw", objectFit: "contain", opacity: 0.14 }} />
              <h2 className="rvx it" style={{ fontSize: f(7.2, 24), lineHeight: 1.2 }}>{T.gifts}</h2>
              <button type="button" className="packet rvx" onClick={() => setDlg(0)} aria-label={T.giftOpen}>
                <Asset src={IMG.packet} fallback={<span className="btn" style={{ background: th.red }}>{T.giftOpen}</span>} />
              </button>
            </section>
          )}
          <footer className="rel" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8cqw 6cqw", textAlign: "center", color: th.ivory }}>
            <Asset src={IMG.cloudA} className="abs" style={{ right: "-9cqw", bottom: 0, height: "22cqw", width: "45cqw", objectFit: "contain", transform: "rotate(180deg)", opacity: 0.14 }} />
            <p className="rvx up" style={{ marginBottom: "4cqw", fontSize: f(3.3, 11.5), letterSpacing: ".3em" }}>{T.thanks}</p>
            <p className="rvx" style={{ lineHeight: 1.35, fontSize: f(5, 17), whiteSpace: "pre-line" }}>{W.closing || "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!"}</p>
            <p className="rvx it" style={{ marginTop: "4cqw", fontSize: f(5.1, 17) }}>{T.meet}</p>
            {thanksPhoto && (
              <figure className="frame rvx" style={{ position: "relative", marginTop: "8cqw", height: "91cqw", width: "100%", filter: "drop-shadow(4px 8px 6px rgba(0,0,0,.6))" }}>
                <div style={{ padding: "1.5cqw", background: "#e7d9be" }}>
                  <img src={thanksPhoto} alt="" loading="lazy" style={{ objectPosition: "50% 22%" }} />
                </div>
              </figure>
            )}
            <a href="#jsg-top" className="ln" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              style={{ marginTop: "7cqw", display: "inline-flex", alignItems: "center", minHeight: 44, fontSize: f(3.4, 13), borderColor: "#d8c5a6", color: "#ead8ba", fontStyle: "normal" }}>{T.top} ↑</a>
          </footer>
        </div>
      </main>

      {MUSIC && open && (
        <button type="button" className={`mus ${playing ? "on" : ""}`} onClick={toggleMusic} aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}>{playing ? "♪" : "▶"}</button>
      )}

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <div className="big" style={{ backgroundImage: `url(${PHOTOS[lb]})`, backgroundPosition: POS[lb] }} onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
        </div>
      )}

      {/* DIALOG */}
      {dlg !== null && (
        <div className="mo" onClick={() => setDlg(null)}>
          <div className="dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "wish" && (
              <>
                <h2>{T.wishes[0]} <em>{T.wishes[1]}</em></h2>
                <p className="sub">{T.wishIntro}</p>
                <label>{T.wishName}
                  <input value={wish.name} maxLength={150} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                </label>
                <label>{T.wishText}
                  <textarea rows={4} maxLength={1000} disabled={sending} value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                </label>
                {wishError && <p className="err" role="alert">{wishError}</p>}
                <div className="acts">
                  <button type="button" className="wand" onClick={suggest} disabled={sending} aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">🪄</button>
                  <button type="button" className="btn" onClick={sendWish} disabled={sending}>{sending ? "ĐANG GỬI..." : T.wishOpen}</button>
                </div>
              </>
            )}

            {dlg === "rsvp" && (rsvpDone ? (
              <>
                <h2>{T.thanks}</h2>
                <p className="sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                <div className="acts"><button type="button" className="btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            ) : (
              <>
                <h2>{T.rsvpTitle}</h2>
                <label>Họ và tên<input value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} /></label>
                <div className="rd">
                  {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                    <label key={v} className={rsvp.attend === v ? "on" : ""}>
                      <input type="radio" name="jsg-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
                    </label>
                  ))}
                </div>
                {rsvp.attend === "yes" && (
                  <label>Số người đi cùng
                    <select value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} người</option>)}
                    </select>
                  </label>
                )}
                <div className="acts"><button type="button" className="btn" onClick={sendRsvp}>{T.rsvpSend}</button></div>
              </>
            ))}

            {typeof dlg === "number" && W.gifts[dlg] && (
              <div style={{ textAlign: "center" }}>
                <h2>{T.gifts}</h2>
                <div className="seg">
                  {W.gifts.map((g, i) => <button key={i} type="button" className={dlg === i ? "on" : ""} onClick={() => setDlg(i)}>{g.who}</button>)}
                </div>
                <div className="qr">{W.gifts[dlg].qr ? <img src={W.gifts[dlg].qr} alt="Mã QR" /> : T.noQr}</div>
                <p style={{ fontWeight: 600 }}>{W.gifts[dlg].bank}</p>
                <p>{W.gifts[dlg].no}</p>
                <p style={{ fontSize: 14, opacity: 0.8 }}>{W.gifts[dlg].name}</p>
                <div className="acts"><button type="button" className="btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
