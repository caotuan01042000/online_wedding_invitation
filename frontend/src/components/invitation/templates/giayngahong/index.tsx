"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent, MouseEvent as ReactMouseEvent, RefObject } from "react";
import { Cormorant_Garamond, Great_Vibes, Lora } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toGiayNgaHong } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Font dự phòng (khi chưa copy font riêng vào public/giayngahong/font). Có đủ bộ ký tự tiếng Việt. */
const serif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-gn-serif" });
const script = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-gn-script" });
const body = Lora({ subsets: ["vietnamese", "latin"], style: ["normal", "italic"], variable: "--f-gn-text" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH NỀN + FONT TÙY CHỌN (đặt trong frontend/public/giayngahong/) ============
   Template chạy được hoàn toàn không cần file nào: nền giấy, hoa lá, cánh hoa đều vẽ bằng CSS/SVG.
   Muốn có nền giấy minh hoạ riêng cho từng khu vực, thả ảnh .webp (cùng tên) vào images/.
   Thiếu file nào thì khu vực đó tự dùng nền giấy CSS, trang không bị vỡ.
   images/hero.webp, invite.webp, family.webp, ceremony.webp, reception.webp, schedule.webp,
          album.webp, dress.webp, wishes.webp, rsvp.webp, gift.webp, thanks.webp
   font/body.woff2 (chữ thân bài), font/script.woff2 (chữ viết tay cho tên, tiêu đề lớn)
   Ảnh bìa: "hero" > "cover" > ảnh đầu tiên. Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/giayngahong/";
const ART_KEYS = ["hero", "invite", "family", "ceremony", "reception", "schedule", "album", "dress", "wishes", "rsvp", "gift", "thanks"];

// Mặc định theo mẫu Giấy Ngà Hồng. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#a2655a", deep: "#6b5246" };

const T = {
  eyebrow: "Cùng nhau đi hết một đời", salute: "Trân trọng kính mời", guestDefault: "Quý khách", greet: "Thân mời", open: "Mở thiệp",
  verse: "Hai tim chung một nhịp yêu\nQua bao năm tháng, càng nhiều nhớ thương\nHôm nay kết nghĩa uyên ương\nMời bạn chung bước, chung đường vui say.",
  famTitle: "Hai bên gia đình", famIntro: "Trân trọng báo tin\nlễ thành hôn của con chúng tôi",
  evTitle: "Thời gian và địa điểm", at: "Vào lúc", month: "Tháng", directions: "Chỉ đường",
  recTitle: "Thông tin tiệc cưới", recIntro: "Trân trọng kính mời bạn đến chung vui", recAt: "Tiệc mừng được tổ chức tại",
  guestArrival: "Đón khách", partyStart: "Khai tiệc", countdown: "Cùng đếm ngược", cdUnits: ["Ngày", "Giờ", "Phút", "Giây"],
  addCal: "Thêm vào lịch", mapTitle: "Bản đồ địa điểm tiệc cưới",
  schedule: "Lịch trình ngày cưới", album: "Album ảnh", more: "Xem thêm ảnh",
  dress: "Trang phục dự tiệc", dressMsg: "Một vài sắc màu gợi ý để ảnh cưới thêm hài hòa.\nBạn cứ chọn bộ đồ khiến mình thoải mái nhất nhé!",
  wishes: "Lời chúc yêu thương", wishEmpty: "Hãy là người đầu tiên gửi lời chúc\nđến hai bạn nhé!", wishOpen: "Gửi lời chúc",
  wishSub: "Một lời thương, gửi trăm năm", wishName: "Tên của bạn", wishText: "Lời chúc", wishSend: "Gửi lời chúc", wishSending: "Đang gửi...",
  wishSaved: "Cảm ơn bạn vì lời chúc yêu thương!", wishAi: "Gợi ý lời chúc",
  rsvpScript: "Hẹn ngày chung vui", rsvp: "Xác nhận tham dự", rsvpMsg: "Sự hiện diện của bạn là niềm hạnh phúc\ntrong ngày đặc biệt của chúng mình.", rsvpSend: "Gửi xác nhận",
  gifts: "Quà mừng hạnh phúc", giftsSub: "Cảm ơn tình cảm của mọi người dành cho chúng mình", giftDialog: "Quà mừng",
  thanks: "Lời cảm ơn", thanksScript: "Cảm ơn bạn", thanksMsg: "Cảm ơn bạn đã dành thời gian\nvà tình cảm cho chúng mình.\nHẹn gặp bạn trong ngày vui!", top: "Về đầu trang",
  close: "Đóng", noQr: "Chưa có ảnh QR", copy: "Sao chép", copied: "Đã chép",
  play: "Phát nhạc", pause: "Tạm dừng nhạc", hint: "Chạm để phát nhạc",
};
const SUGGEST = [
  "Chúc hai bạn luôn đồng hành, thương nhau dịu dàng như ngày đầu.",
  "Chúc mái ấm nhỏ luôn ngập tràn tiếng cười và những ngày bình yên.",
  "Trăm năm hạnh phúc, mãi yêu thương và đồng hành cùng nhau trên mọi chặng đường nhé!",
  "Chúc hai bạn bình an, vạn sự như ý, sớm có tin vui!",
];
// Gợi ý màu trang phục: chỉ hiện khi sections.dress === true
const DRESS: [string, string][] = [["#EADFD3", "Kem ngà"], ["#E8B3AB", "Hồng phấn"], ["#B96F6A", "Hồng đất"], ["#7A2A2E", "Đỏ rượu"], ["#B09479", "Nâu be"]];

// Bố cục album polaroid theo số ảnh (đơn vị %, r = độ nghiêng) và tỉ lệ khung
const LAYOUT: Record<number, { l: number; t: number; w: number; h: number; r: number }[]> = {
  1: [{ l: 4, t: 0, w: 92, h: 100, r: 0 }],
  2: [{ l: 2, t: 8, w: 50, h: 88, r: -3 }, { l: 48, t: 0, w: 50, h: 88, r: 3 }],
  3: [{ l: 4, t: 0, w: 92, h: 50, r: 0 }, { l: 2, t: 46, w: 47, h: 54, r: -3 }, { l: 51, t: 50, w: 47, h: 50, r: 3 }],
  4: [{ l: 4, t: 0, w: 92, h: 49, r: 0 }, { l: 1, t: 43, w: 47, h: 45, r: -4 }, { l: 52, t: 45, w: 46, h: 55, r: 3 }, { l: 6, t: 75, w: 49, h: 27, r: -3 }],
};
const RATIO: Record<number, number> = { 1: 1.5, 2: 1.02, 3: 0.95, 4: 0.9 };
const ALBUM_MAX = 4;

/* Cánh hoa rơi ở màn hình phong bì: vị trí cố định (không random) để tránh lệch SSR */
const FALL = [
  { left: 82.2, color: "#d98f86", size: 15, sway: 28, dur: 9.2, delay: 2.2 },
  { left: 94.3, color: "#fff4ee", size: 22, sway: 0.5, dur: 12.5, delay: 1 },
  { left: 92, color: "#e9aea4", size: 19, sway: -28, dur: 10.7, delay: 0.8 },
  { left: 29.1, color: "#d98f86", size: 16, sway: 30, dur: 12.6, delay: 2.4 },
  { left: 90.1, color: "#fff4ee", size: 17, sway: -13, dur: 12.7, delay: 1.3 },
  { left: 62, color: "#fff4ee", size: 16, sway: 5, dur: 10.9, delay: 0 },
  { left: 36.2, color: "#e9aea4", size: 20, sway: 24, dur: 9, delay: 0.9 },
  { left: 48.4, color: "#ffffff", size: 21, sway: 26, dur: 12.4, delay: 2.4 },
  { left: 5.2, color: "#e9aea4", size: 12, sway: -16, dur: 11.9, delay: 0.1 },
  { left: 78.9, color: "#fff4ee", size: 13, sway: 5, dur: 10.8, delay: 2.4 },
  { left: 18.5, color: "#ffffff", size: 18, sway: -11, dur: 8.9, delay: 0.5 },
  { left: 70.4, color: "#d98f86", size: 14, sway: 12, dur: 11.2, delay: 1.7 },
];
const BURST = ["#a2655a", "#d98f86", "#e9aea4", "#f6d3cc", "#fff8f0"];
const PETAL_PATH = "M12 1.5C6.5 7 4.6 12.5 12 22.5 19.4 12.5 17.5 7 12 1.5Z";
const PETAL_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9dcd6"/><stop offset="1" stop-color="#d98f86"/></linearGradient></defs><path d="${PETAL_PATH}" fill="url(#g)"/><path d="M12 5v14" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/></svg>`,
)}")`;
const TEX = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .32 0 0 0 0 .27 0 0 0 .075 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const CSS = `
@property --u{syntax:"<length>";inherits:true;initial-value:1px}
@font-face{font-family:"GN Serif";src:url(${B}font/body.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"GN Script";src:url(${B}font/script.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}

/* ===== NỀN TẢNG ===== */
.gn,.gn *,.gn *:before,.gn *:after{box-sizing:border-box}
.gn{--ink:#6b5246;--rose:#a2655a;--blush:#ebbab2;--blush-l:#f8e6e1;--paper:#faf6ef;--line:#cdb3a5;--gold:#c4a37b;
--u:1px;--btn:color-mix(in srgb,var(--rose) 90%,#fff);--tex:${TEX};
--f-serif:"GN Serif","Cormorant Garamond",var(--f-gn-serif),Georgia,serif;
--f-script:"GN Script","Great Vibes",var(--f-gn-script),cursive;
--f-text:"Lora",var(--f-gn-text),Georgia,serif;
min-height:100vh;background:#e9dfd5;color:var(--ink);font-family:var(--f-serif);font-variant-numeric:lining-nums;-webkit-font-smoothing:antialiased}
@supports not (color:color-mix(in srgb,red,red)){.gn{--btn:var(--rose)}}
:where(.gn) :where(button,input,textarea,select){font:inherit;color:inherit}
.gn :focus-visible{outline:2px solid var(--rose);outline-offset:3px}
.gn-card{container-type:inline-size;width:100%;max-width:600px;margin:0 auto;box-shadow:0 0 70px rgba(104,86,74,.12)}
.gn-root{--u:calc(min(100vw,600px) / 430);position:relative;overflow-x:clip;background:var(--paper);text-size-adjust:100%;-webkit-text-size-adjust:100%;
--t-h2:calc(21 * var(--u));--t-body:calc(17 * var(--u));--t-meta:max(12px,calc(14 * var(--u)));--t-small:max(11px,calc(12.5 * var(--u)))}
@supports (width:1cqw){.gn-root{--u:calc(100cqw / 430)}}
:where(.gn-root) :where(h1,h2,h3,h4,p,figure,ul,ol){margin:0;padding:0;font-weight:400}
:where(.gn-root) :where(ul,ol){list-style:none}
:where(.gn-root) :where(img){display:block;max-width:100%}
:where(.gn-root) :where(button,a){-webkit-tap-highlight-color:transparent;touch-action:manipulation}
:where(.gn-root) :where(a){color:inherit;text-decoration:none}

/* khu vực giấy: ảnh minh hoạ tuỳ chọn (--art) > hạt giấy > màu giấy */
.gn-sec{position:relative;isolation:isolate;overflow:hidden;text-align:center;padding:calc(58 * var(--u)) 7% calc(54 * var(--u));
background:var(--art,none) 0 0/100% 100% no-repeat,var(--tex),var(--paper)}
${ART_KEYS.map((k) => `.gn-s-${k}{--art:url(${B}images/${k}.webp)}`).join("\n")}
.gn-sec>h2{font:500 var(--t-h2)/1.4 var(--f-serif);letter-spacing:.14em;text-transform:uppercase;margin-bottom:calc(30 * var(--u))}
.gn-link{display:inline-flex;align-items:center;gap:calc(6 * var(--u));min-height:44px;font:500 var(--t-small)/1.4 var(--f-text);letter-spacing:.12em;text-transform:uppercase;color:var(--rose);border-bottom:1px solid color-mix(in srgb,var(--rose) 45%,transparent);padding:0;background:none;border-top:0;border-inline:0;cursor:pointer}
.gn-btn{min-height:46px;min-width:calc(210 * var(--u));border:0;border-radius:4px;background:var(--btn);color:#fff8ee;font:500 max(13px,calc(14 * var(--u)))/1.4 var(--f-serif);letter-spacing:.14em;text-transform:uppercase;padding:12px 26px;cursor:pointer;transition:transform .2s,box-shadow .2s;box-shadow:0 4px 14px color-mix(in srgb,var(--rose) 30%,transparent)}
.gn-btn:hover{transform:translateY(-1px)}.gn-btn:active{transform:scale(.98)}.gn-btn:disabled{opacity:.6;cursor:not-allowed}

/* ===== ẢNH BÌA ===== */
.gn-hero{padding:calc(64 * var(--u)) 0 calc(62 * var(--u))}
.gn-hero-sprig{position:absolute;z-index:-1;height:calc(250 * var(--u));width:auto;opacity:.5;pointer-events:none}
.gn-hero-sprig.a{left:-3%;bottom:-2%;rotate:8deg}.gn-hero-sprig.b{right:-4%;top:-2%;rotate:188deg}
.gn-eyebrow{font:400 var(--t-meta)/1.4 var(--f-text);letter-spacing:.2em}
.gn-fl{display:flex;align-items:center;justify-content:center;gap:calc(12 * var(--u));margin:calc(14 * var(--u)) 0 calc(14 * var(--u))}
.gn-fl i{width:calc(36 * var(--u));height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.gn-fl i:last-child{transform:scaleX(-1)}
.gn-fl b{width:6px;height:6px;rotate:45deg;background:var(--gold)}
.gn-names{font:400 calc(66 * var(--u))/1.1 var(--f-script);color:var(--rose)}
.gn-names span{display:block;white-space:nowrap}
.gn-names .g{transform:translateX(-9%)}.gn-names .b{transform:translateX(9%)}
.gn-names .and{font:italic 400 calc(22 * var(--u))/1.5 var(--f-serif);color:var(--ink)}
.gn-when{margin-top:calc(16 * var(--u));font:500 var(--t-body)/1.4 var(--f-serif);letter-spacing:.2em}
.gn-stage{position:relative;width:80%;margin:calc(42 * var(--u)) auto 0;aspect-ratio:4/5}
.gn-back{position:absolute;inset:0;background:linear-gradient(145deg,var(--blush-l),var(--blush));box-shadow:0 8px 24px rgba(107,82,70,.12)}
.gn-back.a{rotate:-5deg;translate:-2% 1.5%}
.gn-back.b{rotate:4deg;translate:2.5% 0;background:linear-gradient(145deg,#fff1ed,var(--blush-l))}
.gn-mat{position:absolute;inset:0;padding:4.5% 4.5% 14%;background:#fffdf9;box-shadow:0 14px 34px rgba(107,82,70,.2);rotate:-1deg}
.gn-mat img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.gn-tape{position:absolute;top:-2.5%;width:26%;height:5.5%;background:rgba(235,186,178,.62);box-shadow:0 1px 3px rgba(107,82,70,.15)}
.gn-tape.l{left:-5%;rotate:-38deg}.gn-tape.r{right:-5%;rotate:36deg}
.gn-cap{position:absolute;left:0;right:0;bottom:3.4%;font:400 calc(28 * var(--u))/1 var(--f-script);color:var(--rose)}
.gn-root.gn-entering .gn-heading{animation:gn-arrive 1.3s ease both}
.gn-root.gn-entering .gn-stage{animation:gn-arrive 1.6s ease .15s both}
@keyframes gn-arrive{0%{opacity:0;translate:0 calc(8 * var(--u))}to{opacity:1;translate:0 0}}

/* ===== LỜI MỜI ===== */
.gn-invite{padding:calc(60 * var(--u)) 9%}
.gn-sheet{position:relative;padding:calc(48 * var(--u)) 8% calc(46 * var(--u));background:#fffcf7;border:1px solid rgba(162,101,90,.18);box-shadow:0 10px 30px rgba(107,82,70,.1)}
.gn-sheet:before{content:"";position:absolute;inset:0;z-index:-1;background:var(--blush-l);border:1px solid rgba(162,101,90,.15);rotate:-2.2deg;translate:-1.5% 1.2%}
.gn-salute{font:400 var(--t-meta)/1.4 var(--f-text);letter-spacing:.22em;text-transform:uppercase}
.gn-guest{font:400 calc(66 * var(--u))/1.2 var(--f-script);color:var(--rose);margin-top:calc(12 * var(--u));overflow-wrap:anywhere;text-wrap:balance}
.gn-rule{display:block;width:calc(44 * var(--u));height:1px;background:var(--gold);margin:calc(16 * var(--u)) auto calc(20 * var(--u))}
.gn-verse{font:400 var(--t-body)/1.75 var(--f-serif);white-space:pre-line;overflow-wrap:anywhere}

/* ===== HAI BÊN GIA ĐÌNH ===== */
.gn-fam-top{margin-bottom:calc(26 * var(--u))}
.gn-hanh{font:400 calc(36 * var(--u))/1 serif;color:#cf8c81;margin:calc(-6 * var(--u)) 0 calc(12 * var(--u))}
.gn-fam-intro{font:400 var(--t-meta)/1.7 var(--f-text);white-space:pre-line}
.gn-fam-grid{display:grid;grid-template-columns:1fr 1fr}
.gn-fam-grid.one{grid-template-columns:1fr}
.gn-fam-side{padding:0 4%;min-width:0}
.gn-fam-side+.gn-fam-side{border-left:1px solid var(--line)}
.gn-fam-side h3{font:500 var(--t-meta)/1.4 var(--f-serif);letter-spacing:.16em;text-transform:uppercase;margin-bottom:calc(10 * var(--u))}
.gn-parent{display:block;font:500 var(--t-body)/1.65 var(--f-serif)}
.gn-home{font:400 var(--t-small)/1.55 var(--f-text);opacity:.85;margin-top:calc(6 * var(--u))}
.gn-kid{font:400 calc(42 * var(--u))/1.15 var(--f-script);color:var(--rose);margin-top:calc(20 * var(--u));overflow-wrap:anywhere}
.gn-rank{font:italic 400 var(--t-small)/1.6 var(--f-text);white-space:pre-line;opacity:.85}

/* ===== THỜI GIAN / ĐỊA ĐIỂM ===== */
.gn-ev{margin:0 auto;max-width:94%}
.gn-ev+.gn-ev{margin-top:calc(46 * var(--u))}
.gn-ev h3{font:400 calc(58 * var(--u))/1.15 var(--f-script);color:var(--rose);margin-bottom:calc(8 * var(--u))}
.gn-dow{font:500 var(--t-meta)/1.4 var(--f-serif);letter-spacing:.2em;text-transform:uppercase}
.gn-date{display:flex;align-items:center;justify-content:center;gap:calc(16 * var(--u));margin:calc(4 * var(--u)) 0}
.gn-date .d{font:500 calc(88 * var(--u))/1 var(--f-serif);color:var(--rose)}
.gn-date .m,.gn-date .y{font:500 var(--t-body)/1.3 var(--f-serif);letter-spacing:.08em;padding:calc(6 * var(--u)) 0;border-block:1px solid var(--line);white-space:nowrap}
.gn-time{font:500 calc(30 * var(--u))/1.2 var(--f-serif);color:var(--rose);margin-top:calc(4 * var(--u))}
.gn-lunar{font:italic 400 var(--t-small)/1.6 var(--f-text);margin-top:calc(8 * var(--u))}
.gn-venue{font:600 calc(22 * var(--u))/1.3 var(--f-serif);margin-top:calc(18 * var(--u))}
.gn-addr{font:400 var(--t-body)/1.5 var(--f-serif);margin:calc(6 * var(--u)) 0 calc(6 * var(--u));white-space:pre-line}
.gn-ev-side{font:500 var(--t-small)/1.4 var(--f-text);letter-spacing:.18em;text-transform:uppercase;margin-bottom:calc(2 * var(--u))}

/* ===== TIỆC CƯỚI ===== */
.gn-panel{margin:0 auto;max-width:94%}
.gn-panel>p.intro{font:400 var(--t-body)/1.5 var(--f-serif);margin-bottom:calc(6 * var(--u))}
.gn-extra{display:flex;justify-content:center;gap:calc(34 * var(--u));margin:calc(16 * var(--u)) 0 0}
.gn-extra p{display:flex;flex-direction:column;font:400 var(--t-meta)/1.4 var(--f-text);letter-spacing:.08em}
.gn-extra strong{font:500 calc(30 * var(--u))/1.2 var(--f-serif);color:var(--rose);letter-spacing:0}
.gn-hair{display:block;width:calc(48 * var(--u));height:1px;background:var(--rose);margin:calc(22 * var(--u)) auto calc(20 * var(--u))}
.gn-kicker{font:400 var(--t-small)/1.5 var(--f-text);letter-spacing:.12em}
.gn-panel h4{font:500 calc(25 * var(--u))/1.3 var(--f-serif);margin:calc(6 * var(--u)) 0 calc(8 * var(--u))}
.gn-cd{display:flex;justify-content:center;gap:calc(10 * var(--u));margin:calc(20 * var(--u)) 0 calc(8 * var(--u))}
.gn-cd div{min-width:calc(62 * var(--u));padding:calc(10 * var(--u)) calc(6 * var(--u));border:1px solid var(--line);background:rgba(255,253,249,.7);border-radius:calc(4 * var(--u))}
.gn-cd b{display:block;font:500 calc(30 * var(--u))/1.1 var(--f-serif);color:var(--rose)}
.gn-cd span{font:400 max(10px,calc(11 * var(--u)))/1.4 var(--f-text);letter-spacing:.1em;text-transform:uppercase}
.gn-cd-title{font:400 var(--t-small)/1.4 var(--f-text);letter-spacing:.12em;text-transform:uppercase;margin-top:calc(20 * var(--u))}
.gn-map{display:block;width:100%;height:calc(220 * var(--u));margin-top:calc(14 * var(--u));border:1px solid rgba(201,175,161,.6);border-radius:calc(12 * var(--u)) 0 0}

/* ===== LỊCH TRÌNH ===== */
.gn-schedule{padding-left:0;padding-right:0}
.gn-tl{position:relative}
.gn-tl:before{content:"";position:absolute;left:34.8%;top:calc(28 * var(--u));bottom:calc(28 * var(--u));width:1px;background:linear-gradient(transparent,var(--line) 10%,var(--line) 90%,transparent)}
.gn-tl li{display:grid;grid-template-columns:24% 14% 62%;align-items:center;min-height:calc(62 * var(--u));margin:0 10%;text-align:left;font:400 var(--t-body)/1.45 var(--f-serif)}
.gn-tl time{text-align:right;padding-right:12%;font:500 calc(21 * var(--u))/1.35 var(--f-serif);color:var(--rose)}
.gn-node{justify-self:center;width:calc(9 * var(--u));height:calc(9 * var(--u));border:1px solid var(--rose);border-radius:50%;background:var(--paper)}
.gn-tl li:last-child .gn-node{background:var(--rose);box-shadow:0 0 0 calc(4 * var(--u)) rgba(162,101,90,.18)}
.gn-tl li:last-child{font-weight:600}

/* ===== ALBUM ===== */
.gn-album{padding-left:0;padding-right:0}
.gn-album>h2{letter-spacing:.2em}
.gn-comp{position:relative;width:100%;aspect-ratio:var(--ar)}
.gn-shot{position:absolute;display:block;border:0;padding:0;background:#fffdf9;box-shadow:0 8px 22px rgba(107,82,70,.2);cursor:pointer;transition:translate .3s ease}
.gn-shot:hover{translate:0 calc(-4 * var(--u))}
.gn-shot img{position:absolute;left:4.5%;top:6%;width:91%;height:79%;object-fit:cover}
.gn-more{margin-top:calc(16 * var(--u))}

/* ===== TRANG PHỤC ===== */
.gn-dress-copy{padding:0 2%}
.gn-swatches{display:flex;flex-wrap:wrap;justify-content:center;row-gap:calc(14 * var(--u));margin-top:calc(6 * var(--u))}
.gn-swatches li{width:20%;display:flex;flex-direction:column;align-items:center;gap:calc(8 * var(--u));font:400 var(--t-small)/1.4 var(--f-text)}
.gn-blob{display:block;width:calc(58 * var(--u));height:calc(58 * var(--u));background:var(--c);border-radius:58% 42% 55% 45% / 48% 56% 44% 52%;box-shadow:inset 0 0 0 calc(6 * var(--u)) rgba(255,249,239,.22),0 3px 8px rgba(107,82,70,.14)}
.gn-swatches li:nth-child(2) .gn-blob{rotate:37deg}.gn-swatches li:nth-child(3) .gn-blob{rotate:111deg}
.gn-swatches li:nth-child(4) .gn-blob{rotate:203deg}.gn-swatches li:nth-child(5) .gn-blob{rotate:282deg}
.gn-dress-note{margin-top:calc(22 * var(--u));font:400 var(--t-meta)/1.7 var(--f-text);white-space:pre-line}

/* ===== LỜI CHÚC ===== */
.gn-wish-saved{margin-bottom:calc(14 * var(--u));font:400 var(--t-meta)/1.5 var(--f-text);color:var(--rose)}
.gn-wishes-list{max-height:calc(440 * var(--u));overflow-y:auto;margin:0 0 calc(26 * var(--u)) 6%;padding-right:calc(8 * var(--u));text-align:left;scrollbar-width:thin;scrollbar-color:rgba(162,101,90,.35) transparent}
.gn-wish{padding:0 0 calc(16 * var(--u)) calc(14 * var(--u));margin-bottom:calc(18 * var(--u));border-left:2px solid var(--blush);position:relative}
.gn-wish p{font:400 calc(16.5 * var(--u))/1.55 var(--f-serif);overflow-wrap:anywhere;white-space:pre-line}
.gn-wish cite{display:block;text-align:right;font:400 calc(30 * var(--u))/1.3 var(--f-script);color:var(--rose);margin-top:calc(4 * var(--u));overflow-wrap:anywhere}
.gn-empty{text-align:center;font:italic 400 var(--t-body)/1.6 var(--f-serif);opacity:.75;white-space:pre-line}

/* ===== XÁC NHẬN + QUÀ + CẢM ƠN ===== */
.gn-rsvp{min-height:calc(480 * var(--u));padding-bottom:calc(64 * var(--u))}
.gn-rsvp-script{font:400 calc(46 * var(--u))/1.3 var(--f-script);color:var(--rose);margin-bottom:calc(10 * var(--u))}
.gn-rsvp-intro{font:400 var(--t-body)/1.65 var(--f-serif);margin-bottom:calc(26 * var(--u));white-space:pre-line}
.gn-gift{background-color:#fffcf8}
.gn-gift-sub{font:400 var(--t-meta)/1.6 var(--f-text);margin:calc(-14 * var(--u)) 0 calc(18 * var(--u))}
.gn-gift-btn{display:inline-block;border:0;background:none;padding:calc(10 * var(--u));cursor:pointer}
.gn-gift-btn svg{width:calc(170 * var(--u));height:auto;filter:drop-shadow(0 8px 14px rgba(107,82,70,.18))}
.gn-thanks{padding-bottom:calc(46 * var(--u))}
.gn-thanks-script{font:400 calc(70 * var(--u))/1.3 var(--f-script);color:var(--rose);margin-bottom:calc(12 * var(--u))}
.gn-thanks-msg{font:400 var(--t-body)/1.6 var(--f-serif);white-space:pre-line}
.gn-top{margin-top:calc(34 * var(--u));min-height:44px;border:0;background:none;cursor:pointer;font:400 var(--t-small)/1.4 var(--f-text);letter-spacing:.1em;color:#967c6b}

/* ===== HIỆU ỨNG XUẤT HIỆN KHI CUỘN ===== */
.gn-root [data-gn-reveal].gn-pending{opacity:0;translate:0 calc(12 * var(--u));filter:blur(calc(3 * var(--u)));
transition:opacity 1.15s cubic-bezier(.2,.55,.25,1) var(--d,0ms),translate 1.3s cubic-bezier(.2,.65,.25,1) var(--d,0ms),filter 1.2s ease var(--d,0ms)}
.gn-root [data-gn-reveal=ink].gn-pending{translate:0 calc(7 * var(--u));filter:blur(calc(3.5 * var(--u)))}
.gn-root [data-gn-reveal=paper].gn-pending{translate:0 calc(18 * var(--u));filter:none}
.gn-root [data-gn-reveal=photo].gn-pending{translate:0 calc(18 * var(--u));filter:blur(1px);clip-path:inset(0 0 12% 0);
transition:opacity 1.4s ease var(--d,0ms),translate 1.65s cubic-bezier(.2,.65,.25,1) var(--d,0ms),filter 1.3s ease var(--d,0ms),clip-path 1.7s cubic-bezier(.2,.6,.25,1) var(--d,0ms)}
.gn-root [data-gn-reveal].gn-pending.gn-in{opacity:1;translate:0 0;filter:blur(0)}
.gn-root [data-gn-reveal=photo].gn-pending.gn-in{clip-path:inset(calc(-15 * var(--u)))}
@media(prefers-reduced-motion:reduce){.gn-root [data-gn-reveal].gn-pending{opacity:1;translate:none;filter:none;clip-path:none;transition:none}.gn-root.gn-entering :is(.gn-heading,.gn-stage){animation:none}}

/* ===== CÁNH HOA KHI CHẠM ===== */
.gn-petals{position:fixed;inset:0;z-index:100;overflow:hidden;pointer-events:none;contain:strict}
.gn-petal{position:absolute;display:block;background:${PETAL_URI} center/contain no-repeat;pointer-events:none;-webkit-user-select:none;user-select:none;filter:blur(.4px)}
@media(prefers-reduced-motion:reduce){.gn-petals{display:none}}

/* ===== PHONG BÌ (màn hình mở thiệp) ===== */
.gn-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(to bottom right,#f5e1dc,#efd5cf,#e2bcb3);font-family:var(--f-text);font-variant-numeric:lining-nums}
.gn-intro.busy{pointer-events:none}
.gn-intro :focus-visible{outline-color:#fff}
.gn-fall{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.gn-fall>div{position:absolute;top:-30px}
.gn-burst{position:absolute;inset:0;z-index:100;pointer-events:none}
.gn-burst>div{position:absolute;left:50%;top:50%}
.gn-env{position:relative;z-index:10}
.gn-env.away{animation:gn-away .8s ease-in forwards}
.gn-env-in{position:relative;width:min(320px,88vw)}
@media(min-width:768px){.gn-env-in{width:480px}}
.gn-env-card{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.18),0 0 40px rgba(162,101,90,.15)}
.gn-env-bg{position:absolute;inset:0;overflow:hidden;border-radius:8px;background:var(--tex),#fbf7f1;border:1px solid rgba(162,101,90,.15)}
.gn-env-bg .glow{position:absolute;inset:0;background:radial-gradient(ellipse at center top,rgba(162,101,90,.2) 0%,transparent 70%);opacity:0;transition:opacity .3s}
.gn-env-bg.on .glow{opacity:1}
.gn-sprig{position:absolute;width:auto;pointer-events:none}
.gn-sprig.s1{left:-4px;top:70px;height:210px;rotate:-10deg;transform-origin:0 0}
.gn-sprig.s2{right:-4px;bottom:4px;height:190px;rotate:170deg;transform-origin:100% 100%}
.gn-fly{position:absolute;inset:0;z-index:20;pointer-events:none}
.gn-fly .gn-sprig{animation:gn-fly 1.2s ease-in forwards}
.gn-flap{position:absolute;left:0;right:0;top:0;height:108px;z-index:5;transform-origin:50% 0;background:linear-gradient(#f1dcd4,#e8c8bf);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 4px 4px rgba(107,82,70,.25));border-radius:8px 8px 0 0}
.gn-flap.open{animation:gn-flap .5s ease-in forwards}
.gn-seal{position:absolute;left:50%;top:100px;z-index:30;display:flex;align-items:center;justify-content:center;gap:1px;width:58px;height:58px;border-radius:50%;transform:translate(-50%,-50%);color:#fff8f0;font:italic 600 17px/1 var(--f-serif);background:radial-gradient(circle at 30% 30%,#c4897c,#8e5a4f);--shadow-color:rgba(162,101,90,.5);box-shadow:0 4px 20px rgba(162,101,90,.5),inset 0 2px 4px rgba(255,255,255,.3);animation:gn-seal-pulse 2s ease-in-out infinite}
.gn-seal i{font-size:11px;opacity:.8}
.gn-seal.break{animation:gn-seal-break .5s cubic-bezier(.4,0,.2,1) forwards}
.gn-seal-ring{position:absolute;left:50%;top:100px;z-index:29;width:58px;height:58px;border-radius:50%;border:3px solid var(--rose);transform:translate(-50%,-50%);pointer-events:none;animation:gn-seal-ring .6s ease-out forwards}
.gn-env-body{position:relative;z-index:10;padding:138px 24px 46px;text-align:center;color:rgba(107,82,70,.92)}
.gn-env-names{display:flex;flex-direction:column;align-items:center;margin-bottom:10px;font:400 44px/1.1 var(--f-script);color:var(--rose)}
.gn-env-names span{display:block;width:100%;text-align:center;overflow-wrap:anywhere}
.gn-env-names .amp{font:italic 400 20px/1.6 var(--f-serif);color:var(--ink)}
.gn-env-date{margin-bottom:18px;font:500 18px/1.4 var(--f-serif);letter-spacing:.12em}
.gn-env-greet{max-width:300px;margin:0 auto 24px}
.gn-env-greet p{margin:0 0 8px;font-size:16px}
.gn-env-greet h2{display:inline-block;max-width:100%;margin:0;padding:9px 20px;border-radius:12px;background:rgba(162,101,90,.1);border:1px solid rgba(162,101,90,.28);font:600 19px/1.3 var(--f-text);color:var(--rose);overflow-wrap:anywhere}
.gn-open{position:relative;display:flex;align-items:center;justify-content:center;width:fit-content;margin:0 auto;padding:10px 32px;overflow:hidden;border:0;border-radius:999px;background:var(--rose);color:#fff8f0;font:600 17px/1.4 var(--f-text);cursor:pointer;box-shadow:0 4px 14px rgba(162,101,90,.35);-webkit-user-select:none;user-select:none}
.gn-open:disabled{cursor:not-allowed}
.gn-open i{position:absolute;top:0;height:100%;width:32px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:gn-shine 3s ease-in-out infinite;pointer-events:none}
@keyframes gn-ambient-fall{0%{transform:translateY(-8vh) translate(0) rotate(0);opacity:0}10%{opacity:.5}50%{transform:translateY(48vh) translate(var(--sway,20px)) rotate(180deg);opacity:.6}92%{opacity:.45}to{transform:translateY(105vh) translate(0) rotate(360deg);opacity:0}}
@keyframes gn-seal-pulse{0%,to{transform:translate(-50%,-50%) scale(1);box-shadow:0 4px 20px var(--shadow-color)}50%{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 6px 35px var(--shadow-color)}}
@keyframes gn-shine{0%{left:-100%}50%,to{left:100%}}
@keyframes gn-seal-break{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1;filter:brightness(1)}30%{transform:translate(-50%,-50%) scale(1.15) rotate(5deg);opacity:.9;filter:brightness(1.3)}60%{transform:translate(-50%,-50%) scale(1.05) rotate(-3deg);opacity:.5;filter:brightness(1.5)}to{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}}
@keyframes gn-seal-ring{0%{transform:translate(-50%,-50%) scale(.8);opacity:.8}to{transform:translate(-50%,-50%) scale(2.5);opacity:0}}
@keyframes gn-flap{0%{transform:perspective(700px) rotateX(0);opacity:1}to{transform:perspective(700px) rotateX(-170deg);opacity:0}}
@keyframes gn-particle{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(var(--rs,15deg))}to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6) rotate(var(--re,180deg))}}
@keyframes gn-away{0%{transform:translateY(0) rotate(0);opacity:1}15%{transform:translateY(10px) rotate(.5deg);opacity:1}to{transform:translateY(-120vh) rotate(-2deg);opacity:0}}
@keyframes gn-fly{0%{transform:scale(1);filter:blur(0);opacity:.9}40%{transform:scale(1.6);filter:blur(2px);opacity:.5}to{transform:scale(3);filter:blur(10px);opacity:0}}
@media(prefers-reduced-motion:reduce){.gn-intro *{animation-duration:.01ms!important}}

/* ===== NHẠC ===== */
.gn-music{position:fixed;right:16px;bottom:56px;z-index:40}
.gn-music button{position:relative;display:block;width:48px;height:48px;border:0;border-radius:50%;padding:0;cursor:pointer;background:none;box-shadow:0 10px 15px -3px rgba(0,0,0,.25);transition:transform .2s}
.gn-music button:hover{transform:scale(1.1)}.gn-music button:active{transform:scale(.95)}
.gn-music .disc{position:absolute;inset:0;border-radius:50%;background:linear-gradient(to right bottom,color-mix(in srgb,var(--rose) 80%,transparent),var(--rose),color-mix(in srgb,var(--rose) 87%,transparent))}
.gn-music .disc:before{content:"";position:absolute;inset:4px;border-radius:50%;border:1px solid rgba(255,255,255,.2)}
.gn-music .disc:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(to top right,rgba(255,255,255,.3),transparent 60%)}
.gn-music .ico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff}
.gn-music .eq{display:flex;align-items:flex-end;gap:2px;height:16px}
.gn-music .eq i{display:block;width:4px;border-radius:999px;background:#fff}
.gn-music .ping{position:absolute;inset:0;border-radius:50%;background:var(--rose);opacity:.6;pointer-events:none}
.gn-music .tip{position:absolute;right:0;bottom:56px;white-space:nowrap;border-radius:8px;padding:8px 12px;background:var(--rose);color:#fff;font:500 14px/1.4 var(--f-text);box-shadow:0 10px 15px -3px rgba(0,0,0,.25)}
.gn-music .tip:after{content:"";position:absolute;right:16px;bottom:-8px;border:6px solid transparent;border-top:8px solid var(--rose);border-bottom:0}
.gn-spin{animation:gn-spin 3s linear infinite}.gn-bounce{animation:gn-bounce 2s ease-in-out infinite}.gn-ping{animation:gn-ping 1.5s cubic-bezier(0,0,.2,1) infinite}
.gn-eq1{animation:gn-dance .4s ease-in-out infinite}.gn-eq2{animation:gn-dance .4s ease-in-out .1s infinite}.gn-eq3{animation:gn-dance .4s ease-in-out .2s infinite}.gn-eq4{animation:gn-dance .4s ease-in-out .3s infinite}
@keyframes gn-spin{to{transform:rotate(360deg)}}
@keyframes gn-bounce{0%,to{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes gn-ping{0%{transform:scale(1);opacity:.6}75%,to{transform:scale(1.8);opacity:0}}
@keyframes gn-dance{0%,to{height:20%}50%{height:100%}}

/* ===== HỘP THOẠI + LIGHTBOX ===== */
.gn-mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(53,41,33,.72);backdrop-filter:blur(4px)}
.gn-dlg{position:relative;width:min(92vw,430px);max-height:90svh;overflow:auto;border-radius:6px;padding:38px 24px 24px;background:#faf5ed;color:var(--ink);font-family:var(--f-text);box-shadow:0 20px 60px rgba(0,0,0,.45)}
.gn-dlg-x{position:absolute;right:4px;top:2px;width:44px;height:44px;border:0;background:none;font:28px/1 Georgia,serif;cursor:pointer}
.gn-dlg h2{margin:0;text-align:center;font:500 20px/1.4 var(--f-serif);letter-spacing:.12em;text-transform:uppercase}
.gn-dlg .sub{margin:10px 0 20px;text-align:center;font:400 32px/1.3 var(--f-script);color:var(--rose)}
.gn-dlg .msg{margin:12px 0 18px;text-align:center;font-size:15px;line-height:1.7;color:var(--ink)}
.gn-form{display:grid;gap:16px;font-size:15px;line-height:1.5}
.gn-form label{display:grid;gap:6px}
.gn-form :is(input[type=text],textarea,select){display:block;width:100%;min-height:44px;padding:11px;border:1px solid #bfa99b;border-radius:3px;background:#fffaf5;color:var(--ink);font-size:16px}
.gn-form textarea{min-height:110px;resize:vertical}
.gn-form :is(input,textarea,select):focus{outline:0;border-color:var(--rose);box-shadow:0 0 0 3px rgba(162,101,90,.18)}
.gn-form .row{display:flex;align-items:center;gap:12px}
.gn-form .row .gn-btn{flex:1;min-width:0}
.gn-wand{flex:none;min-height:46px;padding:0 12px;border:1px solid var(--btn);border-radius:4px;background:none;font-size:16px;cursor:pointer;transition:transform .2s}
.gn-wand:hover{transform:scale(1.06)}
.gn-err{margin:0;font-size:14px;color:#97514b}
.gn-seg{display:flex;gap:10px;margin-bottom:16px}
.gn-seg button{flex:1;min-height:42px;border:1px solid var(--rose);border-radius:4px;background:none;color:var(--rose);cursor:pointer}
.gn-seg button.on{background:var(--rose);color:#fff}
.gn-rd{display:flex;gap:10px}
.gn-rd label{flex:1;display:block;padding:10px 4px;border:1px solid var(--rose);border-radius:4px;text-align:center;cursor:pointer;color:var(--rose)}
.gn-rd label.on{background:var(--rose);color:#fff}
.gn-rd input{position:absolute;opacity:0;width:0;height:0}
.gn-qr{display:flex;align-items:center;justify-content:center;width:200px;height:200px;margin:0 auto 16px;padding:10px;border:1px dashed var(--rose);border-radius:8px;font-size:13px;color:#888;text-align:center}
.gn-qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.gn-bank{text-align:center;line-height:1.7}
.gn-bank b{display:block;font:600 17px/1.5 var(--f-serif);color:var(--rose)}
.gn-bank .no{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:600;letter-spacing:.04em}
.gn-bank .no button{border:1px solid var(--rose);border-radius:999px;padding:2px 12px;background:none;color:var(--rose);font-size:12px;cursor:pointer}
.gn-acts{display:flex;justify-content:center;margin-top:20px}
.gn-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(0,0,0,.92)}
.gn-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.gn-lb button{border:0;background:none;padding:8px;color:#fff;font-size:38px;line-height:1;cursor:pointer}
.gn-lb .x{position:absolute;right:12px;top:8px}
.gn-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font:14px var(--f-text)}
`;

