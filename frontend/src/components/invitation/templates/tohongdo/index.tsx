"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Noto_Serif_Display } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toToHongDo } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Font dự phòng (khi chưa copy font gốc vào public/tohongdo/font). Có đủ bộ ký tự tiếng Việt. */
const serif = Noto_Serif_Display({ subsets: ["vietnamese", "latin"], weight: ["400"], variable: "--f-thd-serif" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH + FONT TRANG TRÍ (đặt trong frontend/public/tohongdo/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   images/paper.webp          : nền giấy dó (phủ cả trang)
   images/red-panel.webp      : nền đỏ (màn phong bì, khung tên khách, lịch trình, sổ lưu bút)
   images/double-happiness.svg: chữ song hỷ (con dấu phong bì, hiệu ứng chạm, RSVP)
   images/guest-ornament.svg  : hoạ tiết hồi văn viền khung đỏ
   images/title.webp          : chữ "Tơ hồng kết duyên"       images/chibi.webp : cặp đôi chibi
   images/dragon-phoenix.webp : rồng phượng                   images/house.webp, gate.webp : nhà, cổng (nền mờ lễ thành hôn)
   images/knot.webp           : nút thắt tơ hồng              images/pattern.webp : hoạ tiết mây
   images/footer-art.webp     : tranh chân trang              images/envelope.webp : phong bì mừng cưới
   font/ToHong-NotoSerifDisplay-400.woff2
   Ảnh chính: media.hero_url (hoặc cover_url, ảnh đầu tiên). Album: media.photos. Nhạc: media.music_url.
================================================================================ */
const B = "/tohongdo/";
const IMG = {
  paper: `${B}/paper.webp`,
  redPanel: `${B}/red-panel.webp`,
  happiness: `${B}/double-happiness.svg`,
  ornament: `${B}/guest-ornament.svg`,
  title: `${B}/title.webp`,
  chibi: `${B}/chibi.webp`,
  dragon: `${B}/dragon-phoenix.webp`,
  house: `${B}/house.webp`,
  gate: `${B}/gate.webp`,
  knot: `${B}/knot.webp`,
  pattern: `${B}/pattern.webp`,
  footer: `${B}/footer-art.webp`,
  envelope: `${B}/envelope.webp`,
};

// Mặc định theo mẫu Tơ Hồng Đỏ. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#9c121a", deep: "#8f1015" };

const T = {
  eyebrow: "Trân trọng báo hỷ", salutation: "Trân trọng kính mời", guest: "Quý khách",
  introText: "Đến chung vui cùng gia đình\ntrong ngày trọng đại này.",
  open: "Mở thiệp", families: "Hai bên gia đình", events: "Ngày mình chung đôi",
  directions: "Chỉ đường", mapDirections: "Bản đồ chỉ đường", month: "Tháng",
  recEyebrow: "Trân trọng kính mời", recTitle: "Thông tin tiệc cưới", recIntro: "Trân trọng kính mời bạn đến chung vui",
  atTime: "Vào lúc", venueLabel: "Tiệc mừng được tổ chức tại", guestArrival: "Đón khách", partyStart: "Khai tiệc",
  countdown: "Cùng đếm ngược", addCal: "Thêm vào lịch", schedule: "Lịch trình ngày vui",
  album: "Những ngày bên nhau", albumMore: "Xem thêm ảnh",
  wishes: "Gửi một lời thương", wishesEmpty: "Những lời chúc của bạn là món quà vô giá, giúp ngày vui của chúng mình thêm trọn vẹn.",
  wishOpen: "Gửi lời chúc", wishName: "Tên của bạn", wishText: "Lời chúc", wishNamePh: "Nhập tên của bạn", wishTextPh: "Gửi vài lời yêu thương đến cô dâu chú rể",
  wishSend: "Gửi lời chúc", wishSending: "ĐANG GỬI...", wishSaved: "Cảm ơn bạn vì lời chúc yêu thương!", wishAi: "Gợi ý lời chúc", more: "Xem thêm",
  rsvpTitle: "Hẹn bạn ngày vui", rsvpIntro: "Vui lòng xác nhận sự tham dự của bạn.", rsvpSend: "Gửi xác nhận",
  gifts: "Quà mừng", giftsSub: "Cảm ơn tình cảm của mọi người dành cho chúng mình!", giftHint: "Chạm vào phong bì", giftDialog: "Quà mừng",
  backToTop: "Về đầu thiệp", close: "Đóng", noQr: "Chưa có ảnh QR", copy: "Sao chép", copied: "Đã chép",
  play: "Phát nhạc", pause: "Tạm dừng nhạc", hint: "Chạm để phát nhạc",
  footerAlt: "Một sợi duyên, một đời thương.",
};
const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sợi tơ hồng se chặt, đi cùng nhau qua mọi chặng đường!",
  "Mừng hai bạn nên duyên vợ chồng. Chúc tổ ấm nhỏ luôn đầy tiếng cười và bình yên.",
  "Chúc mừng hạnh phúc hai bạn, mãi giữ ánh mắt dành cho nhau như hôm nay!",
  "Chúc hai bạn thuận vợ thuận chồng, gia đình êm ấm, phúc lộc đầy nhà.",
];
const PAGE = 10; // số lời chúc hiện mỗi lần
const ALBUM_FIRST = 3; // số ảnh hiện sẵn ngoài trang, còn lại xem trong lightbox

/* Tim rơi ở màn hình phong bì: vị trí cố định (không random) để tránh lệch SSR */
const FALL = [
  { left: 82.23, color: "#e9c98f", size: 14.95, sway: 28.05, dur: 9.16, delay: 2.18 },
  { left: 94.32, color: "#f8eddc", size: 22.38, sway: 0.51, dur: 12.47, delay: 1 },
  { left: 92.03, color: "#f2b8a8", size: 19.22, sway: -28.06, dur: 10.68, delay: 0.81 },
  { left: 29.11, color: "#e9c98f", size: 15.74, sway: 29.65, dur: 12.63, delay: 2.44 },
  { left: 90.14, color: "#f8eddc", size: 17.33, sway: -12.89, dur: 12.7, delay: 1.31 },
  { left: 83.46, color: "#f2b8a8", size: 18.35, sway: -25.83, dur: 12.48, delay: 0.01 },
  { left: 62.02, color: "#f8eddc", size: 15.91, sway: 4.73, dur: 10.87, delay: 0.03 },
  { left: 36.17, color: "#f2b8a8", size: 20.11, sway: 23.72, dur: 9.05, delay: 0.9 },
  { left: 48.42, color: "#e9c98f", size: 21.23, sway: 25.64, dur: 12.4, delay: 2.36 },
  { left: 5.17, color: "#f8eddc", size: 12.32, sway: -15.57, dur: 11.91, delay: 0.09 },
  { left: 78.92, color: "#f8eddc", size: 13.41, sway: 5.17, dur: 10.78, delay: 2.36 },
  { left: 28.24, color: "#f2b8a8", size: 20.33, sway: -11.36, dur: 8.92, delay: 0.05 },
];
const BURST = ["#f8eddc", "#f2b8a8", "#e9c98f", "#d23a35"];
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const TAP_OFFSETS = [-18, 12, -35, 24, -7];

/* Toàn bộ CSS dựng lại từ mẫu gốc (Tailwind + cqw), tiền tố thd-. Cỡ chữ m(x) của bản gốc = calc(xcqw - 3px). */
const CSS = `
@font-face{font-family:"ToHong Noto Serif Display";src:url(${B}font/ToHong-NotoSerifDisplay-400.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
.thd{--thd-red:#9c121a;--thd-red2:#8f1015;--thd-ink:#292622;--thd-paper:#eee3ca;--thd-paper-deep:#d8ccb5;--thd-cream:#f8eddc;--thd-serif:"ToHong Noto Serif Display","Noto Serif Display",var(--f-thd-serif),Georgia,"Times New Roman",serif;font-family:var(--thd-serif);font-variant-numeric:lining-nums;-webkit-text-size-adjust:100%;line-height:1.5}
.thd *,.thd *:before,.thd *:after{box-sizing:border-box}
.thd :is(h1,h2,h3,p){margin:0;font-family:inherit;font-weight:400}
.thd img{display:block;max-width:100%;height:auto}
.thd a{color:inherit;text-decoration:none}
.thd button,.thd input,.thd textarea,.thd select{font:inherit;color:inherit}
.thd :focus-visible{outline:2px solid var(--thd-red);outline-offset:3px}
.thd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
.thd-arrow{font-family:serif;font-size:1.1em}

/* ===== KHUNG TRANG ===== */
.thd-page{display:flex;justify-content:center;min-height:100vh;overflow:clip;background:var(--thd-paper-deep)}
.thd-root{position:relative;isolation:isolate;width:100%;max-width:460px;overflow:hidden;color:var(--thd-ink);background-color:var(--thd-paper);background-image:url(${IMG.paper});background-size:100% auto;background-repeat:repeat-y;box-shadow:0 0 50px rgba(69,54,27,.08)}
.thd-cq{container-type:inline-size}
.thd-panel{background-color:#c53238;background-image:url(${IMG.redPanel});background-blend-mode:multiply;background-size:100% 100%;color:var(--thd-cream)}
.thd-ornament{position:relative}
.thd-ornament:before{content:"";position:absolute;inset:0;pointer-events:none;background:url(${IMG.ornament}) center / 100% 100% no-repeat}
.thd-ornament>*{position:relative;z-index:1}
.thd-red{color:var(--thd-red)}
.thd-h2{white-space:nowrap;font-weight:400;line-height:1.16;letter-spacing:-.055em;color:var(--thd-red)}

/* ===== ẢNH BÌA ===== */
.thd-hero{position:relative;isolation:isolate;display:flex;flex-direction:column;overflow:hidden}
.thd-hero.has{height:100svh;max-height:1100px;min-height:720px}
.thd-hero:not(.has){padding-bottom:10cqw}
.thd-hero-top{position:relative;flex:none;padding:9cqw 4cqw 0;text-align:center}
.thd-eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:calc(3.1cqw - 3px)}
.thd-hero-xi{margin:3cqw auto 2cqw;height:11cqw;width:8.5cqw;object-fit:contain}
.thd-hero-title{margin:3cqw auto 0;width:84cqw}
.thd-hero-names{margin-top:6cqw!important;line-height:1.3;letter-spacing:-.025em;font-size:calc(7.1cqw - 3px)}
.thd-hero-names>span{display:block;white-space:nowrap}
.thd-heart{margin:0 2.3cqw;color:var(--thd-red);font-family:serif;font-size:.6em}
.thd-hero-photo{position:relative;margin-top:3cqw;min-height:300px;flex:1 1 0%}
.thd-hero-photo img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 15%;-webkit-mask-image:linear-gradient(to bottom,transparent 0,#0009 4cqw,#000 12cqw);mask-image:linear-gradient(to bottom,transparent 0,#0009 4cqw,#000 12cqw)}

/* ===== LỜI MỜI + TÊN KHÁCH ===== */
.thd-guest{padding:2cqw 7cqw 0;text-align:center}
.thd-sal{margin:5cqw 0 7cqw!important;text-transform:uppercase;letter-spacing:.12em;font-size:calc(3.3cqw - 3px)}
.thd-guest-box{margin:0 -3cqw;padding:6.5cqw 6cqw;line-height:1.2;letter-spacing:-.035em;font-size:calc(10.7cqw - 3px)}
.thd-guest-box>span{display:block;white-space:nowrap}
.thd-intro-text{margin-top:6cqw;display:flex;flex-direction:column;gap:4px;white-space:pre-line;line-height:1.6;font-size:calc(4cqw - 3px)}

/* ===== HAI BÊN GIA ĐÌNH ===== */
.thd-fam{padding:14cqw 7cqw 0}
.thd-fam .thd-h2{text-align:center;font-size:calc(10.1cqw - 3px)}
.thd-fam-grid{margin-top:7cqw;display:grid;gap:5cqw}
.thd-fam-grid.two{grid-template-columns:1fr 1fr}
.thd-fam-grid.one{grid-template-columns:1fr;text-align:center}
.thd-fam-col{min-width:0}
.thd-fam-col.div{border-left:1px solid rgba(178,59,52,.2);padding-left:5cqw}
.thd-fam-col h3{margin-bottom:3.5cqw!important;line-height:1.16;letter-spacing:-.025em;color:var(--thd-red);font-size:calc(6.4cqw - 3px)}
.thd-fam-col .ps{margin-bottom:4cqw;font-size:calc(3.45cqw - 3px);line-height:1.55}
.thd-fam-col .ps p{overflow-wrap:anywhere}
.thd-fam-col .ad{white-space:pre-line;font-size:calc(3.45cqw - 3px);line-height:1.55}
.thd-fam-art{margin:4cqw -7cqw 0;width:100cqw;max-width:none!important;object-fit:contain;opacity:.54;mix-blend-mode:multiply;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 88%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 88%,transparent 100%)}

/* ===== LỄ THÀNH HÔN ===== */
.thd-ev{padding:12cqw 7cqw 0}
.thd-ev>.thd-h2{margin-bottom:9cqw!important;white-space:normal;font-size:calc(9.5cqw - 3px)}
.thd-ev-card{position:relative;margin-bottom:10cqw;display:grid;min-height:80cqw;grid-template-columns:44% 56%;align-items:start}
.thd-ev-l{position:relative;z-index:1;min-width:0;padding-top:2cqw}
.thd-ev-l h3{margin-bottom:5cqw!important;line-height:1.12;letter-spacing:-.025em;color:var(--thd-red);font-size:calc(6.5cqw - 3px)}
.thd-ev-l p{margin-bottom:4cqw!important;line-height:1.6;font-size:calc(3.5cqw - 3px)}
.thd-ev-l p.pl{white-space:pre-line;overflow-wrap:anywhere}
.thd-btn-dir{display:inline-flex;min-height:44px;align-items:center;justify-content:center;gap:3cqw;white-space:nowrap;padding:2.4cqw 3.5cqw;line-height:1.2;background-image:linear-gradient(120deg,#ac171d,var(--thd-red2));color:#fff1de!important;box-shadow:inset 0 0 0 1px rgba(196,65,57,.27);border-radius:1px;font-size:calc(4.2cqw - 3px)}
.thd-ev-img{pointer-events:none;margin-left:-6%;height:72cqw;width:118%;max-width:none!important;object-fit:contain;opacity:.4;mix-blend-mode:multiply;user-select:none;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 8%,#000 84%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 8%,#000 84%,transparent 100%)}

/* ===== THÔNG TIN TIỆC ===== */
.thd-rc{position:relative;border-top:1px solid rgba(153,15,22,.13);padding:16cqw 5cqw;text-align:center;color:var(--thd-red)}
.thd-rc .bar{margin:0 auto 7cqw;height:1px;width:10cqw;opacity:.5;background:var(--thd-red)}
.thd-rc .eb{margin-bottom:4cqw!important;text-transform:uppercase;letter-spacing:.15em;font-size:2.6cqw}
.thd-rc h2{margin:0 auto!important;max-width:62%;line-height:1.16;letter-spacing:-.045em;text-wrap:balance;font-size:10cqw}
.thd-rc .intro{margin-top:7cqw!important;line-height:1.8;font-size:3.4cqw;color:var(--thd-ink)}
.thd-rc .at{margin-top:5cqw!important;font-size:3.6cqw}
.thd-rc .at strong{margin-left:2cqw;font-weight:400;font-size:6.5cqw}
.thd-dategrid{margin:5cqw 0 3cqw;display:grid;grid-template-columns:1fr 25cqw 1fr;align-items:center}
.thd-dategrid span{border-top:1px solid rgba(153,15,22,.25);border-bottom:1px solid rgba(153,15,22,.25);padding:3cqw 0;text-transform:uppercase;line-height:1.8;letter-spacing:.06em;font-size:2.9cqw}
.thd-dategrid strong{font-weight:400;line-height:1.1;font-size:19cqw}
.thd-lunar{line-height:1.8;font-size:3.4cqw;color:var(--thd-ink)}
.thd-xi{margin:7cqw 0!important;line-height:1;font-size:5cqw;opacity:.45}
.thd-rc .vl{text-transform:uppercase;letter-spacing:.12em;font-size:2.65cqw}
.thd-rc h3{margin:4cqw 0!important;line-height:1.3;letter-spacing:-.025em;font-size:6.5cqw}
.thd-rc .addr{white-space:pre-line;line-height:1.8;font-size:3.6cqw;color:var(--thd-ink)}
.thd-map{margin-top:6cqw;display:block;aspect-ratio:4/3;width:100%;overflow:hidden;border:1px solid rgba(153,15,22,.25)}
.thd-btn-map{margin:6cqw auto 0;display:flex;min-height:44px;width:64cqw;max-width:90%;align-items:center;justify-content:center;gap:4cqw;border:1px solid rgba(153,15,22,.5);border-radius:30px;padding:10px;background:rgba(0,0,0,.03);font-size:3.1cqw;color:var(--thd-red)}
.thd-times{margin-top:9cqw;display:flex;align-items:flex-start;justify-content:center;gap:14cqw}
.thd-times>div{display:flex;flex-direction:column;align-items:center}
.thd-times span{text-transform:uppercase;letter-spacing:.12em;font-size:2.65cqw}
.thd-times b{margin-top:1.5cqw;font-weight:400;line-height:1;font-size:6.5cqw}
.thd-cd{margin-top:7cqw}
.thd-cd .l{text-transform:uppercase;letter-spacing:.12em;font-size:2.65cqw}
.thd-cd .v{margin-top:1.5cqw;font-size:3.6cqw;font-variant-numeric:tabular-nums}
.thd-cal{margin-top:6cqw;display:inline-flex;min-height:44px;align-items:center;gap:3cqw;border-bottom:1px solid currentColor;font-size:3.1cqw;color:var(--thd-red)}

/* ===== LỊCH TRÌNH ===== */
.thd-sch-title{padding:9cqw 3cqw;text-align:center;line-height:1.2;letter-spacing:-.03em;font-size:calc(10.1cqw - 3px)}
.thd-sch{position:relative;margin:7cqw 8cqw 0;padding-bottom:4cqw}
.thd-thread{pointer-events:none;position:absolute;left:24%;top:-6cqw;height:calc(100% + 8cqw);width:6cqw;filter:drop-shadow(1px 1px 1px rgba(125,39,28,.2))}
.thd-sch ol{margin:0;padding:0;list-style:none}
.thd-sch li{position:relative;display:grid;min-height:23cqw;grid-template-columns:24% 11% 65%;align-items:start}
.thd-sch time{line-height:1.2;font-size:calc(6.2cqw - 3px)}
.thd-sch li img{position:relative;left:-.4cqw;top:.6cqw;height:5cqw;width:5cqw;object-fit:contain;filter:drop-shadow(0 2px 1px rgba(114,19,17,.2))}
.thd-sch li span{padding-top:.6cqw;line-height:1.4;overflow-wrap:anywhere;font-size:calc(4.05cqw - 3px)}

/* ===== ALBUM ===== */
.thd-album{padding:8cqw 4cqw 0;text-align:center}
.thd-album-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.3cqw}
.thd-ph{display:block;cursor:zoom-in;overflow:hidden;border:0;background:none;padding:0;aspect-ratio:1/1.13}
.thd-ph.first{grid-column:span 2;aspect-ratio:1.52}
.thd-ph img{width:100%;height:100%;max-width:none;object-fit:cover;transition:transform .4s}
.thd-ph:hover img{transform:scale(1.035)}
.thd-link{margin-top:6cqw;display:inline-flex;min-height:44px;cursor:pointer;align-items:center;gap:4cqw;border:0;border-bottom:1px solid currentColor;background:none;padding:1cqw 0;color:var(--thd-red);font-size:calc(5cqw - 3px)}

/* ===== SỔ LƯU BÚT ===== */
.thd-gb{position:relative;padding:10cqw 7cqw 9cqw;text-align:center}
.thd-gb h2{white-space:nowrap;line-height:1.16;letter-spacing:-.045em;font-size:calc(8.5cqw - 3px)}
.thd-gb .saved{margin-top:4cqw!important;font-style:italic;font-size:calc(4.2cqw - 3px)}
.thd-gb-list{position:relative;margin-top:7cqw;max-height:120cqw;overflow-y:auto;text-align:left;overscroll-behavior:contain;scrollbar-color:rgba(246,233,214,.4) transparent;scrollbar-width:thin}
.thd-gb-item{position:relative;padding:3.5cqw 1cqw 3.5cqw 7cqw}
.thd-gb-item+.thd-gb-item{border-top:1px solid rgba(246,233,214,.22)}
.thd-gb-item .q{position:absolute;left:0;top:2.5cqw;pointer-events:none;line-height:1;font-family:Georgia,serif;font-size:calc(11cqw - 3px);color:rgba(246,212,179,.4)}
.thd-gb-item .msg{white-space:pre-line;font-style:italic;line-height:1.55;overflow-wrap:anywhere;font-size:calc(4.3cqw - 3px)}
.thd-gb-item .by{margin-top:1.5cqw!important;text-align:right;line-height:1.5;overflow-wrap:anywhere;font-size:calc(3.6cqw - 3px)}
.thd-gb-empty{padding:4cqw 0;text-align:center;font-style:italic;line-height:1.6;font-size:calc(5.2cqw - 3px)}
.thd-gb-more{display:block;margin:2cqw auto 0;min-height:44px;border:0;background:none;cursor:pointer;font-style:italic;text-decoration:underline;color:#f9eddb;font-size:calc(4.2cqw - 3px)}
.thd-gb .thd-link{margin-top:7cqw;font-style:italic;color:#f9eddb;font-size:calc(4.8cqw - 3px)}

/* ===== RSVP ===== */
.thd-rsvp{position:relative;overflow:hidden;padding:11cqw 7cqw 0}
.thd-rsvp>img{pointer-events:none;position:absolute;right:-7cqw;top:8cqw;height:65cqw;width:51cqw;max-width:none;object-fit:contain;opacity:.055}
.thd-rsvp h2{position:relative;line-height:1.16;letter-spacing:-.05em;color:var(--thd-red);font-size:calc(10cqw - 3px)}
.thd-rsvp p{position:relative;margin-top:6cqw!important;line-height:1.6;font-size:calc(4cqw - 3px)}
.thd-btn{position:relative;display:flex;min-height:48px;width:100%;cursor:pointer;align-items:center;justify-content:center;gap:4cqw;border:0;border-radius:1px;padding:3.4cqw 6cqw;line-height:1.2;background-image:linear-gradient(120deg,#ac171d,var(--thd-red2));color:#fff1de;box-shadow:inset 0 0 0 1px rgba(196,65,57,.27)}
.thd-rsvp .thd-btn{margin-top:8cqw;font-size:calc(5.8cqw - 3px)}

/* ===== PHONG BÌ MỪNG CƯỚI ===== */
.thd-gift{position:relative;padding:12cqw 7cqw 0;text-align:center}
.thd-gift .thd-h2{font-size:calc(10cqw - 3px)}
.thd-gift-sub{margin-top:3cqw!important;line-height:1.6;font-size:calc(3.6cqw - 3px)}
.thd-gift-btn{position:relative;margin:6cqw auto 0;display:block;width:50cqw;cursor:pointer;border:0;background:none;padding:4cqw 0 8cqw}
.thd-gift-shadow{position:absolute;left:18%;right:18%;bottom:6cqw;height:3cqw;border-radius:50%;background:rgba(40,3,6,.5);filter:blur(5px);animation:thd-shadow-pulse 3s ease-in-out infinite}
.thd-gift-card{position:relative;width:70%;margin:0 auto;transform-origin:50% 92%;animation:thd-float 3s ease-in-out infinite;transition:transform .35s ease}
.thd-gift-btn:hover .thd-gift-card,.thd-gift-btn:focus-visible .thd-gift-card{animation:thd-float 3s ease-in-out infinite,thd-wave 1.1s ease-in-out .2s infinite}
.thd-gift-sp{position:absolute;color:#e9b98a;font-size:4.5cqw;animation:thd-sparkle 2s ease-in-out infinite}
.thd-gift-sp.a{left:6%;top:14%}.thd-gift-sp.b{right:4%;top:30%;animation-delay:.6s}.thd-gift-sp.c{left:12%;bottom:30%;animation-delay:1.2s}.thd-gift-sp.d{right:14%;top:6%;animation-delay:1.7s}
.thd-gift-hint{position:absolute;left:0;right:0;bottom:0;color:var(--thd-red);font-size:calc(3.4cqw - 3px);animation:thd-hint 2s ease-in-out infinite}

/* ===== CHÂN TRANG ===== */
.thd-foot{position:relative;overflow:hidden;padding:7cqw 0 10cqw;text-align:center}
.thd-foot>.bg{pointer-events:none;position:absolute;left:-5%;top:5cqw;height:100%;width:110%;max-width:none;object-fit:cover;object-position:center bottom;opacity:.3;mix-blend-mode:multiply;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 38%,#000 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 38%,#000 100%)}
.thd-foot .tx{position:relative;z-index:1;margin:0 7cqw 8cqw;display:flex;flex-direction:column;gap:4px;white-space:pre-line;line-height:1.7;font-size:calc(4.2cqw - 3px)}
.thd-foot .art{position:relative;z-index:1;margin:0 auto;width:96%;object-fit:contain}
.thd-foot .top{position:relative;z-index:1;margin-top:6cqw;display:inline-flex;min-height:44px;align-items:center;border-bottom:1px solid rgba(156,18,26,.5);color:var(--thd-red);font-size:calc(3.4cqw - 3px)}

/* ===== PHONG BÌ (màn hình mở thiệp) ===== */
.thd-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;background-color:#8c1118;background-image:linear-gradient(rgba(70,6,10,.18),rgba(70,6,10,.18)),url(${IMG.redPanel});background-size:100% 100%;background-position:center}
.thd-intro.opening{pointer-events:none}
.thd-intro-dp{pointer-events:none;position:absolute;left:50%;top:50%;height:auto;width:min(150vw,900px);max-width:none;transform:translate(-50%,-40%);user-select:none;opacity:.16;filter:brightness(2.4) saturate(.4);-webkit-mask-image:linear-gradient(transparent,#000 12%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 12%,#000 70%,transparent)}
.thd-fall{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.thd-fall>div{position:absolute;top:-30px}
.thd-burst{position:absolute;inset:0;z-index:100;pointer-events:none}
.thd-burst>div{position:absolute;left:50%;top:50%}
.thd-env{position:relative;z-index:10}
.thd-env.away{animation:thd-envelope-away .8s ease-in forwards}
.thd-env-in{position:relative;width:310px}
@media(min-width:640px){.thd-env-in{width:340px}}
@media(min-width:768px){.thd-env-in{width:520px}}
@media(min-width:1024px){.thd-env-in{width:600px}}
.thd-seal{position:absolute;left:50%;top:0;z-index:30;display:flex;align-items:center;justify-content:center;width:66px;height:66px;transform:translate(-50%,-50%);--shadow-color:rgba(80,8,12,.45);border-radius:50%;background-color:var(--thd-red);border:2px solid #f3dcc0;animation:thd-seal-pulse 2s ease-in-out infinite}
.thd-seal.break{animation:thd-seal-break .5s cubic-bezier(.4,0,.2,1) forwards}
.thd-seal i{display:block;height:38px;width:30px;background-color:#f8eddc;-webkit-mask:url(${IMG.happiness}) center / contain no-repeat;mask:url(${IMG.happiness}) center / contain no-repeat}
.thd-seal-ring{position:absolute;left:50%;top:0;z-index:29;width:60px;height:60px;border-radius:50%;border:3px solid var(--thd-red);transform:translate(-50%,-50%);pointer-events:none;animation:thd-seal-ring .6s ease-out forwards}
.thd-card{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(40,3,6,.6),0 8px 24px rgba(40,3,6,.35)}
.thd-card-bg{position:absolute;inset:0;overflow:hidden;border-radius:8px;background-color:var(--thd-paper);background-image:url(${IMG.paper});background-size:100% 100%;border:1px solid rgba(156,18,26,.35);clip-path:inset(0 round 8px)}
.thd-card-bg .frame{position:absolute;inset:12px;border-radius:4px;border:1px solid rgba(156,18,26,.45);pointer-events:none}
.thd-card-bg .glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at center top,rgba(156,18,26,.12) 0%,transparent 70%)}
.thd-card-bg.on .glow{opacity:1}
.thd-pos-knot{position:absolute;pointer-events:none;top:3%;right:5%}
.thd-pos-knot img{display:block;max-width:none;object-fit:contain;height:48px;width:auto;opacity:.95}
.thd-pos-pat{position:absolute;pointer-events:none;bottom:-4%;left:-40px}
.thd-pos-pat img{display:block;max-width:none;object-fit:contain;height:112px;width:auto;opacity:.25}
@media(min-width:768px){.thd-pos-knot img{height:64px}.thd-pos-pat{left:-50px}.thd-pos-pat img{height:144px}}
.thd-fly{display:block;animation:thd-decor-fly-forward 1.2s ease-in forwards}
.thd-ib{position:relative;z-index:10;padding:48px 24px 36px;text-align:center}
@media(min-width:768px){.thd-ib{padding:56px 24px 40px}}
.thd-ib .eb{margin-bottom:4px!important;font-size:10px;text-transform:uppercase;letter-spacing:.22em;color:rgba(41,38,34,.78)}
.thd-ib .ttl{margin:0 auto;width:78%;max-width:300px}
.thd-ib .chibi{margin:4px auto;height:clamp(110px,21svh,200px);width:auto}
.thd-ib h1{margin-bottom:8px!important;white-space:nowrap;line-height:1.3;letter-spacing:-.02em;font-size:26px;color:var(--thd-red)}
@media(min-width:640px){.thd-ib h1{font-size:28px}}
.thd-ib h1 span{margin:0 10px;vertical-align:middle;font-size:.55em}
.thd-ib .orn{margin-bottom:8px;display:flex;align-items:center;justify-content:center;gap:12px}
.thd-ib .orn i{display:block;height:1px;width:40px}
.thd-ib .orn i.l{background:linear-gradient(to right,transparent,var(--thd-red))}
.thd-ib .orn i.r{background:linear-gradient(to left,transparent,var(--thd-red))}
.thd-ib .orn b{font-weight:400;font-size:14px;color:var(--thd-red)}
.thd-ib .dt{margin-bottom:16px;font-size:17px;letter-spacing:.04em;color:rgba(41,38,34,.78)}
.thd-ib .gr{margin:0 auto 20px;max-width:300px;color:rgba(41,38,34,.78)}
@media(min-width:768px){.thd-ib .gr{max-width:380px}}
@media(min-width:1024px){.thd-ib .gr{max-width:440px}}
.thd-ib .gr p{margin-bottom:4px!important;font-size:15px}
.thd-ib .gr h2{display:inline-block;max-width:100%;padding:6px 20px;border-radius:4px;background:rgba(156,18,26,.05);font-size:19px;color:var(--thd-red);overflow-wrap:anywhere}
.thd-open{position:relative;margin:0 auto;display:flex;min-height:44px;width:fit-content;cursor:pointer;align-items:center;justify-content:center;gap:24px;overflow:hidden;padding:10px 32px;border:0;border-radius:2px;font-size:18px;color:#fff1de;background-image:linear-gradient(120deg,#ac171d,var(--thd-red2));box-shadow:inset 0 0 0 1px rgba(196,65,57,.27),0 4px 14px rgba(80,8,12,.3);user-select:none;-webkit-touch-callout:none}
.thd-open:disabled{cursor:not-allowed}
.thd-open i{position:absolute;top:0;height:100%;width:32px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:thd-shine 3s ease-in-out infinite;pointer-events:none}

/* ===== NHẠC ===== */
.thd-music{position:fixed;right:16px;bottom:56px;z-index:40}
.thd-music button{position:relative;display:block;width:48px;height:48px;border:0;border-radius:50%;padding:0;cursor:pointer;background:none;box-shadow:0 10px 15px -3px rgba(0,0,0,.25);transition:transform .2s}
.thd-music button:hover{transform:scale(1.1)}
.thd-music button:active{transform:scale(.95)}
.thd-music .disc{position:absolute;inset:0;border-radius:50%;background:linear-gradient(to right bottom,color-mix(in srgb,var(--thd-red) 80%,transparent),var(--thd-red),color-mix(in srgb,var(--thd-red) 87%,transparent))}
.thd-music .disc:before{content:"";position:absolute;inset:4px;border-radius:50%;border:1px solid rgba(255,255,255,.2)}
.thd-music .disc:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(to top right,rgba(255,255,255,.3),transparent 60%)}
.thd-music .ico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff}
.thd-music .eq{display:flex;align-items:flex-end;gap:2px;height:16px}
.thd-music .eq i{display:block;width:4px;border-radius:999px;background:#fff}
.thd-music .ping{position:absolute;inset:0;border-radius:50%;background:var(--thd-red);opacity:.6;pointer-events:none}
.thd-music .tip{position:absolute;right:0;bottom:56px;white-space:nowrap;border-radius:8px;padding:8px 12px;background:var(--thd-red);color:#fff;font-size:14px;font-weight:500;box-shadow:0 10px 15px -3px rgba(0,0,0,.25)}
.thd-music .tip:after{content:"";position:absolute;right:16px;bottom:-8px;border:6px solid transparent;border-top:8px solid var(--thd-red);border-bottom:0}

/* ===== HOA SONG HỶ RƠI KHI CHẠM ===== */
.thd-tap{position:fixed;z-index:1003;display:block;height:auto;pointer-events:none;user-select:none;will-change:transform,opacity}

/* ===== HỘP THOẠI + LIGHTBOX ===== */
.thd-mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(37,27,22,.72);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
.thd-dlg{position:relative;width:100%;max-width:430px;max-height:90svh;overflow:auto;border-radius:3px;padding:40px 28px 32px;background-color:var(--thd-paper);background-image:url(${IMG.paper});background-size:100% auto;color:var(--thd-ink);font-family:var(--thd-serif);box-shadow:0 20px 100px rgba(0,0,0,.27)}
.thd-dlg-x{position:absolute;right:8px;top:4px;display:flex;height:44px;width:44px;align-items:center;justify-content:center;border:0;background:none;cursor:pointer;font:27px/1 Georgia,serif;color:var(--thd-red)}
.thd-dlg h2{margin-bottom:24px!important;font-size:33px;line-height:1.16;letter-spacing:-.045em;color:var(--thd-red)}
.thd-dlg label{display:block;font-size:15px}
.thd-dlg label+label{margin-top:24px}
.thd-in{display:block;width:100%;min-height:44px;margin-top:4px;padding:10px 0;border:0;border-bottom:1px solid rgba(113,105,89,.47);border-radius:0;background:transparent;font-size:17px;color:var(--thd-ink)}
textarea.thd-in{min-height:110px;resize:vertical;line-height:1.45}
.thd-in:focus{outline:0;border-bottom-color:var(--thd-red)}
.thd-in::placeholder{color:#9a8775;font-style:italic;opacity:1}
select.thd-in{background:transparent}
.thd-acts{margin-top:28px;display:flex;align-items:center;gap:12px}
.thd-ai{min-height:48px;flex:none;padding:0 12px;border:1px solid rgba(156,18,26,.4);border-radius:1px;background:none;font-size:16px;line-height:1;cursor:pointer;transition:transform .2s}
.thd-ai:hover{transform:scale(1.05)}
.thd-go{display:inline-flex;min-height:48px;flex:1;cursor:pointer;align-items:center;justify-content:center;gap:20px;border:0;border-radius:1px;padding:0 24px;font-size:19px;line-height:1.2;background-image:linear-gradient(120deg,#ac171d,var(--thd-red2));color:#fff1de;box-shadow:inset 0 0 0 1px rgba(196,65,57,.27)}
.thd-go:disabled{opacity:.6;cursor:not-allowed}
.thd-err{margin-top:12px!important;text-align:right;font-size:14px;color:var(--thd-red)}
.thd-sub{margin-bottom:14px!important;font-size:16px;text-align:center;line-height:1.6;white-space:pre-line}
.thd-rd{display:flex;gap:10px;margin-top:20px}
.thd-rd label{flex:1;margin:0!important;padding:10px 4px;border:1px solid var(--thd-red);border-radius:1px;text-align:center;cursor:pointer;color:var(--thd-red);font-size:15px}
.thd-rd label.on{background:var(--thd-red);color:#fff1de}
.thd-rd input{position:absolute;opacity:0;width:0;height:0}
.thd-seg{display:flex;gap:10px;margin-bottom:16px}
.thd-seg button{flex:1;min-height:42px;border:1px solid var(--thd-red);border-radius:1px;background:none;color:var(--thd-red);cursor:pointer}
.thd-seg button.on{background:var(--thd-red);color:#fff1de}
.thd-qr{display:flex;align-items:center;justify-content:center;width:200px;height:200px;margin:0 auto 16px;padding:10px;border:1px dashed var(--thd-red);border-radius:4px;font-size:14px;color:#8a7d6a;text-align:center}
.thd-qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.thd-bank{text-align:center;line-height:1.7}
.thd-bank b{display:block;font-weight:400;font-size:21px;color:var(--thd-red)}
.thd-bank .no{display:inline-flex;align-items:center;gap:10px;font-size:22px;letter-spacing:.04em}
.thd-bank .no button{border:1px solid var(--thd-red);border-radius:999px;padding:2px 12px;background:none;color:var(--thd-red);font-size:13px;cursor:pointer}
.thd-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(20,8,8,.94)}
.thd-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.thd-lb button{border:0;background:none;padding:8px;color:#fff;font-size:38px;line-height:1;cursor:pointer}
.thd-lb .x{position:absolute;right:12px;top:8px}
.thd-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font-size:14px}

/* ===== KEYFRAMES (lấy từ mẫu gốc) ===== */
@keyframes thd-dance{0%,to{height:20%}50%{height:100%}}
@keyframes thd-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes thd-bounce-gentle{0%,to{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes thd-ping-slow{0%{transform:scale(1);opacity:.6}75%,to{transform:scale(1.8);opacity:0}}
.thd-music-bounce{animation:thd-bounce-gentle 2s ease-in-out infinite}
.thd-music-ping{animation:thd-ping-slow 1.5s cubic-bezier(0,0,.2,1) infinite}
.thd-music-spin{animation:thd-spin 3s linear infinite}
.thd-music-dance-1{animation:thd-dance .4s ease-in-out infinite}
.thd-music-dance-2{animation:thd-dance .4s ease-in-out .1s infinite}
.thd-music-dance-3{animation:thd-dance .4s ease-in-out .2s infinite}
.thd-music-dance-4{animation:thd-dance .4s ease-in-out .3s infinite}
@keyframes thd-ambient-fall{0%{transform:translateY(-8vh) translate(0) rotate(0);opacity:0}10%{opacity:.5}50%{transform:translateY(48vh) translate(var(--sway,20px)) rotate(180deg);opacity:.6}92%{opacity:.45}to{transform:translateY(105vh) translate(0) rotate(360deg);opacity:0}}
@keyframes thd-seal-pulse{0%,to{transform:translate(-50%,-50%) scale(1);box-shadow:0 4px 20px var(--shadow-color)}50%{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 6px 35px var(--shadow-color)}}
@keyframes thd-shine{0%{left:-100%}50%,to{left:100%}}
@keyframes thd-seal-break{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1;filter:brightness(1)}30%{transform:translate(-50%,-50%) scale(1.15) rotate(5deg);opacity:.9;filter:brightness(1.3)}60%{transform:translate(-50%,-50%) scale(1.05) rotate(-3deg);opacity:.5;filter:brightness(1.5)}to{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}}
@keyframes thd-seal-ring{0%{transform:translate(-50%,-50%) scale(.8);opacity:.8}to{transform:translate(-50%,-50%) scale(2.5);opacity:0}}
@keyframes thd-particle-burst{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(var(--rot-start,15deg))}to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6) rotate(var(--rot-end,180deg))}}
@keyframes thd-envelope-away{0%{transform:translateY(0) rotate(0);opacity:1}15%{transform:translateY(10px) rotate(.5deg);opacity:1}to{transform:translateY(-120vh) rotate(-2deg);opacity:0}}
@keyframes thd-decor-fly-forward{0%{transform:scaleX(var(--fly-scale-x,1));filter:blur(0);opacity:.85}40%{transform:scale(calc(var(--fly-scale-x,1) * 1.6),1.6);filter:blur(2px);opacity:.5}to{transform:scale(calc(var(--fly-scale-x,1) * 3),3);filter:blur(10px);opacity:0}}
@keyframes thd-float{0%,to{translate:0 0}50%{translate:0 -7px}}
@keyframes thd-wave{0%,to{rotate:0deg}20%{rotate:-6deg}40%{rotate:4.5deg}60%{rotate:-3deg}80%{rotate:1.5deg}}
@keyframes thd-shadow-pulse{0%,to{transform:scaleX(1);opacity:.28}50%{transform:scaleX(.9);opacity:.16}}
@keyframes thd-sparkle{0%,to{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.15)}}
@keyframes thd-hint{0%,to{opacity:.45}50%{opacity:1}}
@media(prefers-reduced-motion:reduce){.thd *{animation-duration:.01ms!important;animation-iteration-count:1!important}.thd-ph img{transition:none}}
`;

const dtNum = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
function parts(iso: string | null | undefined) {
  if (!iso) return null;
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
const pad = (n: number) => String(n).padStart(2, "0");
const capVi = (s: string) => s.toLocaleLowerCase("vi-VN").replace(/(^|[\s/(])(\S)/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("vi-VN"));
const paren = (s: string) => {
  const t = s.trim();
  return t ? (/^\([\s\S]*\)$/.test(t) ? t : `(${t})`) : "";
};
const posOf = (pos: string | undefined, fallback: number) => (!pos || pos === "center" || pos === "50% 50%" ? `50% ${fallback}%` : pos);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Âm "ting" khi mở thiệp (WebAudio, không cần file mp3)
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    const note = (hz: number, start: number, peak: number, len: number, type: OscillatorType = "sine") => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = type;
      o.frequency.setValueAtTime(hz, start);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, start + len);
      o.start(start); o.stop(start + len);
    };
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => note(hz, t0 + 0.1 * i, 0.035 - 0.005 * i, 1.8));
    [1567.98, 2093].forEach((hz, i) => note(hz, t0 + 0.35 + 0.1 * i, 0.015, 1.2));
    note(261.63, t0, 0.025, 2.5);
    window.setTimeout(() => {
      const t1 = ctx.currentTime;
      [783.99, 987.77, 1174.66, 1567.98].forEach((hz, i) => note(hz, t1 + 0.06 * i, 0.025, 0.6));
    }, 1200);
  } catch { /* trình duyệt chặn âm thanh thì bỏ qua */ }
}