const css = (v: Record<string, string | number>) => v as CSSProperties;
const pad2 = (n: number) => String(n).padStart(2, "0");
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const dtNum = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
function parts(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return {
    d,
    y: dtNum(d, { year: "numeric" }),
    m: dtNum(d, { month: "numeric" }),
    day: dtNum(d, { day: "numeric" }),
    weekday: new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d),
  };
}
const paren = (s: string) => {
  const t = s.trim();
  return t ? (/^\([\s\S]*\)$/.test(t) ? t : `(${t})`) : "";
};
// play() có thể trả về undefined (trình duyệt cũ) hoặc reject (bị chặn autoplay): luôn xử lý như Promise
const tryPlay = (el: HTMLAudioElement) => {
  try { return Promise.resolve(el.play()); } catch { return Promise.reject(new Error("play blocked")); }
};
const mapsSearch = (q: string) => (q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "");

// Âm "ting" khi mở thiệp (WebAudio, không cần file mp3)
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine";
      const st = t0 + 0.1 * i;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.012, 0.035 - 0.005 * i), st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, st + 1.8);
      o.start(st); o.stop(st + 1.8);
    });
  } catch { /* trình duyệt chặn âm thanh thì bỏ qua */ }
}

function makeBurst() {
  return Array.from({ length: 30 }, (_, i) => {
    const a = (2 * Math.PI * i) / 30 + (Math.random() - 0.5) * 0.4;
    const r = 25 + 60 * Math.random();
    return {
      id: i, color: BURST[Math.floor(Math.random() * BURST.length)], size: 10 + 16 * Math.random(),
      dx: Math.cos(a) * r * 5, dy: Math.sin(a) * r * 5,
      rs: (Math.random() - 0.5) * 30, re: (Math.random() - 0.5) * 360, delay: 0.15 * Math.random(),
    };
  });
}

function Petal({ fill }: { fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill={fill ?? "currentColor"} aria-hidden>
      <path d={PETAL_PATH} />
    </svg>
  );
}

// Nhành hoa vẽ bằng SVG (thay cho ảnh hoa), dùng ở phong bì và ảnh bìa
function Sprig({ className }: { className?: string }) {
  const leaves: [number, number, number][] = [[56, 168, -1], [62, 140, 1], [55, 112, -1], [60, 84, 1], [53, 56, -1], [56, 30, 1]];
  const blossoms: [number, number, number][] = [[42, 72, 10], [74, 122, 12], [38, 152, 9]];
  return (
    <svg className={className} viewBox="0 0 120 220" fill="none" aria-hidden>
      <path d="M60 218C58 160 64 100 52 8" stroke="#8f9b77" strokeWidth="1.6" strokeLinecap="round" />
      {leaves.map(([x, y, s], i) => (
        <ellipse key={i} cx={x + s * 10} cy={y} rx="4.6" ry="13" transform={`rotate(${s * 58} ${x + s * 10} ${y})`} fill="#a9b48f" fillOpacity=".78" />
      ))}
      {blossoms.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-s * 0.9} rx={s * 0.62} ry={s} transform={`rotate(${a})`} fill={i % 2 ? "#f1c9c2" : "#e8aaa0"} fillOpacity=".92" />
          ))}
          <circle r={s * 0.28} fill="#d9a85f" />
        </g>
      ))}
    </svg>
  );
}