function makeBurst() {
  return Array.from({ length: 32 }, (_, i) => {
    const a = (2 * Math.PI * i) / 32 + (Math.random() - 0.5) * 0.4;
    const r = 25 + 60 * Math.random();
    return {
      id: i, color: BURST[Math.floor(Math.random() * BURST.length)], size: 10 + 16 * Math.random(),
      dx: Math.cos(a) * r * 5, dy: Math.sin(a) * r * 5,
      rs: (Math.random() - 0.5) * 30, re: (Math.random() - 0.5) * 360, delay: 0.15 * Math.random(),
    };
  });
}

function Heart() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden><path d={HEART} /></svg>
  );
}

// Ảnh trang trí: thiếu file thì ẩn, không để lại icon ảnh vỡ.
function Asset({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

const Arrow = () => <span className="thd-arrow" aria-hidden>→</span>;

// Thu nhỏ chữ cho vừa một dòng (tên dài không bị tràn khung)
function useFit(key: string) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.fontSize = "";
      const sw = el.scrollWidth, cw = el.clientWidth;
      if (cw > 0 && sw > cw) {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = `${Math.floor(((fs * cw) / sw) * 100) / 100}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [key]);
  return ref;
}

// Chạm vào thiệp: 5 chữ song hỷ nhỏ rơi xuống (hiệu ứng của mẫu gốc)
function useTapHappiness(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof Element === "undefined" || !Element.prototype.animate || reduced()) return;
    let last = -Infinity;
    let alive = 0;
    const onDown = (p: PointerEvent) => {
      if (p.isPrimary === false || p.button > 0) return;
      const t = p.target instanceof Element ? p.target : document.body;
      if (t.closest("input, textarea, select, [contenteditable='true'], dialog, [role='dialog']") || !t.closest("[data-thd-root]")) return;
      const now = performance.now();
      if (now - last < 100 || alive > 45) return;
      last = now;
      for (let i = 0; i < 5; i++) {
        const img = document.createElement("img");
        img.src = IMG.happiness; img.alt = ""; img.draggable = false;
        img.className = "thd-tap"; img.setAttribute("aria-hidden", "true");
        const w = 12 + Math.random() * 12;
        const jx = (i % 2 ? 1 : -1) * (7 + Math.random() * 11);
        img.style.width = `${w}px`;
        img.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, p.clientX + jx - w / 2))}px`;
        img.style.top = `${Math.max(4, p.clientY + TAP_OFFSETS[i] + Math.random() * 12 - w / 2)}px`;
        document.body.appendChild(img);
        alive++;
        const dx = (Math.random() - 0.5) * 48, dy = 170 + Math.random() * 130, rot = (Math.random() - 0.5) * 95;
        const anim = img.animate(
          [
            { transform: `translate3d(0,0,0) rotate(${rot * 0.1}deg)`, opacity: 0.75 },
            { transform: `translate3d(${dx * 0.35}px,${dy * 0.32}px,0) rotate(${rot * 0.35}deg)`, opacity: 0.64, offset: 0.35 },
            { transform: `translate3d(${dx}px,${dy}px,0) rotate(${rot}deg)`, opacity: 0 },
          ],
          { duration: 3000 + Math.random() * 1400, easing: "linear", fill: "forwards" },
        );
        const done = () => { img.remove(); alive--; };
        anim.finished.then(done, done);
      }
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, [enabled]);
}