// Hiệu ứng xuất hiện khi cuộn tới: chỉ áp cho phần tử đang nằm dưới màn hình lúc mở thiệp
const REVEAL: [string, "ink" | "copy" | "paper" | "photo", number][] = [
  [".gn-sec > h2, .gn-rsvp-script", "ink", 90],
  [".gn-sheet > *", "ink", 90],
  [".gn-fam-top > *, .gn-fam-side", "copy", 130],
  [".gn-s-ceremony .gn-ev", "paper", 120],
  [".gn-panel", "paper", 0],
  [".gn-tl li", "copy", 90],
  [".gn-shot", "photo", 140],
  [".gn-more", "ink", 0],
  [".gn-swatches li, .gn-dress-note", "copy", 80],
  [".gn-wishes-list, .gn-wish-open", "copy", 80],
  [".gn-rsvp-intro", "ink", 0],
  [".gn-rsvp-open", "copy", 100],
  [".gn-gift-body", "paper", 0],
  [".gn-thanks-script, .gn-thanks-msg", "ink", 100],
];
function useReveal(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled || reduced()) return;
    const seen = new Set<Element>();
    const pending: HTMLElement[] = [];
    for (const [sel, kind, step] of REVEAL) {
      root.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
        if (seen.has(el)) return;
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.bottom <= 0 || (r.top < window.innerHeight && r.bottom > 0)) return; // đã nhìn thấy / đã cuộn qua
        el.dataset.gnReveal = kind;
        el.style.setProperty("--d", `${Math.min((i % 5) * step, 360)}ms`);
        el.classList.add("gn-pending");
        pending.push(el);
      });
    }
    const io = new IntersectionObserver(
      (list) => list.forEach((it) => { if (it.isIntersecting) { it.target.classList.add("gn-in"); io.unobserve(it.target); } }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    pending.forEach((el) => io.observe(el));
    const onFocus = (e: FocusEvent) => (e.target as HTMLElement).closest?.("[data-gn-reveal]")?.classList.add("gn-in");
    root.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      root.removeEventListener("focusin", onFocus);
      pending.forEach((el) => { el.classList.remove("gn-pending", "gn-in"); delete el.dataset.gnReveal; el.style.removeProperty("--d"); });
    };
  }, [ref, enabled]);
}

// Ảnh bìa + tên trượt vào nhẹ ngay sau khi mở thiệp
function useEntering(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || reduced()) return;
    el.classList.add("gn-entering");
    const id = window.setTimeout(() => el.classList.remove("gn-entering"), 2500);
    return () => { window.clearTimeout(id); el.classList.remove("gn-entering"); };
  }, [ref, enabled]);
}

// Chạm vào thiệp -> vài cánh hoa rơi theo quỹ đạo lả lướt
function usePetals(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled || reduced() || typeof Element.prototype.animate !== "function") return;
    const live = new Map<HTMLElement, Animation>();
    let layer: HTMLDivElement | null = null;
    let last = -Infinity;
    const drop = (el: HTMLElement) => { live.get(el)?.cancel(); live.delete(el); el.remove(); };
    const spawn = (x: number, y: number, n: number) => {
      if (!layer) {
        layer = document.createElement("div");
        layer.className = "gn-petals";
        layer.setAttribute("aria-hidden", "true");
        document.body.appendChild(layer);
      }
      for (let k = 0; k < n; k++) {
        if (live.size >= 60) drop(live.keys().next().value as HTMLElement);
        const el = document.createElement("span");
        const size = rnd(14, 28);
        el.className = "gn-petal";
        Object.assign(el.style, { left: `${x + rnd(-14, 14)}px`, top: `${y + rnd(0, 8)}px`, width: `${size}px`, height: `${size}px` });
        layer.appendChild(el);
        const dur = rnd(3.2, 4.6), vx = rnd(-22, 22), fall = rnd(24, 58), acc = rnd(10, 22);
        const spin = rnd(-0.7, 0.7), ph = rnd(0, 6.28), r0 = rnd(0, 6.28), amp = rnd(4, 13), fq = rnd(1.1, 2.9);
        const frames = Array.from({ length: 41 }, (_, i) => {
          const t = (i / 40) * dur;
          const dx = (vx * (1 - Math.exp(-0.45 * t))) / 0.45 + Math.sin(t * fq + ph) * amp;
          const dy = fall * t + 0.5 * acc * t * t;
          const fade = Math.min(1, t / 0.12) * Math.min(1, (dur - t) / 1.1);
          return {
            offset: i / 40,
            opacity: Math.max(0, Math.min(1, fade * 0.62)),
            transform: `translate3d(calc(-50% + ${dx}px), calc(-50% + ${dy}px), 0) rotate(${r0 + spin * t}rad) scaleX(${0.55 + Math.abs(Math.cos(t * fq + ph)) * 0.45})`,
          };
        });
        const anim = el.animate(frames, { duration: dur * 1000, fill: "both", easing: "linear" });
        live.set(el, anim);
        anim.finished.then(() => drop(el), () => drop(el));
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.isPrimary === false || e.button > 0) return;
      const t = e.target;
      if (!(t instanceof Element) || !root.contains(t) || t.closest("input, textarea, select, [contenteditable], iframe")) return;
      const now = performance.now();
      if (now - last < 150) return;
      last = now;
      spawn(e.clientX, e.clientY, 5);
    };
    const onHide = () => { if (document.hidden) Array.from(live.keys()).forEach(drop); };
    document.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("pointerdown", onDown, { capture: true });
      document.removeEventListener("visibilitychange", onHide);
      Array.from(live.keys()).forEach(drop);
      layer?.remove();
    };
  }, [ref, enabled]);
}