export default function ToHongDoTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toToHongDo(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "center");
  const MAIN = data.media.hero_url ?? data.media.cover_url ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()));

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "opening" | "away">("idle");
  const [burst, setBurst] = useState<ReturnType<typeof makeBurst>>([]);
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
  const [shown, setShown] = useState(PAGE);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasAutoScrolled = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  useTapHappiness(open);

  const heroFit = useFit(`${W.groom.short}|${W.bride.short}`);
  const guestFit = useFit(T.guest);

  const cer = useMemo(() => parts(W.ceremony.at), [W.ceremony.at]);
  const par = useMemo(() => parts(W.party.at), [W.party.at]);
  const showCeremony = !!cer && !!(W.ceremony.place || W.ceremony.time);
  const showMap = on("map");

  const handleInvitationClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!open || preview || hasAutoScrolled.current) return;
    const target = e.target as HTMLElement;
    // Không cuộn khi click nút, link hoặc thành phần tương tác
    if (target.closest("button, a, input, textarea, select, iframe")) return;
    hasAutoScrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 30000 });
  };

  useEffect(() => {
    if (!par) return;
    const tick = () => setLeft(Math.max(0, par.d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [par]);

  useEffect(() => {
    document.body.style.overflow = open ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDlg(null); setLb(null); }
      if (lb !== null && PHOTOS.length > 0) {
        if (e.key === "ArrowLeft") setLb((lb + PHOTOS.length - 1) % PHOTOS.length);
        if (e.key === "ArrowRight") setLb((lb + 1) % PHOTOS.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb, PHOTOS.length]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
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
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    if (reduced()) { setOpen(true); return; }
    chime();
    setPhase("opening");
    timers.current.push(setTimeout(() => { setBurst(makeBurst()); setPhase("away"); }, 500));
    timers.current.push(setTimeout(() => setOpen(true), 1300));
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) {
      setWish({ name: "", text: "" });
      setShown(PAGE);
      setSaved((n) => n + 1);
      setDlg(null);
      listRef.current?.scrollTo({ top: 0 });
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

  const s = left === null ? null : Math.floor(left / 1000);
  const cd = s === null ? null : { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };

  const vars = { "--thd-red": th.primary, "--thd-red2": th.deep } as React.CSSProperties;
  const busy = phase !== "idle";
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const visibleWishes = wishes.slice(0, shown);
  const albumShown = PHOTOS.slice(0, ALBUM_FIRST);
  const hasHero = !!MAIN;
  const hasGuestbook = on("guestbook");
  const day = par ? pad(par.day) : "";

  return (
    <div className={`thd ${serif.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      {/* PHONG BÌ */}
      {!open && (
        <div className={`thd-intro${busy ? " opening" : ""}`}>
          <img className="thd-intro-dp" src={IMG.dragon} alt="" aria-hidden />
          {phase === "idle" && (
            <div className="thd-fall" aria-hidden>
              {FALL.map((x, i) => (
                <div key={i} style={{ left: `${x.left}%`, color: x.color, fontSize: x.size, ["--sway" as string]: `${x.sway}px`, animation: `thd-ambient-fall ${x.dur}s ease-in-out ${x.delay}s infinite` }}>
                  <Heart />
                </div>
              ))}
            </div>
          )}
          {burst.length > 0 && (
            <div className="thd-burst" aria-hidden>
              {burst.map((b) => (
                <div key={b.id} style={{ color: b.color, fontSize: b.size, textShadow: `0 0 10px ${b.color}`, ["--dx" as string]: `${b.dx}px`, ["--dy" as string]: `${b.dy}px`, ["--rot-start" as string]: `${b.rs}deg`, ["--rot-end" as string]: `${b.re}deg`, animation: `thd-particle-burst 1.4s cubic-bezier(.25,.46,.45,.94) ${b.delay}s forwards` }}>
                  <Heart />
                </div>
              ))}
            </div>
          )}
          <div className={`thd-env${phase === "away" ? " away" : ""}`}>
            <div className="thd-env-in">
              <div className={`thd-seal${busy ? " break" : ""}`} aria-hidden><i /></div>
              {busy && <div className="thd-seal-ring" aria-hidden />}
              <div className="thd-card">
                <div className={`thd-card-bg${busy ? " on" : ""}`}>
                  <span className="frame" aria-hidden />
                  <span className="thd-pos-knot" aria-hidden><Asset src={IMG.knot} /></span>
                  <span className="thd-pos-pat" aria-hidden><Asset src={IMG.pattern} /></span>
                  <div className="glow" aria-hidden />
                </div>
                <div className="thd-ib">
                  <p className="eb">{T.eyebrow}</p>
                  <img className="ttl" src={IMG.title} alt="Tơ hồng kết duyên" />
                  <Asset src={IMG.chibi} className="chibi" />
                  <h1>{W.groom.short}<span aria-hidden>♥</span>{W.bride.short}</h1>
                  <div className="orn" aria-hidden><i className="l" /><b>✦</b><i className="r" /></div>
                  {par && <div className="dt">{par.day} tháng {par.m}, {par.y}</div>}
                  <div className="gr">
                    <p>{T.salutation}</p>
                    <h2>{T.guest}</h2>
                  </div>
                  <button type="button" className="thd-open" onClick={openCard} disabled={busy} aria-busy={busy}>
                    <span>{T.open}</span><span aria-hidden style={{ fontFamily: "serif" }}>→</span><i aria-hidden />
                  </button>
                </div>
              </div>
              {busy && (
                <>
                  <div className="thd-pos-knot" aria-hidden><img className="thd-fly" src={IMG.knot} alt="" /></div>
                  <div className="thd-pos-pat" aria-hidden><img className="thd-fly" src={IMG.pattern} alt="" /></div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {MUSIC && open && (
        <div className="thd-music">
          {hint && !playing && <div className="tip thd-music-bounce">{T.hint}</div>}
          {!playing && hint && <span className="ping thd-music-ping" />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? T.pause : T.play}>
            <span className={`disc ${playing ? "thd-music-spin" : ""}`} />
            <span className="ico">
              {playing ? (
                <span className="eq" aria-hidden>
                  {[60, 100, 40, 80].map((h, i) => <i key={i} className={`thd-music-dance-${i + 1}`} style={{ height: `${h}%` }} />)}
                </span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
              )}
            </span>
          </button>
        </div>
      )}

      <div className="thd-page">
        <main className="thd-root" data-thd-root onClick={handleInvitationClick} style={open ? { cursor: hasAutoScrolled.current || preview ? undefined : "pointer" } : undefined}>
          <div className="thd-cq" id="thd-top">
            {/* ẢNH BÌA */}
            <header className={`thd-hero${hasHero ? " has" : ""}`} aria-label="Ảnh bìa">
              <div className="thd-hero-top">
                <p className="thd-eyebrow">{T.eyebrow}</p>
                <img className="thd-hero-xi" src={IMG.happiness} alt="Song hỷ" />
                <img className="thd-hero-title" src={IMG.title} alt="Tơ hồng kết duyên" />
                <h1 className="thd-hero-names">
                  <span ref={heroFit}>
                    {W.groom.short}
                    <span className="thd-heart" aria-hidden>♥</span>
                    <span className="thd-sr"> &amp; </span>
                    {W.bride.short}
                  </span>
                </h1>
              </div>
              {MAIN && (
                <div className="thd-hero-photo">
                  <img src={MAIN} alt={`${W.groom.short} & ${W.bride.short}`} decoding="async" />
                </div>
              )}
            </header>

            {/* LỜI MỜI */}
            <section className="thd-guest">
              <p className="thd-sal">{T.salutation}</p>
              <div className="thd-ornament thd-panel thd-guest-box">
                <span ref={guestFit}>{T.guest}</span>
              </div>
              <div className="thd-intro-text">{T.introText}</div>
            </section>

            {/* HAI BÊN GIA ĐÌNH */}
            {fams.length > 0 && (
              <section className="thd-fam">
                <h2 className="thd-h2">{T.families}</h2>
                <div className={`thd-fam-grid ${fams.length > 1 ? "two" : "one"}`}>
                  {fams.map((f, i) => (
                    <div key={f.title} className={`thd-fam-col${i > 0 ? " div" : ""}`}>
                      <h3>{f.title}</h3>
                      <div className="ps">{f.parents.filter((x) => x.trim()).map((x) => <p key={x}>{x}</p>)}</div>
                      {f.addr && <div className="ad">{f.addr}</div>}
                    </div>
                  ))}
                </div>
                <Asset src={IMG.dragon} className="thd-fam-art" />
              </section>
            )}

            {/* LỄ THÀNH HÔN */}
            {showCeremony && cer && (
              <section className="thd-ev">
                <h2 className="thd-h2">{T.events}</h2>
                <article className="thd-ev-card">
                  <div className="thd-ev-l">
                    <h3>{W.ceremony.label}</h3>
                    <p>
                      {capVi(cer.weekday)}, {pad(cer.day)}.{pad(cer.m)}.{cer.y}
                      {W.ceremony.time && <><br />{W.ceremony.time}</>}
                    </p>
                    {W.ceremony.lunar && <p>{paren(W.ceremony.lunar)}</p>}
                    {W.ceremony.place && <p className="pl">{W.ceremony.place}</p>}
                    {showMap && W.ceremony.mapUrl && (
                      <a className="thd-btn-dir" href={W.ceremony.mapUrl} target="_blank" rel="noopener noreferrer">{T.directions} <Arrow /></a>
                    )}
                  </div>
                  <Asset src={IMG.house} className="thd-ev-img" />
                </article>
              </section>
            )}

            {/* THÔNG TIN TIỆC */}
            {par && (
              <section className="thd-rc">
                <div className="bar" aria-hidden />
                <p className="eb">{T.recEyebrow}</p>
                <h2>{T.recTitle}</h2>
                <p className="intro">{T.recIntro}</p>
                {W.party.time && <p className="at">{T.atTime}<strong>{W.party.time}</strong></p>}
                <div className="thd-dategrid">
                  <span>{par.weekday}</span>
                  <strong>{day}</strong>
                  <span>{T.month} {pad(par.m)}<br />{par.y}</span>
                </div>
                {W.party.lunar && <p className="thd-lunar">{W.party.lunar}</p>}
                <p className="thd-xi" aria-hidden>囍</p>
                {(W.party.place || W.party.address) && (
                  <>
                    <p className="vl">{T.venueLabel}</p>
                    {W.party.place && <h3>{W.party.place}</h3>}
                    {W.party.address && <div className="addr">{W.party.address}</div>}
                  </>
                )}
                {showMap && W.party.mapEmbed && (
                  <iframe className="thd-map" src={W.party.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" title="Bản đồ địa điểm tiệc cưới" />
                )}
                {showMap && W.party.mapUrl && (
                  <a className="thd-btn-map" href={W.party.mapUrl} target="_blank" rel="noopener noreferrer">{T.mapDirections} <Arrow /></a>
                )}
                {(W.party.guestTime || W.party.startTime) && (
                  <div className="thd-times">
                    {W.party.guestTime && <div><span>{T.guestArrival}</span><b>{W.party.guestTime}</b></div>}
                    {W.party.startTime && <div><span>{T.partyStart}</span><b>{W.party.startTime}</b></div>}
                  </div>
                )}
                {on("countdown") && cd && left !== null && left > 0 && (
                  <div className="thd-cd">
                    <span className="l">{T.countdown}</span>
                    <div className="v" suppressHydrationWarning>
                      Còn {cd.d} ngày {pad(cd.h)} giờ {pad(cd.m)} phút {pad(cd.s)} giây
                    </div>
                  </div>
                )}
                {W.party.calendarUrl && (
                  <a className="thd-cal" href={W.party.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal} <Arrow /></a>
                )}
              </section>
            )}

            {/* LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section>
                <h2 className="thd-ornament thd-panel thd-sch-title"><span style={{ display: "block" }}>{T.schedule}</span></h2>
                <div className="thd-sch">
                  <svg className="thd-thread" viewBox="0 0 25 420" preserveAspectRatio="none" aria-hidden focusable="false">
                    <path d="M20 0C0 35 12 66 10 95S13 290 11 340 9 391 23 420" fill="none" stroke="#b21b24" strokeWidth="1.35" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <ol>
                    {W.schedule.map((x, i) => (
                      <li key={`${x.t}-${i}`}>
                        <time>{x.t}</time>
                        <Asset src={IMG.knot} />
                        <span>{x.n}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {/* ALBUM */}
            {on("album") && PHOTOS.length > 0 && (
              <section className="thd-album">
                <h2 className="thd-sr">{T.album}</h2>
                <div className="thd-album-grid">
                  {albumShown.map((u, i) => (
                    <button key={`${u}-${i}`} type="button" className={`thd-ph${i === 0 ? " first" : ""}`} onClick={() => setLb(i)} aria-label={`Xem lớn ảnh ${i + 1}`}>
                      <img src={u} alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" style={{ objectPosition: posOf(POS[i], i === 0 ? 12 : 22) }} />
                    </button>
                  ))}
                </div>
                {PHOTOS.length > 1 && (
                  <button type="button" className="thd-link" onClick={() => setLb(PHOTOS.length > ALBUM_FIRST ? ALBUM_FIRST : 0)}>{T.albumMore} <Arrow /></button>
                )}
              </section>
            )}

            {/* SỔ LƯU BÚT */}
            {hasGuestbook && (
              <section className="thd-gb thd-panel" style={{ marginTop: PHOTOS.length > 0 && on("album") ? "21cqw" : "11cqw" }}>
                <h2>{T.wishes}</h2>
                {saved > 0 && <p key={saved} className="saved" role="status" aria-live="polite">{T.wishSaved}</p>}
                <div ref={listRef} className="thd-gb-list" aria-live="polite">
                  {wishes.length === 0 ? (
                    <p className="thd-gb-empty">{T.wishesEmpty}</p>
                  ) : (
                    <>
                      {visibleWishes.map((x, i) => (
                        <article className="thd-gb-item" key={`${x.at}-${i}`}>
                          <span className="q" aria-hidden>“</span>
                          <p className="msg">{x.text}</p>
                          <p className="by">— {x.name}</p>
                        </article>
                      ))}
                      {wishes.length > shown && <button type="button" className="thd-gb-more" onClick={() => setShown((n) => n + PAGE)}>{T.more}</button>}
                    </>
                  )}
                </div>
                <button type="button" className="thd-link" onClick={() => setDlg("wish")}>{T.wishOpen} <Arrow /></button>
              </section>
            )}

            {/* RSVP */}
            {on("rsvp") && (
              <section className="thd-rsvp">
                <img src={IMG.happiness} alt="" aria-hidden loading="lazy" decoding="async" />
                <h2>{T.rsvpTitle}</h2>
                <p>{T.rsvpIntro}</p>
                <button type="button" className="thd-btn" onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}>
                  <span>{T.rsvpSend}</span><Arrow />
                </button>
              </section>
            )}

            {/* PHONG BÌ MỪNG CƯỚI */}
            {on("gifts") && W.gifts.length > 0 && (
              <section className="thd-gift">
                <h2 className="thd-h2">{T.gifts}</h2>
                <p className="thd-gift-sub">{T.giftsSub}</p>
                <button type="button" className="thd-gift-btn" onClick={() => { setGiftIdx(0); setDlg("gift"); }} aria-label={T.giftDialog}>
                  <span className="thd-gift-shadow" aria-hidden />
                  <span className="thd-gift-sp a" aria-hidden>✦</span>
                  <span className="thd-gift-sp b" aria-hidden>✦</span>
                  <span className="thd-gift-sp c" aria-hidden>✦</span>
                  <span className="thd-gift-sp d" aria-hidden>✦</span>
                  <Asset src={IMG.envelope} className="thd-gift-card" />
                  <span className="thd-gift-hint">{T.giftHint}</span>
                </button>
              </section>
            )}

            {/* CHÂN TRANG */}
            <footer className="thd-foot">
              <Asset src={IMG.pattern} className="bg" />
              {W.closing && <div className="tx">{W.closing}</div>}
              <img className="art" src={IMG.footer} alt={T.footerAlt} loading="lazy" decoding="async" />
              <a className="top" href="#thd-top" onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{T.backToTop} ↑</a>
            </footer>
          </div>
        </main>
      </div>

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="thd-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <img src={PHOTOS[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
          <div className="cnt">{lb + 1} / {PHOTOS.length}</div>
        </div>
      )}

      {/* HỘP THOẠI */}
      {dlg !== null && (
        <div className="thd-mo" onClick={() => setDlg(null)}>
          <div className="thd-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="thd-dlg-x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "wish" && (
              <>
                <h2>{T.wishes}</h2>
                <form onSubmit={sendWish}>
                  <label>{T.wishName}
                    <input className="thd-in" type="text" placeholder={T.wishNamePh} required maxLength={150} value={wish.name} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                  </label>
                  <label>{T.wishText}
                    <textarea className="thd-in" placeholder={T.wishTextPh} required rows={4} maxLength={1000} value={wish.text} disabled={sending} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                  </label>
                  {wishError && <p className="thd-err" role="alert">{wishError}</p>}
                  <div className="thd-acts">
                    <button type="button" className="thd-ai" onClick={suggest} disabled={sending} title={T.wishAi} aria-label={T.wishAi}>🪄</button>
                    <button type="submit" className="thd-go" disabled={sending}><span>{sending ? T.wishSending : T.wishSend}</span><Arrow /></button>
                  </div>
                </form>
              </>
            )}

            {dlg === "rsvp" && (
              <>
                <h2>{rsvpDone ? "Cảm ơn bạn" : T.rsvpTitle}</h2>
                {rsvpDone ? (
                  <>
                    <p className="thd-sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                    <div className="thd-acts"><button type="button" className="thd-go" onClick={() => setDlg(null)}>{T.close}</button></div>
                  </>
                ) : (
                  <>
                    <label>Họ và tên
                      <input className="thd-in" type="text" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} />
                    </label>
                    <div className="thd-rd">
                      {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                        <label key={v} className={rsvp.attend === v ? "on" : ""}>
                          <input type="radio" name="thd-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
                        </label>
                      ))}
                    </div>
                    {rsvp.attend === "yes" && (
                      <label style={{ marginTop: 24 }}>Số người đi cùng
                        <select className="thd-in" value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>
                          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} người</option>)}
                        </select>
                      </label>
                    )}
                    <div className="thd-acts"><button type="button" className="thd-go" onClick={sendRsvp}><span>{T.rsvpSend}</span><Arrow /></button></div>
                  </>
                )}
              </>
            )}

            {dlg === "gift" && gift && (
              <>
                <h2>{T.giftDialog}</h2>
                {W.gifts.length > 1 && (
                  <div className="thd-seg">
                    {W.gifts.map((g, i) => <button key={i} type="button" className={giftIdx === i ? "on" : ""} onClick={() => setGiftIdx(i)}>{g.who}</button>)}
                  </div>
                )}
                <div className="thd-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR" /> : T.noQr}</div>
                <div className="thd-bank">
                  <b>{gift.bank}</b>
                  <div className="no"><span>{gift.no}</span><button type="button" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button></div>
                  <div>{gift.name}</div>
                </div>
                <div className="thd-acts"><button type="button" className="thd-go" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