// Tên khách mời lấy từ đường dẫn: ?to=Anh%20Minh
function useGuestName() {
  const [name, setName] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = (q.get("to") ?? q.get("guest") ?? q.get("khach") ?? "").trim().slice(0, 60);
    if (v) setName(v);
  }, []);
  return name;
}

type W = ReturnType<typeof toGiayNgaHong>;
type Burst = ReturnType<typeof makeBurst>;

function Intro({ W, dateText, guest, phase, burst, onOpen }: { W: W; dateText: string; guest: string; phase: "idle" | "opening" | "away"; burst: Burst; onOpen: () => void }) {
  const busy = phase !== "idle";
  return (
    <div className={`gn-intro${busy ? " busy" : ""}`}>
      {phase === "idle" && (
        <div className="gn-fall" aria-hidden>
          {FALL.map((x, i) => (
            <div key={i} style={css({ left: `${x.left}%`, color: x.color, fontSize: x.size, "--sway": `${x.sway}px`, animation: `gn-ambient-fall ${x.dur}s ease-in-out ${x.delay}s infinite` })}>
              <Petal />
            </div>
          ))}
        </div>
      )}
      {burst.length > 0 && (
        <div className="gn-burst" aria-hidden>
          {burst.map((b) => (
            <div key={b.id} style={css({ color: b.color, fontSize: b.size, textShadow: `0 0 10px ${b.color}`, "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, "--rs": `${b.rs}deg`, "--re": `${b.re}deg`, animation: `gn-particle 1.4s cubic-bezier(.25,.46,.45,.94) ${b.delay}s forwards` })}>
              <Petal />
            </div>
          ))}
        </div>
      )}
      <div className={`gn-env${phase === "away" ? " away" : ""}`}>
        <div className="gn-env-in">
          <div className={`gn-seal${busy ? " break" : ""}`} aria-hidden><span>{W.initials[0]}</span><i>&amp;</i><span>{W.initials[1]}</span></div>
          {busy && <div className="gn-seal-ring" aria-hidden />}
          <div className="gn-env-card">
            <div className={`gn-env-bg${busy ? " on" : ""}`}>
              <Sprig className="gn-sprig s1" />
              <Sprig className="gn-sprig s2" />
              <div className="glow" />
            </div>
            <div className={`gn-flap${busy ? " open" : ""}`} aria-hidden />
            <div className="gn-env-body">
              <div className="gn-env-names">
                <span>{W.groom.short}</span>
                <span className="amp">&amp;</span>
                <span>{W.bride.short}</span>
              </div>
              {dateText && <div className="gn-env-date">{dateText}</div>}
              <div className="gn-env-greet">
                <p>{T.greet}</p>
                <h2>{guest || T.guestDefault}</h2>
              </div>
              <button type="button" className="gn-open" onClick={onOpen} disabled={busy} aria-busy={busy}>
                <span>{T.open}</span><i aria-hidden />
              </button>
            </div>
          </div>
          {busy && (
            <div className="gn-fly" aria-hidden>
              <Sprig className="gn-sprig s1" />
              <Sprig className="gn-sprig s2" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type EvData = W["ceremony"];
function EventCard({ ev, lunar, mapHref, showMap }: { ev: EvData; lunar: string; mapHref: string; showMap: boolean }) {
  const p = parts(ev.at);
  if (!p) return null;
  return (
    <article className="gn-ev">
      <h3>{ev.label}</h3>
      <p className="gn-dow">{p.weekday}</p>
      <div className="gn-date">
        <span className="m">{T.month} {p.m}</span>
        <span className="d">{pad2(p.day)}</span>
        <span className="y">{p.y}</span>
      </div>
      {ev.time && <p className="gn-time">{T.at} {ev.time}</p>}
      {lunar && <p className="gn-lunar">{paren(lunar)}</p>}
      {ev.place && <p className="gn-venue">{ev.place}</p>}
      {ev.address && <p className="gn-addr">{ev.address}</p>}
      {showMap && mapHref && <a className="gn-link" href={mapHref} target="_blank" rel="noopener noreferrer"><Pin />{T.directions}</a>}
    </article>
  );
}

function Pin() {
  return <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6" /></svg>;
}

export default function GiayNgaHongTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toGiayNgaHong(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => (p.pos && p.pos !== "center" ? p.pos : "50% 25%"));
  const MAIN = data.media.hero_url ?? data.media.cover_url ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";
  const showDress = data.sections["dress"] === true; // mặc định tắt, bật khi thiệp có sections.dress = true

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "opening" | "away">("idle");
  const [burst, setBurst] = useState<Burst>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "rsvp" | "gift" | "wish">(null);
  const [giftIdx, setGiftIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [saved, setSaved] = useState(0);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const hasAutoScrolled = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const guest = useGuestName();
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  useReveal(root, open);
  useEntering(root, open);
  usePetals(root, open);

  const main = useMemo(() => parts(W.date), [W.date]);
  const party = useMemo(() => parts(W.party.at), [W.party.at]);
  const dateText = main ? `${main.day} tháng ${main.m}, ${main.y}` : "";
  const partyPlace = [W.party.place, W.party.address].filter(Boolean).join(", ");
  const partyMap = W.mapUrl || mapsSearch(partyPlace);
  const embedUrl = partyPlace ? `https://www.google.com/maps?q=${encodeURIComponent(partyPlace)}&output=embed` : "";
  const showMap = on("map");
  const showCeremony = !!parts(W.ceremony.at) && (!!W.ceremony.place || W.ceremony.at !== W.party.at);
  const showParty = !!party && !!(W.party.place || W.party.address || W.party.time);
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()));
  const GAL = PHOTOS;
  const shots = GAL.slice(0, ALBUM_MAX);
  const lay = LAYOUT[Math.min(shots.length, ALBUM_MAX)] ?? [];
  const colors = DRESS;

  const handleInvitationClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!open || preview || hasAutoScrolled.current) return;
    // Không cuộn khi click nút, link hoặc thành phần tương tác
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    hasAutoScrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 30000 });
  };

  useEffect(() => {
    if (!party) return;
    const tick = () => setLeft(Math.max(0, party.d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [party]);

  useEffect(() => {
    document.body.style.overflow = !open || dlg !== null || lb !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open, dlg, lb]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDlg(null); setLb(null); }
      if (lb !== null && GAL.length > 0) {
        if (e.key === "ArrowLeft") setLb((lb + GAL.length - 1) % GAL.length);
        if (e.key === "ArrowRight") setLb((lb + 1) % GAL.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb, GAL.length]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  // Gợi ý "Chạm để phát nhạc" sau khi mở thiệp nếu nhạc chưa phát được
  useEffect(() => {
    if (!open || !MUSIC || playing) return;
    setHint(true);
    const id = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(id);
  }, [open, MUSIC, playing]);

  const openCard = () => {
    if (phase !== "idle" || open) return; // chặn bấm đúp
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) tryPlay(audio.current).then(() => setPlaying(true)).catch(() => {});
    if (reduced()) { setOpen(true); return; }
    chime();
    setPhase("opening");
    timers.current.push(setTimeout(() => { setBurst(makeBurst()); setPhase("away"); }, 500));
    timers.current.push(setTimeout(() => setOpen(true), 1300));
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { tryPlay(el).then(() => setPlaying(true)).catch(() => {}); }
  };

  const sendWish = async (e: FormEvent) => {
    e.preventDefault();
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) {
      setWish({ name: "", text: "" });
      setSaved((n) => n + 1);
      setDlg(null);
      list.current?.scrollTo({ top: 0 });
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
  const copyNo = (v: string) => {
    navigator.clipboard?.writeText(v).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {});
  };
  const stepLb = (n: number) => setLb((i) => (i === null ? i : (i + n + GAL.length) % GAL.length));

  const s = left === null ? 0 : Math.floor(left / 1000);
  const cd = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];

  const vars = css({ "--rose": th.primary, "--ink": th.deep });
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const hasFam = on("family") && fams.length > 0;

  return (
    <div className={`gn ${serif.variable} ${script.variable} ${body.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      {/* PHONG BÌ */}
      {!open && <Intro W={W} dateText={dateText} guest={guest} phase={phase} burst={burst} onOpen={openCard} />}

      {MUSIC && open && (
        <div className="gn-music">
          {hint && !playing && <div className="tip gn-bounce">{T.hint}</div>}
          {hint && !playing && <span className="ping gn-ping" />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? T.pause : T.play}>
            <span className={`disc ${playing ? "gn-spin" : ""}`} />
            <span className="ico">
              {playing ? (
                <span className="eq" aria-hidden>
                  {[60, 100, 40, 80].map((h, i) => <i key={i} className={`gn-eq${i + 1}`} style={{ height: `${h}%` }} />)}
                </span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
              )}
            </span>
          </button>
        </div>
      )}

      <main>
        <div className="gn-card">
          <div ref={root} className="gn-root" onClick={handleInvitationClick}>
            {/* ẢNH BÌA */}
            <header className="gn-sec gn-s-hero gn-hero" aria-label={W.names}>
              <Sprig className="gn-hero-sprig a" />
              <Sprig className="gn-hero-sprig b" />
              <div className="gn-heading">
                <p className="gn-eyebrow">{T.eyebrow}</p>
                <div className="gn-fl" aria-hidden><i /><b /><i /></div>
                <h1 className="gn-names">
                  <span className="g">{W.groom.short}</span>
                  <span className="and">&amp;</span>
                  <span className="b">{W.bride.short}</span>
                </h1>
                {main && <p className="gn-when">{pad2(main.day)}.{pad2(main.m)}.{main.y}</p>}
              </div>
              {MAIN && (
                <figure className="gn-stage">
                  <div className="gn-back a" aria-hidden />
                  <div className="gn-back b" aria-hidden />
                  <div className="gn-mat">
                    <img src={MAIN} alt={W.names} fetchPriority="high" decoding="async" />
                    {dateText && <figcaption className="gn-cap">{dateText}</figcaption>}
                  </div>
                  <i className="gn-tape l" aria-hidden />
                  <i className="gn-tape r" aria-hidden />
                </figure>
              )}
            </header>

            {/* LỜI MỜI */}
            <section className="gn-sec gn-s-invite gn-invite">
              <div className="gn-sheet">
                <p className="gn-salute">{T.salute}</p>
                <p className="gn-guest">{guest || T.guestDefault}</p>
                <span className="gn-rule" aria-hidden />
                <p className="gn-verse">{T.verse}</p>
              </div>
            </section>

            {/* HAI BÊN GIA ĐÌNH */}
            {hasFam && (
              <section className="gn-sec gn-s-family">
                <h2>{T.famTitle}</h2>
                <div className="gn-fam-top">
                  <p className="gn-hanh" aria-hidden>囍</p>
                  <p className="gn-fam-intro">{T.famIntro}</p>
                </div>
                <div className={`gn-fam-grid${fams.length > 1 ? "" : " one"}`}>
                  {fams.map((f) => (
                    <article key={f.title} className="gn-fam-side">
                      <h3>{f.title}</h3>
                      {f.parents.filter((x) => x.trim()).map((x) => <span key={x} className="gn-parent">{x}</span>)}
                      {f.addr && <p className="gn-home">{paren(f.addr)}</p>}
                      <p className="gn-kid">{f.short}</p>
                      {f.rank && <p className="gn-rank">{f.rank}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* THỜI GIAN VÀ ĐỊA ĐIỂM */}
            {showCeremony && (
              <section className="gn-sec gn-s-ceremony">
                <h2>{T.evTitle}</h2>
                <EventCard ev={W.ceremony} lunar={W.lunar} showMap={showMap} mapHref={mapsSearch([W.ceremony.place, W.ceremony.address].filter(Boolean).join(", "))} />
              </section>
            )}

            {/* TIỆC CƯỚI */}
            {showParty && party && (
              <section className="gn-sec gn-s-reception">
                <h2>{T.recTitle}</h2>
                <div className="gn-panel">
                  <p className="intro">{T.recIntro}</p>
                  <EventCard ev={W.party} lunar={showCeremony ? "" : W.lunar} showMap={false} mapHref="" />
                  {(W.guestTime || W.startTime) && (
                    <div className="gn-extra">
                      {W.guestTime && <p>{T.guestArrival}<strong>{W.guestTime}</strong></p>}
                      {W.startTime && <p>{T.partyStart}<strong>{W.startTime}</strong></p>}
                    </div>
                  )}
                  {on("countdown") && left !== null && (
                    <>
                      <p className="gn-cd-title">{T.countdown}</p>
                      <div className="gn-cd" suppressHydrationWarning>
                        {cd.map((n, i) => <div key={i}><b>{pad2(n)}</b><span>{T.cdUnits[i]}</span></div>)}
                      </div>
                    </>
                  )}
                  <div>
                    {showMap && partyMap && <a className="gn-link" href={partyMap} target="_blank" rel="noopener noreferrer"><Pin />{T.directions}</a>}
                  </div>
                  {W.calendarUrl && <div><a className="gn-link" href={W.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a></div>}
                  {showMap && embedUrl && <iframe className="gn-map" src={embedUrl} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" title={T.mapTitle} />}
                </div>
              </section>
            )}

            {/* LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section className="gn-sec gn-s-schedule gn-schedule">
                <h2>{T.schedule}</h2>
                <ol className="gn-tl">
                  {W.schedule.map((x, i) => (
                    <li key={`${x.t}-${i}`}>
                      <time>{x.t}</time>
                      <span className="gn-node" aria-hidden />
                      <span>{x.n}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* ALBUM */}
            {on("album") && shots.length > 0 && (
              <section className="gn-sec gn-s-album gn-album">
                <h2>{T.album}</h2>
                <div className="gn-comp" style={css({ "--ar": RATIO[Math.min(shots.length, ALBUM_MAX)] })}>
                  {shots.map((u, i) => {
                    const p = lay[i];
                    return (
                      <button key={u + i} type="button" className="gn-shot" aria-label={`Mở ảnh ${i + 1}`} onClick={(e) => { e.stopPropagation(); setLb(i); }}
                        style={{ left: `${p.l}%`, top: `${p.t}%`, width: `${p.w}%`, height: `${p.h}%`, rotate: `${p.r}deg`, zIndex: i + 1 }}>
                        <img src={u} alt="" loading="lazy" decoding="async" style={{ objectPosition: POS[i] }} />
                      </button>
                    );
                  })}
                </div>
                {GAL.length > 1 && (
                  <button type="button" className="gn-link gn-more" onClick={(e) => { e.stopPropagation(); setLb(GAL.length > ALBUM_MAX ? ALBUM_MAX : 0); }}>{T.more}</button>
                )}
              </section>
            )}

            {/* TRANG PHỤC */}
            {showDress && (
              <section className="gn-sec gn-s-dress">
                <h2>{T.dress}</h2>
                <div className="gn-dress-copy">
                  <ul className="gn-swatches">
                    {colors.map(([c, n]) => (
                      <li key={c}><span className="gn-blob" style={css({ "--c": c })} aria-hidden /><span>{n}</span></li>
                    ))}
                  </ul>
                  <p className="gn-dress-note">{T.dressMsg}</p>
                </div>
              </section>
            )}

            {/* LỜI CHÚC */}
            {on("guestbook") && (
              <section className="gn-sec gn-s-wishes">
                <h2>{T.wishes}</h2>
                {saved > 0 && <p key={saved} className="gn-wish-saved" role="status" aria-live="polite">{T.wishSaved}</p>}
                <div ref={list} className="gn-wishes-list" aria-live="polite">
                  {wishes.length === 0 ? (
                    <p className="gn-empty">{T.wishEmpty}</p>
                  ) : (
                    wishes.map((x, i) => (
                      <article className="gn-wish" key={`${x.at}-${i}`}>
                        <p>{x.text}</p>
                        {x.name && <cite>{x.name}</cite>}
                      </article>
                    ))
                  )}
                </div>
                <button type="button" className="gn-btn gn-wish-open" onClick={(e) => { e.stopPropagation(); setDlg("wish"); }}>{T.wishOpen}</button>
              </section>
            )}

            {/* XÁC NHẬN THAM DỰ */}
            {on("rsvp") && (
              <section className="gn-sec gn-s-rsvp gn-rsvp">
                <p className="gn-rsvp-script">{T.rsvpScript}</p>
                <h2>{T.rsvp}</h2>
                <p className="gn-rsvp-intro">{T.rsvpMsg}</p>
                <button type="button" className="gn-btn gn-rsvp-open" onClick={(e) => { e.stopPropagation(); setRsvpDone(false); setDlg("rsvp"); }}>{T.rsvpSend}</button>
              </section>
            )}

            {/* HỘP MỪNG CƯỚI */}
            {on("gifts") && W.gifts.length > 0 && (
              <section className="gn-sec gn-s-gift gn-gift">
                <h2>{T.gifts}</h2>
                <p className="gn-gift-sub">{T.giftsSub}</p>
                <div className="gn-gift-body">
                  <button type="button" className="gn-gift-btn" aria-label={T.giftDialog} onClick={(e) => { e.stopPropagation(); setGiftIdx(0); setDlg("gift"); }}>
                    <svg viewBox="0 0 200 140" aria-hidden>
                      <rect x="6" y="14" width="188" height="120" rx="6" fill="#fffaf3" stroke="#cdb3a5" />
                      <path d="M6 20l94 66 94-66" fill="none" stroke="#cdb3a5" />
                      <path d="M6 134l70-58M194 134l-70-58" fill="none" stroke="#e3d2c7" />
                      <circle cx="100" cy="84" r="17" fill="#a2655a" />
                      <path transform="translate(88 72) scale(1)" d="M12 18.4l-.9-.8C7.5 14.4 5 12.2 5 9.6 5 7.7 6.5 6.3 8.3 6.3c1.1 0 2.2.5 2.9 1.4.7-.9 1.8-1.4 2.9-1.4 1.8 0 3.3 1.4 3.3 3.3 0 2.6-2.5 4.8-6.1 8l-.9.8z" fill="#fff8f0" />
                    </svg>
                  </button>
                </div>
              </section>
            )}

            {/* CẢM ƠN */}
            <section className="gn-sec gn-s-thanks gn-thanks">
              <h2>{T.thanks}</h2>
              <p className="gn-thanks-script">{T.thanksScript}</p>
              <p className="gn-thanks-msg">{W.closing || T.thanksMsg}</p>
              <button type="button" className="gn-top" onClick={(e) => { e.stopPropagation(); window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); }}>{T.top}</button>
            </section>
          </div>
        </div>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && GAL.length > 0 && (
        <div className="gn-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
          }}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); stepLb(-1); }} aria-label="Ảnh trước">‹</button>
          <img src={GAL[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); stepLb(1); }} aria-label="Ảnh sau">›</button>
          <div className="cnt">{lb + 1} / {GAL.length}</div>
        </div>
      )}

      {/* HỘP THOẠI */}
      {dlg !== null && (
        <div className="gn-mo" onClick={() => setDlg(null)}>
          <div className="gn-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gn-dlg-x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "wish" && (
              <>
                <h2>{T.wishOpen}</h2>
                <p className="sub">{T.wishSub}</p>
                <form className="gn-form" onSubmit={sendWish}>
                  <label>{T.wishName}
                    <input type="text" required maxLength={150} value={wish.name} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                  </label>
                  <label>{T.wishText}
                    <textarea required rows={4} maxLength={1000} value={wish.text} disabled={sending} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                  </label>
                  {wishError && <p className="gn-err" role="alert">{wishError}</p>}
                  <div className="row">
                    <button type="button" className="gn-wand" onClick={suggest} disabled={sending} title={T.wishAi} aria-label={T.wishAi}>🪄</button>
                    <button type="submit" className="gn-btn" disabled={sending}>{sending ? T.wishSending : T.wishSend}</button>
                  </div>
                </form>
              </>
            )}

            {dlg === "rsvp" && (
              <>
                <h2>{rsvpDone ? "Cảm ơn bạn" : T.rsvp}</h2>
                {rsvpDone ? (
                  <>
                    <p className="msg">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                    <div className="gn-acts"><button type="button" className="gn-btn" onClick={() => setDlg(null)}>{T.close}</button></div>
                  </>
                ) : (
                  <>
                    <p className="sub">{T.rsvpScript}</p>
                    <div className="gn-form">
                      <label>Họ và tên
                        <input type="text" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} />
                      </label>
                      <div className="gn-rd">
                        {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                          <label key={v} className={rsvp.attend === v ? "on" : ""}>
                            <input type="radio" name="gn-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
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
                      <div className="gn-acts"><button type="button" className="gn-btn" onClick={sendRsvp}>{T.rsvpSend}</button></div>
                    </div>
                  </>
                )}
              </>
            )}

            {dlg === "gift" && gift && (
              <>
                <h2>{T.giftDialog}</h2>
                <p className="sub">{T.gifts}</p>
                {W.gifts.length > 1 && (
                  <div className="gn-seg">
                    {W.gifts.map((g, i) => <button key={i} type="button" className={giftIdx === i ? "on" : ""} onClick={() => setGiftIdx(i)}>{g.who}</button>)}
                  </div>
                )}
                <div className="gn-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR" /> : T.noQr}</div>
                <div className="gn-bank">
                  <b>{gift.bank}</b>
                  <div className="no"><span>{gift.no}</span><button type="button" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button></div>
                  <div>{gift.name}</div>
                </div>
                <div className="gn-acts"><button type="button" className="gn-btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
