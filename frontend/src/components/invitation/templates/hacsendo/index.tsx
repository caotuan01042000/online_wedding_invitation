"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Cormorant_Garamond, Great_Vibes, Montserrat } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toHacSenDo } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Font dự phòng (khi chưa copy font gốc vào public/hacsendo/font). Có đủ bộ ký tự tiếng Việt. */
const serif = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-hsd-serif" });
const script = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-hsd-script" });
const sans = Montserrat({ subsets: ["vietnamese", "latin"], weight: ["300", "400", "600", "700"], variable: "--f-hsd-sans" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH + FONT TRANG TRÍ (đặt trong frontend/public/hacsendo/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   images/bg-paper.webp     : nền giấy (lặp lại)
   images/bird1-3.webp      : chim hạc trang trí      images/decor-flower(2).webp : hoa sen mờ
   images/decor1.webp, decor2.webp : mây hai góc ảnh bìa    images/decor3.webp : sợi chỉ hỷ
   images/chuhy.webp (đỏ), chuhuy-trang.webp (trắng) : chữ Hỷ
   images/ring.webp         : nhẫn cưới ngăn cách     images/present.webp : hộp quà mừng
   images/icon-tl1.webp, icon-tl2.webp : icon lịch trình
   font/SVN-Betalisa.woff2 (chữ viết tay), HacSen-CormorantGaramond-{Medium,SemiBold,Bold}.woff2,
   font/HacSen-Montserrat-Regular.woff2
   Ảnh bìa: kind "cover". Ảnh chính: "hero". Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/hacsendo/";
const IMG = {
  paper: `${B}images/bg-paper.webp`,
  cloudL: `${B}images/decor1.webp`, cloudR: `${B}images/decor2.webp`, thread: `${B}images/decor3.webp`,
  crane1: `${B}images/bird1.webp`, crane2: `${B}images/bird2.webp`, crane3: `${B}images/bird3.webp`,
  lotus: `${B}images/decor-flower.webp`, lotusLg: `${B}images/decor-flower2.webp`,
  hyRed: `${B}images/chuhy.webp`, hyWhite: `${B}images/chuhuy-trang.webp`,
  rings: `${B}images/ring.webp`, present: `${B}images/present.webp`,
  tl: [`${B}images/icon-tl1.webp`, `${B}images/icon-tl2.webp`],
};

// Mặc định theo mẫu Hạc Sen Đỏ. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#83040d", deep: "#6d0208" };

const T = {
  intro: "Trân trọng báo tin", introMsg: "Lễ thành hôn của con chúng tôi",
  salutation: "Thân mời", guest: "Quý khách", open: "Mở thiệp",
  heldAt: "Tổ chức vào lúc", hour: "giờ", month: "Tháng", year: "Năm", addr: "Địa chỉ: ",
  directions: "Chỉ đường", rsvpOpen: "Xác nhận tham dự", rsvpSend: "Gửi xác nhận",
  saveTheDate: "Save the date", timeline: "Timeline",
  gallery: ["Our", "moments", "of love"],
  guestbook: "Sổ lưu bút", guestbookSub: "Cảm ơn bạn rất nhiều vì đã gửi những lời chúc mừng tốt đẹp nhất đến đám cưới của chúng tôi!",
  wishName: "Tên của bạn", wishText: "Lời chúc của bạn", wishSend: "GỬI LỜI CHÚC", wishSending: "ĐANG GỬI...",
  wishSaved: "Lời chúc của bạn đã được gửi thành công!", wishEmpty: "Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc!",
  wishAi: "Gợi ý lời chúc", more: "Xem thêm", countdown: "Time",
  gifts: "Hộp mừng cưới", giftsSub: "Cảm ơn tình cảm của mọi người đã dành cho chúng mình!", giftDialog: "Quà cưới",
  thanks: "Thank you!", close: "Đóng", noQr: "Chưa có ảnh QR", copy: "Sao chép", copied: "Đã chép",
  play: "Phát nhạc", pause: "Tạm dừng nhạc", hint: "Chạm để phát nhạc",
};
const WEEK = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];
const PAGE = 10; // số lời chúc hiện mỗi lần

/* Hoa rơi ở màn hình phong bì: vị trí cố định (không random) để tránh lệch SSR */
const FALL = [
  { left: 67.8, color: "#aa6768", size: 15.3, sway: 21.4, dur: 19.2, delay: -7.9 },
  { left: 81.1, color: "#8d3435", size: 23.4, sway: -20.7, dur: 24.3, delay: -22.4 },
  { left: 92, color: "#ffffff", size: 13.9, sway: -9.8, dur: 25.7, delay: -20 },
  { left: 93.7, color: "#ffffff", size: 15, sway: 20.3, dur: 20, delay: -2.1 },
  { left: 77.5, color: "#f4c7c3", size: 12.3, sway: 13.9, dur: 21.4, delay: -14.4 },
  { left: 27.5, color: "#8d3435", size: 12.8, sway: -3.9, dur: 21.3, delay: -7.8 },
  { left: 75.2, color: "#c69a9a", size: 11.4, sway: -22.5, dur: 19.7, delay: -4 },
  { left: 54.4, color: "#f4c7c3", size: 16.6, sway: -29, dur: 25.6, delay: -4.9 },
  { left: 47.3, color: "#8d3435", size: 23.6, sway: 14.6, dur: 20.6, delay: -8.8 },
  { left: 40.1, color: "#ffffff", size: 13.5, sway: 18.1, dur: 22, delay: -4.4 },
  { left: 12.6, color: "#8d3435", size: 11.5, sway: -19.5, dur: 20.1, delay: -6.8 },
  { left: 10.2, color: "#aa6768", size: 23.9, sway: -0.4, dur: 23.2, delay: -1.9 },
];
const BURST = ["#83040d", "#8d3435", "#aa6768", "#c69a9a", "#e2cccc", "#f4c7c3", "#ffffff"];
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const HEART_SM = "m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15";

/* Toàn bộ CSS lấy từ mẫu gốc (hsd-*), thêm phần phong bì, hộp thoại, lightbox, nút nhạc. */
const CSS = `
/* ===== CSS GỐC CỦA MẪU HẠC SEN ĐỎ ===== */
.hsd-root{--hsd-primary: rgb(131, 4, 13);--hsd-primary-raw: 131, 4, 13;--hsd-on-primary: rgb(255, 255, 255);--hsd-deep: rgb(109, 2, 8);--hsd-serif: "HacSen Cormorant", "Cormorant Garamond", "Times New Roman", serif;--hsd-script: "SVN Betalisa", "The Nautigal", cursive;--hsd-sans: "HacSen Montserrat", "Montserrat", sans-serif;max-width:480px;margin:auto;background-color:#fff;overflow:hidden;position:relative;width:100%;font-family:var(--hsd-serif);font-variant-numeric:lining-nums;font-size:16px;font-weight:400;line-height:1.5;color:#212529;text-align:left;-webkit-text-size-adjust:100%}
.hsd-root :is(h1,h2,h3){margin-top:0;margin-bottom:.5rem;font-weight:500;line-height:1.2;font-family:inherit}
.hsd-root p{margin-top:0;margin-bottom:1rem}
.hsd-root img{display:inline;vertical-align:middle;max-width:100%;height:auto}
.hsd-root a{color:inherit;text-decoration:none}
.hsd-root table{caption-side:bottom;border-collapse:collapse}
.hsd-root :is(tbody,td,th,tr){border-color:inherit;border-style:solid;border-width:0}
.hsd-paper{position:relative}
.hsd-paper:before{content:"";position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;background-image:url(/hacsendo/images/bg-paper.webp);background-repeat:repeat;background-position:left top;background-origin:content-box;background-size:contain;filter:brightness(104%);pointer-events:none}
.hsd-paper>.hsd-inner{position:relative;z-index:1}
.hsd-shade:before{content:"";display:block;position:absolute;left:0;bottom:0;width:100%;height:50%;background-image:linear-gradient(#fff0,rgb(var(--hsd-primary-raw)));pointer-events:none}
.hsd-t-shadow{text-shadow:1px 1px 2px var(--hsd-primary),var(--hsd-primary) 1px 0 10px}
.hsd-banner{aspect-ratio:420 / 647;background-size:cover;background-position:center top;background-repeat:no-repeat;position:relative;text-align:center}
.hsd-banner.hsd-shade:before{height:60%}
.hsd-banner .hsd-decor{position:absolute}
.hsd-banner .hsd-decor1{width:112px;left:-36px;bottom:25%}
.hsd-banner .hsd-decor2{width:137px;right:-30px;bottom:-20px}
.hsd-banner .hsd-name-wrapper{position:absolute;bottom:14%;text-align:center;width:100%}
.hsd-root .hsd-banner .hsd-wedding-name{font-family:var(--hsd-script);font-size:40px;color:#fff;text-align:left;display:inline-block;word-break:break-word;line-height:1.2}
.hsd-banner .hsd-wedding-name .hsd-name-shadow{opacity:0;font-size:55%}
.hsd-banner .hsd-wedding-name .hsd-and{font-size:60%;margin-right:10px}
.hsd-banner .hsd-wedding-date{font-family:var(--hsd-serif);font-size:18px;line-height:1.6;color:#fff;letter-spacing:3px;text-align:center;position:absolute;bottom:15px;width:100%}
.hsd-info{padding-bottom:50px}
.hsd-info .hsd-quote{font-family:var(--hsd-sans);font-size:13px;line-height:2;color:#000;text-align:center;padding:30px 12px 5px;white-space:pre-line}
.hsd-info .hsd-groombride{position:relative}
.hsd-info .hsd-groombride .hsd-crane1{opacity:.25;position:absolute;right:-50px;top:-20px;width:200px}
.hsd-info .hsd-groombride .hsd-crane2{opacity:.25;position:absolute;left:-50px;bottom:-60px;height:250px;width:auto}
.hsd-info .hsd-groombride .hsd-lotus{position:absolute;top:50%;transform:translateY(-60%);width:280px;right:-20px;opacity:.25}
.hsd-info .hsd-gb-wrapper .hsd-gb-label{font-size:19px;line-height:1;color:var(--hsd-primary);padding:16px;text-transform:uppercase}
.hsd-info .hsd-gb-wrapper.hsd-second{text-align:right;margin-top:50px}
.hsd-info .hsd-gb-wrapper.hsd-second .hsd-gb-box{margin-left:auto}
.hsd-info .hsd-gb-box{width:80%;position:relative}
.hsd-info .hsd-gb-box>img{display:block;width:100%;aspect-ratio:12 / 13;object-fit:cover;object-position:center top}
.hsd-info .hsd-gb-box .hsd-gb-info{padding:16px;color:#fff;left:0;top:0;position:absolute;height:100%;width:100%;display:flex;flex-direction:column;justify-content:space-between}
.hsd-info .hsd-gb-box .hsd-fullname{font-family:var(--hsd-script);font-size:32px;line-height:1.6}
.hsd-info .hsd-gb-box .hsd-des{font-family:var(--hsd-sans);font-size:11px;line-height:2;text-align:justify;white-space:pre-line}
.hsd-info .hsd-lovestory{margin-top:80px;color:var(--hsd-on-primary);background-color:var(--hsd-deep);border-radius:24px;padding:50px 24px;position:relative}
.hsd-info .hsd-lovestory .hsd-ls-title{padding-left:24px;margin-bottom:15px}
.hsd-info .hsd-lovestory .hsd-ls-title span{display:inline-block}
.hsd-info .hsd-lovestory .hsd-ls-title .hsd-ls-script{font-family:var(--hsd-script);font-size:40px;line-height:1.6;text-align:left;transform:translate(16px,-20px) rotate(-8deg)}
.hsd-info .hsd-lovestory .hsd-ls-title .hsd-ls-caps{font-size:18px;line-height:1.6;letter-spacing:1px;text-align:center;text-transform:uppercase}
.hsd-info .hsd-lovestory .hsd-ls-content{font-family:var(--hsd-sans);font-size:11px;line-height:2;text-align:justify;white-space:pre-line}
.hsd-info .hsd-lovestory .hsd-ls-extra{position:absolute;height:135px;width:55px;text-align:center;padding-bottom:8px;background-color:var(--hsd-deep);bottom:-136px;right:50px}
.hsd-info .hsd-lovestory .hsd-ls-extra img{position:absolute;width:35px;bottom:10px;left:10px}
.hsd-info .hsd-lovestory .hsd-crane3{bottom:-250px;right:60px;position:absolute;opacity:.25;width:167px}
.hsd-info .hsd-parents{padding:0 24px}
.hsd-info .hsd-parents .hsd-p-title:before{content:"";display:block;height:80px;width:2px;background-color:var(--hsd-primary)}
.hsd-info .hsd-parents .hsd-p-title>div{display:inline-block;font-size:19px;line-height:1.4;color:var(--hsd-primary);letter-spacing:1px;text-align:left;text-transform:uppercase;margin:8px 0;font-weight:700}
.hsd-info .hsd-parents .hsd-p-title.hsd-has-guest>div{font-size:14px;text-transform:none}
.hsd-info .hsd-parents .hsd-p-title.hsd-has-guest>div:last-child{margin-top:0}
.hsd-info .hsd-parents .hsd-guest-label{text-transform:uppercase}
.hsd-info .hsd-parents .hsd-guest-name{margin-top:5px;margin-bottom:0}
.hsd-info .hsd-parents .hsd-guest-name>div{display:inline-block;font-weight:600;line-height:1.8;color:#212529;font-size:24px;position:relative;font-family:HacSen Dancing,Dancing Script,cursive;text-transform:none;letter-spacing:normal}
.hsd-info .hsd-parents .hsd-guest-name>div:after{content:"";display:inline-block;border-bottom:2px dotted var(--hsd-primary);padding:0 32px;width:100%;position:absolute;bottom:0;left:0;box-sizing:content-box}
.hsd-info .hsd-parents .hsd-p-content{position:relative;padding:8px 0 8px 30px}
.hsd-info .hsd-parents .hsd-p-content:before{position:absolute;left:0;top:0;height:100%;content:"";display:block;width:2px;background-color:var(--hsd-primary)}
.hsd-info .hsd-parents .hsd-parent-box{font-family:var(--hsd-sans);color:#000;font-size:13px;text-align:left;line-height:1.8}
.hsd-info .hsd-parents .hsd-parent-box+.hsd-parent-box,.hsd-info .hsd-parents .hsd-parent-box+.hsd-parent-message{margin-top:20px}
.hsd-info .hsd-parents .hsd-parent-box .hsd-name{font-weight:700}
.hsd-info .hsd-parents .hsd-parent-message{white-space:pre-line}
.hsd-info .hsd-parents .hsd-children{font-size:18.75px;line-height:1.4;color:var(--hsd-primary);letter-spacing:1px;text-align:left;text-transform:uppercase;margin:12px 0;font-weight:700}
.hsd-info .hsd-divider-img{text-align:center;margin-top:30px;margin-bottom:40px}
.hsd-info .hsd-divider-img img{width:80px}
.hsd-details.hsd-multiple{padding:0 10px}
.hsd-details.hsd-multiple .hsd-event{border:1px dashed var(--hsd-primary);border-radius:30px;padding-bottom:16px}
.hsd-details.hsd-multiple .hsd-event+.hsd-event{margin-top:50px}
.hsd-details.hsd-multiple .hsd-event .hsd-event-title{font-size:22px;margin-top:-20px}
.hsd-details.hsd-multiple .hsd-event .hsd-event-title>div{display:inline-block;background:var(--hsd-primary);color:var(--hsd-on-primary);padding:8px 16px;border-radius:12px;margin-bottom:5px}
.hsd-event{color:var(--hsd-primary);padding:0 10px}
.hsd-event .hsd-event-title{font-size:24px;line-height:1;text-align:center;text-transform:uppercase;white-space:pre-line}
.hsd-event .hsd-event-time{font-size:min(24px,6.2vw);line-height:1;text-align:center;text-transform:uppercase;white-space:nowrap}
.hsd-event .hsd-event-time span{font-size:min(34px,8.8vw)}
.hsd-event .hsd-event-dow{font-weight:600;font-size:20px;letter-spacing:2px;text-align:center;text-transform:uppercase;margin-top:20px}
.hsd-event .hsd-event-date{display:flex;align-items:center;justify-content:center;gap:8px}
.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year){font-weight:500;font-size:18px;line-height:1.6;text-align:center;position:relative;padding:0 12px;text-transform:uppercase}
.hsd-event .hsd-event-date .hsd-month{letter-spacing:0}
.hsd-event .hsd-event-date .hsd-year{letter-spacing:2px}
.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year) span{font-size:26px}
.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year):before,.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year):after{content:"";position:absolute;left:0;width:100%}
.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year):before{bottom:-5px;border-bottom:1px solid var(--hsd-primary)}
.hsd-event .hsd-event-date :is(.hsd-month,.hsd-year):after{top:-5px;border-top:1px solid var(--hsd-primary)}
.hsd-event .hsd-event-date .hsd-day{font-weight:600;font-size:46.54px;letter-spacing:2px;text-align:center}
.hsd-event .hsd-event-lunar{margin-top:10px;font-size:16px;font-style:italic;line-height:1.6;text-align:center}
.hsd-event .hsd-event-location{text-align:center;margin-top:24px}
.hsd-event .hsd-event-location .hsd-venue{font-size:19px;line-height:1.6;font-weight:700;text-align:center;text-transform:uppercase;white-space:pre-line}
.hsd-event .hsd-event-location .hsd-address{font-family:var(--hsd-sans);font-size:14px;line-height:1.6;margin-top:12px;text-align:center;white-space:pre-line}
.hsd-event .hsd-event-location .hsd-map-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:16px;font-weight:700;text-transform:uppercase;font-size:17px;line-height:1.6;text-align:center;gap:3px}
.hsd-rsvp{text-align:center;margin-top:40px}
.hsd-rsvp button{font-family:var(--hsd-sans);background-color:var(--hsd-primary);color:#fff;text-transform:uppercase;font-size:16px;min-width:160px;font-weight:600;padding:.375rem .75rem;border-radius:.375rem;line-height:1.5;cursor:pointer}
.hsd-calendar{text-align:center;position:relative;padding:50px 8px;background-color:var(--hsd-deep)}
.hsd-root .hsd-calendar .hsd-section-title{font-size:60px;color:var(--hsd-on-primary);text-align:center;font-family:var(--hsd-script);margin-bottom:16px;line-height:1}
.hsd-calendar .hsd-calendar-header{font-family:var(--hsd-sans);text-transform:uppercase;color:var(--hsd-on-primary);font-size:18px;margin-bottom:0}
.hsd-calendar .hsd-mini-calendar{position:relative;margin:auto;font-family:var(--hsd-sans);max-width:360px;color:var(--hsd-on-primary)}
.hsd-calendar .hsd-mini-calendar table{width:100%;border-bottom:1px solid transparent}
.hsd-calendar .hsd-mini-calendar th{text-align:center;padding:8px 0;border-top:1px solid transparent;border-bottom:1px solid transparent;font-size:.9em;font-weight:400;text-transform:uppercase}
.hsd-calendar .hsd-mini-calendar td{padding:0;height:35px;text-align:center}
.hsd-calendar .hsd-today{display:inline-block;width:30px;height:30px;position:relative;text-align:center;padding:0;vertical-align:middle}
.hsd-calendar .hsd-today .hsd-heart{font-size:36px;line-height:1;position:absolute;z-index:0;top:-3px;left:-3px}
.hsd-calendar .hsd-today .hsd-heart svg{display:inline-block;width:1em;height:1em;vertical-align:-.125em}
.hsd-calendar .hsd-today .hsd-day{display:block;font-weight:700;position:relative}
.hsd-timeline-section{padding:50px 0}
.hsd-root .hsd-timeline-section .hsd-section-title{font-size:60px;line-height:1.6;margin-bottom:0;color:var(--hsd-primary);text-align:center;font-family:var(--hsd-script)}
.hsd-timeline{position:relative}
.hsd-timeline:before{content:"";display:block;width:1px;height:100%;position:absolute;left:50%;transform:translate(-50%);background-color:var(--hsd-primary)}
.hsd-timeline .hsd-tl-line{position:relative;display:flex;align-items:center;gap:16px;padding:24px 0}
.hsd-timeline .hsd-tl-line:nth-child(2n){flex-flow:row-reverse}
.hsd-timeline .hsd-tl-line:nth-child(2n)>div:last-child{text-align:right}
.hsd-timeline .hsd-tl-line:nth-child(odd)>div:first-child{text-align:right}
.hsd-timeline .hsd-tl-img{flex:1 1 0%}
.hsd-timeline .hsd-tl-img img{width:70px}
.hsd-timeline .hsd-tl-dot{width:10px;height:10px;background:var(--hsd-primary);border-radius:10px}
.hsd-timeline .hsd-tl-content{color:var(--hsd-primary);flex:1 1 0%;text-transform:uppercase;font-family:var(--hsd-sans)}
.hsd-timeline .hsd-tl-content .hsd-tl-time{font-weight:600;line-height:1}
.hsd-gallery{padding:0 8px 50px;color:var(--hsd-primary)}
.hsd-gallery .hsd-gallery-head{padding-top:5px}
.hsd-gallery .hsd-gallery-head>img{width:100%;aspect-ratio:1 / 2;object-fit:cover}
.hsd-root .hsd-gallery .hsd-section-title{padding:12px 0;font-size:42px;line-height:1;margin-bottom:0;text-transform:uppercase;font-weight:600;color:var(--hsd-primary)}
.hsd-root .hsd-gallery .hsd-section-title>span{text-transform:none;font-family:var(--hsd-script);font-weight:500;line-height:1;font-size:70px}
.hsd-masonry{display:flex;align-items:flex-start;margin:0 -3px}
.hsd-masonry>div{width:50%}
.hsd-masonry .hsd-photo{display:block;width:100%;padding:3px;cursor:pointer;border:0;background:none}
.hsd-masonry .hsd-photo img{display:block;width:100%;height:auto}
.hsd-gift{position:relative;overflow:hidden;padding-bottom:50px}
.hsd-gift .hsd-inner{padding:0 16px 50px;border-bottom:1px dashed var(--hsd-primary)}
.hsd-root :is(.hsd-gift,.hsd-comments) .hsd-section-title{font-size:60px;line-height:1.6;margin-bottom:0;color:var(--hsd-primary);text-align:center;font-family:var(--hsd-script);font-weight:400}
.hsd-root :is(.hsd-gift,.hsd-comments) .hsd-section-subtitle{margin-bottom:24px;color:var(--hsd-primary);text-align:center;font-family:var(--hsd-sans);font-size:14px;margin-top:10px}
.hsd-gift .hsd-present-box{text-align:center}
.hsd-gift .hsd-present-inner{color:var(--hsd-primary);border:0;padding:16px;border-radius:8px;display:inline-block;margin:auto;cursor:pointer;background:none}
.hsd-gift .hsd-present-inner img{width:200px}
.hsd-comments{position:relative}
.hsd-comments>.hsd-lotus-large{position:absolute;opacity:.2;bottom:0;right:0;width:115%;display:block;transform:scale(1.2);pointer-events:none}
.hsd-comments .hsd-inner{padding:0 16px}
.hsd-comments .hsd-chuhy{text-align:center;margin-bottom:12px}
.hsd-comments .hsd-chuhy img{width:50px}
.hsd-comment-form{background-color:rgba(var(--hsd-primary-raw),.25);font-family:var(--hsd-sans);padding:16px}
@media screen and (min-width:600px){.hsd-comment-form{padding:24px}
}
.hsd-comment-form .hsd-form-group{margin-bottom:16px}
.hsd-comment-form .hsd-form-control{display:block;width:100%;padding:.375rem .75rem;font-size:1rem;font-weight:400;line-height:1.5;color:#212529;background-color:#fff;border:1px solid #dee2e6;border-radius:.375rem;font-family:inherit;appearance:none}
.hsd-comment-form .hsd-form-control:focus{border-color:#86b7fe;outline:0;box-shadow:0 0 0 .25rem #0d6efd40}
.hsd-comment-form textarea.hsd-form-control{min-height:calc(1.5em + .75rem + 2px);resize:vertical}
.hsd-comment-form .hsd-btns{display:flex;align-items:center;justify-content:center;gap:12px}
.hsd-comment-form .hsd-btn{background-color:var(--hsd-primary);color:#fff;text-transform:uppercase;font-size:14px;min-width:160px;padding:.375rem .75rem;border:1px solid transparent;border-radius:.375rem;line-height:1.5;cursor:pointer}
.hsd-comment-form .hsd-btn:disabled{opacity:.65;cursor:not-allowed}
.hsd-comment-form .hsd-btn-ai{display:grid;place-items:center;width:38px;height:38px;border-radius:.375rem;background:#fff;font-size:18px;cursor:pointer;border:0}
.hsd-comment-list{font-family:var(--hsd-sans);border:1px solid rgb(216,216,216);padding:16px 16px 0}
.hsd-comment-list .hsd-no-comments{padding-bottom:16px;text-align:center;font-size:14px;color:gray}
.hsd-comment-list .hsd-comment-box{padding:12px 8px;border-bottom:1px dashed rgb(216,216,216)}
.hsd-comment-list .hsd-comment-box+.hsd-comment-box{margin-top:12px}
.hsd-comment-list .hsd-comment-box .hsd-c-name{font-weight:600}
.hsd-comment-list .hsd-comment-box .hsd-c-time{font-size:14px;margin-bottom:3px}
.hsd-comment-list .hsd-comment-box .hsd-c-content{font-weight:300;font-size:14px;white-space:pre-line}
.hsd-comment-list .hsd-view-more{text-align:center;padding:12px 0}
.hsd-comment-list .hsd-view-more button{text-transform:uppercase;font-weight:700;color:#3f51b5;background:none;border:0;cursor:pointer}
.hsd-countdown{border:1px solid var(--hsd-primary);border-radius:16px;padding-bottom:10px;margin-top:100px;position:relative;margin-bottom:50px}
.hsd-countdown .hsd-countdown-title{font-family:var(--hsd-script);position:absolute;top:-30px;left:16px;z-index:1;color:var(--hsd-primary);font-size:40px;line-height:1}
.hsd-countdown .hsd-countdown-inner{display:flex;align-items:center;justify-content:center;font-weight:700}
.hsd-countdown :is(.hsd-box,.hsd-colon){font-size:44px;color:var(--hsd-primary)}
.hsd-countdown .hsd-colon{padding:0 12px}
.hsd-countdown .hsd-box{min-width:45px}
.hsd-thankyou{position:relative;padding:50px 0;background-color:var(--hsd-primary);color:var(--hsd-on-primary);text-align:center}
.hsd-thankyou .hsd-thankyou-inner{padding:0 24px}
.hsd-thankyou .hsd-thankyou-title{font-family:var(--hsd-script);font-size:40px}
.hsd-thankyou .hsd-thankyou-text{font-size:14px;line-height:1.6;text-align:center;margin-top:20px;white-space:pre-line}
.hsd-footer{max-width:480px;margin:auto}
@keyframes hsd-spin-cd{0%{transform:rotate(0)}
to{transform:rotate(360deg)}
}
@keyframes hsd-dance{0%,to{height:20%}
50%{height:100%}
}
@keyframes hsd-bounce-gentle{0%,to{transform:translateY(0)}
50%{transform:translateY(-8px)}
}
@keyframes hsd-ping-slow{0%{transform:scale(1);opacity:.6}
75%,to{transform:scale(1.8);opacity:0}
}
.hsd-music-bounce{animation:hsd-bounce-gentle 2s ease-in-out infinite}
.hsd-music-ping{animation:hsd-ping-slow 1.5s cubic-bezier(0,0,.2,1) infinite}
.hsd-music-spin{animation:hsd-spin-cd 3s linear infinite}
.hsd-music-dance-1{animation:hsd-dance .4s ease-in-out infinite}
.hsd-music-dance-2{animation:hsd-dance .4s ease-in-out .1s infinite}
.hsd-music-dance-3{animation:hsd-dance .4s ease-in-out .2s infinite}
.hsd-music-dance-4{animation:hsd-dance .4s ease-in-out .3s infinite}
@keyframes hsd-ambient-fall{0%{transform:translateY(-8vh) translate(0) rotate(0);opacity:0}
10%{opacity:.5}
50%{transform:translateY(48vh) translate(var(--sway, 20px)) rotate(180deg);opacity:.6}
92%{opacity:.45}
to{transform:translateY(105vh) translate(0) rotate(360deg);opacity:0}
}
@keyframes hsd-seal-pulse{0%,to{transform:translate(-50%,-50%) scale(1);box-shadow:0 4px 20px var(--shadow-color)}
50%{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 6px 35px var(--shadow-color)}
}
@keyframes hsd-shine{0%{left:-100%}
50%,to{left:100%}
}
@keyframes hsd-seal-break{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1;filter:brightness(1)}
30%{transform:translate(-50%,-50%) scale(1.15) rotate(5deg);opacity:.9;filter:brightness(1.3)}
60%{transform:translate(-50%,-50%) scale(1.05) rotate(-3deg);opacity:.5;filter:brightness(1.5)}
to{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}
}
@keyframes hsd-seal-ring{0%{transform:translate(-50%,-50%) scale(.8);opacity:.8}
to{transform:translate(-50%,-50%) scale(2.5);opacity:0}
}
@keyframes hsd-particle-burst{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}
15%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(var(--rot-start, 15deg))}
to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6) rotate(var(--rot-end, 180deg))}
}
@keyframes hsd-envelope-away{0%{transform:translateY(0) rotate(0);opacity:1}
15%{transform:translateY(10px) rotate(.5deg);opacity:1}
to{transform:translateY(-120vh) rotate(-2deg);opacity:0}
}
.hsd-intro-opening{pointer-events:none}
@keyframes hsd-pulse{0%,to{transform:scaleZ(1)}
50%{transform:scale3d(1.05,1.05,1.05)}
}
.hsd-pulse{animation:hsd-pulse 1s ease-in-out infinite}
@keyframes hsd-heartbeat{0%{transform:scale(1)}
14%{transform:scale(1.3)}
28%{transform:scale(1)}
42%{transform:scale(1.3)}
70%{transform:scale(1)}
}
.hsd-heartbeat{animation:hsd-heartbeat 1.3s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.hsd-pulse,.hsd-heartbeat{animation:none}
}
.hsd-wow:not([data-hsd-state]){visibility:hidden}
.hsd-wow[data-hsd-state=run]{animation-duration:1s;animation-fill-mode:both}
.hsd-wow.hsd-slow[data-hsd-state=run]{animation-duration:2s}
.hsd-wow.hsd-slower[data-hsd-state=run]{animation-duration:3s}
.hsd-fadeIn[data-hsd-state=run]{animation-name:hsd-fadeIn}
.hsd-fadeInUp[data-hsd-state=run]{animation-name:hsd-fadeInUp}
.hsd-fadeInLeft[data-hsd-state=run]{animation-name:hsd-fadeInLeft}
.hsd-fadeInRight[data-hsd-state=run]{animation-name:hsd-fadeInRight}
.hsd-fadeInUpSlow[data-hsd-state=run]{animation-name:hsd-fadeInUpSlow}
.hsd-fadeInDownSlow[data-hsd-state=run]{animation-name:hsd-fadeInDownSlow}
.hsd-fadeInLeftSlow[data-hsd-state=run]{animation-name:hsd-fadeInLeftSlow}
.hsd-fadeInRightSlow[data-hsd-state=run]{animation-name:hsd-fadeInRightSlow}
.hsd-bounceInRight[data-hsd-state=run]{animation-name:hsd-bounceInRight}
@keyframes hsd-fadeIn{0%{opacity:0}
to{opacity:1}
}
@keyframes hsd-fadeInUp{0%{opacity:0;transform:translate3d(0,100%,0)}
to{opacity:1;transform:translateZ(0)}
}
@keyframes hsd-fadeInLeft{0%{opacity:0;transform:translate3d(-100%,0,0)}
to{opacity:1;transform:translateZ(0)}
}
@keyframes hsd-fadeInRight{0%{opacity:0;transform:translate3d(100%,0,0)}
to{opacity:1;transform:translateZ(0)}
}
@keyframes hsd-fadeInUpSlow{0%{opacity:0;transform:translateY(20px)}
to{opacity:1;transform:translateY(0)}
}
@keyframes hsd-fadeInDownSlow{0%{opacity:0;transform:translateY(-20px)}
to{opacity:1;transform:translateY(0)}
}
@keyframes hsd-fadeInLeftSlow{0%{opacity:0;transform:translate3d(-5%,0,0)}
to{opacity:1;transform:translateZ(0)}
}
@keyframes hsd-fadeInRightSlow{0%{opacity:0;transform:translate3d(20px,0,0)}
to{opacity:1;transform:translateZ(0)}
}
@keyframes hsd-bounceInRight{0%,60%,75%,90%,to{animation-timing-function:cubic-bezier(.215,.61,.355,1)}
0%{opacity:0;transform:translate3d(3000px,0,0) scaleX(3)}
60%{opacity:1;transform:translate3d(-25px,0,0) scaleX(1)}
75%{transform:translate3d(10px,0,0) scaleX(.98)}
90%{transform:translate3d(-5px,0,0) scaleX(.995)}
to{transform:translateZ(0)}
}

/* ===== BỔ SUNG CHO NEXT.JS ===== */
@font-face{font-family:"SVN Betalisa";src:url(${B}font/SVN-Betalisa.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"HacSen Cormorant";src:url(${B}font/HacSen-CormorantGaramond-Medium.woff2) format("woff2");font-weight:500;font-style:normal;font-display:swap}
@font-face{font-family:"HacSen Cormorant";src:url(${B}font/HacSen-CormorantGaramond-SemiBold.woff2) format("woff2");font-weight:600;font-style:normal;font-display:swap}
@font-face{font-family:"HacSen Cormorant";src:url(${B}font/HacSen-CormorantGaramond-Bold.woff2) format("woff2");font-weight:700;font-style:normal;font-display:swap}
@font-face{font-family:"HacSen Montserrat";src:url(${B}font/HacSen-Montserrat-Regular.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
.hsd,.hsd-root{--hsd-serif:"HacSen Cormorant","Cormorant Garamond",var(--f-hsd-serif),"Times New Roman",serif;--hsd-script:"SVN Betalisa",var(--f-hsd-script),"The Nautigal",cursive;--hsd-sans:"HacSen Montserrat","Montserrat",var(--f-hsd-sans),sans-serif}
.hsd{min-height:100vh;background:#333;font-family:var(--hsd-serif);font-variant-numeric:lining-nums}
.hsd *,.hsd *:before,.hsd *:after{box-sizing:border-box}
.hsd button,.hsd input,.hsd textarea,.hsd select{font:inherit;color:inherit}
.hsd :focus-visible{outline:2px solid var(--hsd-primary);outline-offset:2px}
.hsd-intro :focus-visible{outline-color:#fff}
.hsd-root{min-height:100vh}
.hsd-root h1,.hsd-root h2,.hsd-root h3{font-weight:500}
.hsd-root .hsd-section-title{font-weight:400}
@media(prefers-reduced-motion:reduce){.hsd-wow{animation:none!important}.hsd-intro *{animation-duration:.01ms!important}}

/* ===== PHONG BÌ (màn hình mở thiệp) ===== */
.hsd-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(to bottom right,#b0202a,var(--hsd-primary),#5a0206);font-family:var(--hsd-serif);font-variant-numeric:lining-nums}
.hsd-fall{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.hsd-fall>div{position:absolute;top:-30px}
.hsd-burst{position:absolute;inset:0;z-index:100;pointer-events:none}
.hsd-burst>div{position:absolute;left:50%;top:50%}
.hsd-env{position:relative;z-index:10}
.hsd-env.away{animation:hsd-envelope-away .8s ease-in forwards}
.hsd-env-in{position:relative;width:min(310px,90vw)}
@media(min-width:640px){.hsd-env-in{width:min(340px,92vw)}}
@media(min-width:768px){.hsd-env-in{width:520px}}
@media(min-width:1024px){.hsd-env-in{width:600px}}
.hsd-seal{position:absolute;left:50%;top:50px;z-index:30;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle at 30% 30%,#b0202a,rgb(90,2,6));--shadow-color:rgba(131,4,13,.5);box-shadow:0 4px 20px rgba(131,4,13,.5),inset 0 2px 4px rgba(255,255,255,.3);animation:hsd-seal-pulse 2s ease-in-out infinite}
.hsd-seal.break{animation:hsd-seal-break .5s cubic-bezier(.4,0,.2,1) forwards}
.hsd-seal svg{width:28px;height:28px;fill:#fff7f2}
.hsd-seal-ring{position:absolute;left:50%;top:50px;z-index:29;width:56px;height:56px;border-radius:50%;border:3px solid var(--hsd-primary);transform:translate(-50%,-50%);pointer-events:none;animation:hsd-seal-ring .6s ease-out forwards}
.hsd-paper-card{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2),0 0 40px rgba(131,4,13,.15)}
.hsd-paper-bg{position:absolute;inset:0;overflow:hidden;border-radius:8px;background-color:#fbf8f5;background-image:url(${IMG.paper});border:1px solid rgba(131,4,13,.15)}
.hsd-paper-bg img{position:absolute;pointer-events:none}
.hsd-paper-bg .glow{position:absolute;inset:0;background:radial-gradient(ellipse at center top,rgba(131,4,13,.2) 0%,transparent 70%);opacity:0;transition:opacity .3s}
.hsd-paper-bg.on .glow{opacity:1}
.hsd-env-body{position:relative;z-index:10;padding:96px 24px 48px;text-align:center}
@media(min-width:768px){.hsd-env-body{padding-bottom:40px}}
.hsd-env-hy{display:block;width:56px;margin:0 auto 12px}
.hsd-env-names{display:flex;flex-direction:column;align-items:center;margin:0 0 12px;font-family:var(--hsd-script);font-weight:400;font-size:40px;line-height:1.15;color:var(--hsd-primary)}
.hsd-env-names span{display:block;width:100%;text-align:center;overflow-wrap:anywhere}
.hsd-env-names .amp{margin:2px 0;font-size:26px;line-height:1}
@media(min-width:640px){.hsd-env-names{font-size:44px}}
.hsd-env-date{margin-bottom:20px;font-size:17px;letter-spacing:.08em;color:rgba(70,8,12,.82)}
.hsd-env-greet{max-width:300px;margin:0 auto 24px;color:rgba(70,8,12,.82)}
@media(min-width:768px){.hsd-env-greet{max-width:380px}}
@media(min-width:1024px){.hsd-env-greet{max-width:440px}}
.hsd-env-greet p{margin:0 0 8px;font-size:17px}
.hsd-env-greet h2{display:inline-block;max-width:100%;margin:0 0 8px;padding:10px 20px;border-radius:12px;background:rgba(131,4,13,.06);border:1px solid rgba(131,4,13,.3);font-size:19px;font-weight:600;color:var(--hsd-primary);overflow-wrap:anywhere}
.hsd-open-btn{position:relative;display:flex;align-items:center;justify-content:center;width:fit-content;margin:0 auto;padding:10px 32px;overflow:hidden;border:0;border-radius:999px;background:var(--hsd-primary);color:#fff;font-family:var(--hsd-serif);font-size:17px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;box-shadow:0 4px 14px rgba(131,4,13,.35);-webkit-user-select:none;user-select:none}
.hsd-open-btn:disabled{cursor:not-allowed}
.hsd-open-btn i{position:absolute;top:0;height:100%;width:32px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:hsd-shine 3s ease-in-out infinite;pointer-events:none}
.hsd-intro.busy{pointer-events:none}

/* ===== NHẠC ===== */
.hsd-music{position:fixed;right:16px;bottom:56px;z-index:40}
.hsd-music button{position:relative;display:block;width:48px;height:48px;border:0;border-radius:50%;padding:0;cursor:pointer;background:none;box-shadow:0 10px 15px -3px rgba(0,0,0,.25);transition:transform .2s}
.hsd-music button:hover{transform:scale(1.1)}
.hsd-music button:active{transform:scale(.95)}
.hsd-music .disc{position:absolute;inset:0;border-radius:50%;background:linear-gradient(to right bottom,color-mix(in srgb,var(--hsd-primary) 80%,transparent),var(--hsd-primary),color-mix(in srgb,var(--hsd-primary) 87%,transparent))}
.hsd-music .disc:before{content:"";position:absolute;inset:4px;border-radius:50%;border:1px solid rgba(255,255,255,.2)}
.hsd-music .disc:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(to top right,rgba(255,255,255,.3),transparent 60%)}
.hsd-music .ico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff}
.hsd-music .eq{display:flex;align-items:flex-end;gap:2px;height:16px}
.hsd-music .eq i{display:block;width:4px;border-radius:999px;background:#fff}
.hsd-music .ping{position:absolute;inset:0;border-radius:50%;background:var(--hsd-primary);opacity:.6;pointer-events:none}
.hsd-music .tip{position:absolute;right:0;bottom:56px;white-space:nowrap;border-radius:8px;padding:8px 12px;background:var(--hsd-primary);color:#fff;font-family:var(--hsd-sans);font-size:14px;font-weight:500;box-shadow:0 10px 15px -3px rgba(0,0,0,.25)}
.hsd-music .tip:after{content:"";position:absolute;right:16px;bottom:-8px;border:6px solid transparent;border-top:8px solid var(--hsd-primary);border-bottom:0}

/* ===== HỘP THOẠI + LIGHTBOX ===== */
.hsd-mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}
.hsd-dlg{position:relative;width:100%;max-width:420px;max-height:90svh;overflow:auto;border-radius:12px;background:#fff;color:#333;font-family:var(--hsd-sans);box-shadow:0 20px 60px rgba(0,0,0,.45)}
.hsd-dlg-head{padding:14px 44px;background:var(--hsd-primary);color:#fff;text-align:center;font-family:var(--hsd-serif);font-size:22px;line-height:1.3}
.hsd-dlg-x{position:absolute;right:6px;top:6px;width:40px;height:40px;border:0;background:none;color:#fff;font:28px/1 Georgia,serif;cursor:pointer}
.hsd-dlg-body{padding:20px}
.hsd-dlg-body label{display:block;margin-top:14px;font-size:14px}
.hsd-dlg-body label:first-child{margin-top:0}
.hsd-dlg-body input[type=text],.hsd-dlg-body select{display:block;width:100%;min-height:42px;margin-top:6px;padding:.375rem .75rem;border:1px solid #dee2e6;border-radius:.375rem;background:#fff;color:#212529;font-size:16px}
.hsd-dlg-body input:focus,.hsd-dlg-body select:focus{border-color:#86b7fe;outline:0;box-shadow:0 0 0 .25rem #0d6efd40}
.hsd-dlg-body .sub{margin:0 0 14px;font-size:14px;text-align:center;color:#666;line-height:1.6;white-space:pre-line}
.hsd-dlg-body .acts{display:flex;justify-content:center;gap:12px;margin-top:20px}
.hsd-dlg-body .go{min-width:160px;min-height:42px;padding:.375rem .75rem;border:0;border-radius:.375rem;background:var(--hsd-primary);color:#fff;font-size:14px;font-weight:600;text-transform:uppercase;cursor:pointer}
.hsd-dlg-body .go:disabled{opacity:.65;cursor:not-allowed}
.hsd-rd{display:flex;gap:10px;margin-top:14px}
.hsd-rd label{flex:1;margin:0!important;padding:10px 4px;border:1px solid var(--hsd-primary);border-radius:.375rem;text-align:center;cursor:pointer;color:var(--hsd-primary)}
.hsd-rd label.on{background:var(--hsd-primary);color:#fff}
.hsd-rd input{position:absolute;opacity:0;width:0;height:0}
.hsd-seg{display:flex;gap:10px;margin-bottom:16px}
.hsd-seg button{flex:1;min-height:42px;border:1px solid var(--hsd-primary);border-radius:.375rem;background:none;color:var(--hsd-primary);cursor:pointer}
.hsd-seg button.on{background:var(--hsd-primary);color:#fff}
.hsd-qr{display:flex;align-items:center;justify-content:center;width:200px;height:200px;margin:0 auto 16px;padding:10px;border:1px dashed var(--hsd-primary);border-radius:8px;font-size:13px;color:#888;text-align:center}
.hsd-qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.hsd-bank{text-align:center;line-height:1.7}
.hsd-bank b{display:block;font-size:17px;color:var(--hsd-primary)}
.hsd-bank .no{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:600;letter-spacing:.04em}
.hsd-bank .no button{border:1px solid var(--hsd-primary);border-radius:999px;padding:2px 12px;background:none;color:var(--hsd-primary);font-size:12px;cursor:pointer}
.hsd-err{margin:10px 0 0;text-align:center;font-size:14px;color:#c0392b}
.hsd-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(0,0,0,.92)}
.hsd-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.hsd-lb button{border:0;background:none;padding:8px;color:#fff;font-size:38px;line-height:1;cursor:pointer}
.hsd-lb .x{position:absolute;right:12px;top:8px}
.hsd-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font:14px var(--hsd-sans)}
`;

const wow = (a: string, s?: string) => `hsd-wow hsd-${a}${s ? ` hsd-${s}` : ""}`;

const hexRaw = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "131, 4, 13";
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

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
const fmtAt = (at: unknown) => {
  if (!at) return "";
  const d = new Date(at as string);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
};

// Âm "ting" khi mở thiệp (WebAudio, không cần file mp3)
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine";
      const st = t0 + 0.1 * i;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.035 - 0.005 * i, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, st + 1.8);
      o.start(st); o.stop(st + 1.8);
    });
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

function Flower() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden>
      <g>{[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="12" cy="5" rx="2.2" ry="4.5" transform={`rotate(${r} 12 12)`} />)}</g>
      <circle cx="12" cy="12" r="1.8" fillOpacity=".45" />
    </svg>
  );
}

// Ảnh trang trí: thiếu file thì ẩn, không để lại icon ảnh vỡ.
function Asset({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

// Hiệu ứng xuất hiện khi cuộn tới (thay cho wow.js của bản gốc)
function useWow(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    const pending = () => root.querySelectorAll<HTMLElement>(".hsd-wow:not([data-hsd-state])");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const mark = () => pending().forEach((el) => { el.dataset.hsdState = "done"; });
      mark();
      const mo = new MutationObserver(mark);
      mo.observe(root, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const run = (el: HTMLElement) => {
      if (el.dataset.hsdState) return;
      el.dataset.hsdState = "run";
      const end = (ev: AnimationEvent) => {
        if (ev.target === el) { el.dataset.hsdState = "done"; el.removeEventListener("animationend", end); }
      };
      el.addEventListener("animationend", end);
    };
    const io = new IntersectionObserver((list) => {
      for (const it of list) if (it.isIntersecting) { io.unobserve(it.target); run(it.target as HTMLElement); }
    });
    const seen = new WeakSet<Element>();
    const scan = () => pending().forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [ref, enabled]);
}

type Ev = ReturnType<typeof toHacSenDo>["events"][number];

function EventBlock({ ev, showMap, mapFallback }: { ev: Ev; showMap: boolean; mapFallback: string }) {
  const p = parts(ev.at);
  if (!p) return null;
  const tm = /^(\d{1,2}):(\d{2})/.exec(ev.time.trim());
  const href = ev.mapUrl || (ev.address || ev.place ? mapFallback : "");
  return (
    <div className="hsd-event">
      {ev.label && <div className={`hsd-event-title ${wow("fadeInUpSlow")}`}><div>{ev.label}</div></div>}
      {ev.time && (
        <div className={`hsd-event-time ${wow("fadeInUpSlow")}`}>
          {tm ? (<>{T.heldAt} <span>{Number(tm[1])}</span> {T.hour}{tm[2] !== "00" && <> <span>{tm[2]}</span></>}</>) : ev.time}
        </div>
      )}
      <div className={`hsd-event-dow ${wow("fadeInUpSlow")}`}>{p.weekday}</div>
      <div className="hsd-event-date">
        <div className={`hsd-month ${wow("fadeInLeftSlow", "slow")}`}>{T.month} <span>{p.m}</span></div>
        <div className={`hsd-day ${wow("fadeInLeftSlow", "slow")}`}>{p.day}</div>
        <div className={`hsd-year ${wow("fadeInLeftSlow", "slow")}`}>{T.year} <span>{p.y}</span></div>
      </div>
      {ev.lunar && <div className={`hsd-event-lunar ${wow("fadeInUpSlow")}`}>{paren(ev.lunar)}</div>}
      {(ev.place || ev.address) && (
        <div className={`hsd-event-location ${wow("fadeInUpSlow")}`}>
          {ev.place && <div className="hsd-venue">{ev.place}</div>}
          {ev.address && <div className="hsd-address">{T.addr}{ev.address}</div>}
          {showMap && href && (
            <a className="hsd-map-btn" href={href} target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6" /></svg>
              {T.directions}
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function MiniCalendar({ y, m, day }: { y: number; m: number; day: number }) {
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // thứ Hai là cột đầu
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array.from({ length: first }, () => null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return (
    <div className={`hsd-mini-calendar ${wow("fadeInUpSlow")}`}>
      <table>
        <tbody>
          <tr>{WEEK.map((w) => <th key={w}>{w}</th>)}</tr>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>
                  {c === null ? " " : c === day ? (
                    <div className="hsd-today">
                      <span className="hsd-heart hsd-heartbeat" aria-hidden><svg viewBox="0 0 16 16" fill="currentColor"><path d={HEART_SM} /></svg></span>
                      <span className="hsd-day">{c}</span>
                    </div>
                  ) : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HacSenDoTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toHacSenDo(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "center");
  const COVER = data.media.cover_url;
  const MAIN = data.media.hero_url ?? COVER ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";
  // 2 ảnh đầu dùng cho khối chú rể / cô dâu; album lấy phần còn lại nếu đủ nhiều ảnh
  const hasCouple = PHOTOS.length >= 2;
  const galStart = PHOTOS.length >= 6 ? 2 : 0;
  const GAL = PHOTOS.slice(galStart);
  const GPOS = POS.slice(galStart);
  const galHead = COVER ?? GAL[0] ?? "";
  const couple = [
    { p: W.groom, label: "Chú rể", photo: PHOTOS[0], pos: POS[0] },
    { p: W.bride, label: "Cô dâu", photo: PHOTOS[1], pos: POS[1] },
  ];
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()));

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "opening" | "away">("idle");
  const [burst, setBurst] = useState<ReturnType<typeof makeBurst>>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "rsvp" | "gift">(null);
  const [giftIdx, setGiftIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [saved, setSaved] = useState(0);
  const [shown, setShown] = useState(PAGE);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const hasAutoScrolled = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  useWow(root, open);

  const main = useMemo(() => parts(W.date), [W.date]);
  const dd = main ? String(main.day).padStart(2, "0") : "";
  const mm = main ? String(main.m).padStart(2, "0") : "";
  const place = [W.events[1].place, W.events[1].address].filter(Boolean).join(", ");
  const mapFallback = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const showMap = on("map");
  const events = W.events.filter((e) => e.at && (e.place || e.address || e.time));

  const handleInvitationClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!open || preview || hasAutoScrolled.current) return;

    const target = e.target as HTMLElement;

    // Không cuộn khi click nút, link hoặc thành phần tương tác
    if (target.closest("button, a, input, textarea, select")) return;

    hasAutoScrolled.current = true;

    smoothScrollTo(document.documentElement.scrollHeight, {
      duration: 30000,
    });
  };

  useEffect(() => {
    if (!main) return;
    const tick = () => setLeft(Math.max(0, main.d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [main]);

  useEffect(() => {
    document.body.style.overflow = open ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(true); return; }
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
  const cd = s === null ? [0, 0, 0, 0] : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];

  const vars = {
    "--hsd-primary": th.primary, "--hsd-primary-raw": hexRaw(th.primary), "--hsd-deep": th.deep, "--hsd-on-primary": "#fff",
  } as React.CSSProperties;
  const busy = phase !== "idle";
  const gift = W.gifts[giftIdx] ?? W.gifts[0];

  // masonry 2 cột: ảnh chẵn bên trái, ảnh lẻ bên phải
  const cols = [0, 1].map((c) => GAL.map((u, i) => ({ u, i })).filter((x) => x.i % 2 === c));
  const visibleWishes = wishes.slice(0, shown);

  return (
    <div className={`hsd ${serif.variable} ${script.variable} ${sans.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" className="hidden" style={{ display: "none" }} />}

      {/* PHONG BÌ */}
      {!open && (
        <div className={`hsd-intro ${busy ? "busy" : ""}`} aria-hidden={open}>
          {phase === "idle" && (
            <div className="hsd-fall" aria-hidden>
              {FALL.map((x, i) => (
                <div key={i} style={{ left: `${x.left}%`, color: x.color, fontSize: x.size, ["--sway" as string]: `${x.sway}px`, animation: `hsd-ambient-fall ${x.dur}s ease-in-out ${x.delay}s infinite` }}>
                  <Flower />
                </div>
              ))}
            </div>
          )}
          {burst.length > 0 && (
            <div className="hsd-burst" aria-hidden>
              {burst.map((b) => (
                <div key={b.id} style={{ color: b.color, fontSize: b.size, textShadow: `0 0 10px ${b.color}`, ["--dx" as string]: `${b.dx}px`, ["--dy" as string]: `${b.dy}px`, ["--rot-start" as string]: `${b.rs}deg`, ["--rot-end" as string]: `${b.re}deg`, animation: `hsd-particle-burst 1.4s cubic-bezier(.25,.46,.45,.94) ${b.delay}s forwards` }}>
                  <Flower />
                </div>
              ))}
            </div>
          )}
          <div className={`hsd-env ${phase === "away" ? "away" : ""}`}>
            <div className="hsd-env-in">
              <div className={`hsd-seal ${busy ? "break" : ""}`} aria-hidden><svg viewBox="0 0 24 24"><path d={HEART} /></svg></div>
              {busy && <div className="hsd-seal-ring" aria-hidden />}
              <div className="hsd-paper-card">
                <div className={`hsd-paper-bg ${busy ? "on" : ""}`}>
                  <Asset src={IMG.crane1} className="" style={{ left: -30, top: -10, width: 150, opacity: 0.3 }} />
                  <Asset src={IMG.lotus} style={{ right: -50, bottom: -40, width: 200, opacity: 0.3 }} />
                  <div className="glow" />
                </div>
                <div className="hsd-env-body">
                  <Asset src={IMG.hyRed} className="hsd-env-hy" />
                  <h1 className="hsd-env-names">
                    <span>{W.groom.short}</span>
                    <span className="amp">&amp;</span>
                    <span>{W.bride.short}</span>
                  </h1>
                  {main && <div className="hsd-env-date">{main.day} tháng {main.m}, {main.y}</div>}
                  <div className="hsd-env-greet">
                    <p>{T.salutation}</p>
                    <p>{T.guest}</p>
                  </div>
                  <button type="button" className="hsd-open-btn" onClick={openCard} disabled={busy} aria-busy={busy}>
                    <span>{T.open}</span><i aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {MUSIC && open && (
        <div className="hsd-music">
          {hint && !playing && <div className="tip hsd-music-bounce">{T.hint}</div>}
          {!playing && hint && <span className="ping hsd-music-ping" />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? T.pause : T.play}>
            <span className={`disc ${playing ? "hsd-music-spin" : ""}`} />
            <span className="ico">
              {playing ? (
                <span className="eq" aria-hidden>
                  {[60, 100, 40, 80].map((h, i) => <i key={i} className={`hsd-music-dance-${i + 1}`} style={{ height: `${h}%` }} />)}
                </span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
              )}
            </span>
          </button>
        </div>
      )}

      <main>
          <div
            ref={root}
            className="hsd-root"
            style={vars}
            onClick={handleInvitationClick}
          >
          {/* ẢNH BÌA */}
          <header className="hsd-banner hsd-shade" style={MAIN ? { backgroundImage: `url(${MAIN})` } : { backgroundImage: "linear-gradient(160deg,#b0202a,#83040d 55%,#5a0206)" }}>
            <div className="hsd-name-wrapper">
              <h1 className={`hsd-wedding-name ${wow("fadeInUp", "slow")}`}>
                <span>{W.groom.short}</span>
                <div>
                  <span className="hsd-name-shadow" aria-hidden>{W.groom.short}</span>
                  <span className="hsd-and"> &amp; </span>
                  <span>{W.bride.short}</span>
                </div>
              </h1>
            </div>
            {main && <div className={`hsd-wedding-date ${wow("fadeInUp", "slow")}`}>{dd}.{mm}.{main.y}</div>}
            <Asset src={IMG.cloudL} className={`hsd-decor hsd-decor1 ${wow("fadeInLeft", "slow")}`} />
            <Asset src={IMG.cloudR} className={`hsd-decor hsd-decor2 ${wow("fadeInRight", "slow")}`} />
          </header>

          {/* THÔNG TIN CHÍNH */}
          <section className="hsd-info hsd-paper">
            <div className="hsd-inner">
              <div className={wow("fadeInUpSlow")} style={{ margin: "12px 0" }}><Asset src={IMG.thread} /></div>

              {hasCouple && (
                <div className="hsd-groombride">
                  <Asset src={IMG.crane1} className="hsd-crane1" />
                  <Asset src={IMG.lotus} className="hsd-lotus" />
                  {couple.map((c, i) => (
                    <div key={c.label} className={`hsd-gb-wrapper${i > 0 ? " hsd-second" : ""}`}>
                      <div className={`hsd-gb-label ${wow("fadeInUp")}`}>{c.label}</div>
                      <div className={`hsd-gb-box hsd-shade ${wow(i === 0 ? "fadeInRightSlow" : "fadeInLeftSlow")}`}>
                        <img src={c.photo} alt={c.p.short} loading="lazy" decoding="async" style={{ objectPosition: c.pos === "center" ? "center top" : c.pos }} />
                        <div className={`hsd-gb-info ${wow("fadeInUpSlow")}`}>
                          <div className="hsd-fullname hsd-t-shadow">{c.p.short}</div>
                          <div className="hsd-des">{c.p.rank}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Asset src={IMG.crane2} className="hsd-crane2" />
                </div>
              )}

              <div className="hsd-parents">
                <div className={`hsd-p-title ${wow("fadeInLeftSlow")}`}><div>{T.intro}</div></div>
                <div className="hsd-p-content">
                  {fams.map((f) => (
                    <div key={f.title} className={`hsd-parent-box ${wow("fadeInLeftSlow")}`}>
                      <div>{f.title}</div>
                      {f.parents.filter((x) => x.trim()).map((x) => <div key={x} className="hsd-name">{x}</div>)}
                      {f.addr && <div>{paren(f.addr)}</div>}
                    </div>
                  ))}
                  <div className={`hsd-parent-message ${wow("fadeInLeftSlow")}`}>{T.introMsg}</div>
                </div>
                <div className={`hsd-children ${wow("fadeInUpSlow")}`}>
                  <div>{W.groom.full || W.groom.short}</div>
                  <div>{W.bride.full || W.bride.short}</div>
                </div>
              </div>

              {events.length > 0 && (
                <>
                  <div className={`hsd-divider-img ${wow("fadeInUpSlow")}`}><Asset src={IMG.rings} /></div>
                  <div className={`hsd-details${events.length > 1 ? " hsd-multiple" : ""}`}>
                    {events.map((ev) => <EventBlock key={ev.key} ev={ev} showMap={showMap} mapFallback={mapFallback} />)}
                  </div>
                </>
              )}

              <div className="hsd-rsvp">
                <button type="button" onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}>{T.rsvpOpen}</button>
              </div>
            </div>
          </section>

          {/* SAVE THE DATE */}
          {main && (
            <section className="hsd-calendar" style={{ paddingBottom: 50 }}>
              <h2 className={`hsd-section-title ${wow("fadeInDownSlow", "slow")}`}>{T.saveTheDate}</h2>
              <div className="hsd-calendar-header">{T.month} {String(main.m).padStart(2, "0")}/{main.y}</div>
              <MiniCalendar y={main.y} m={main.m} day={main.day} />
            </section>
          )}

          {/* LỊCH TRÌNH */}
          {on("schedule") && W.schedule.length > 0 && (
            <section className="hsd-timeline-section hsd-paper">
              <div className="hsd-inner">
                <h2 className={`hsd-section-title ${wow("fadeInDownSlow", "slow")}`}>{T.timeline}</h2>
                <div className="hsd-timeline">
                  {W.schedule.map((x, i) => (
                    <div key={i} className={`hsd-tl-line ${wow("fadeInUpSlow", "slow")}`}>
                      <div className="hsd-tl-img"><Asset src={IMG.tl[i % IMG.tl.length]} /></div>
                      <div className="hsd-tl-dot" />
                      <div className="hsd-tl-content">
                        <div className="hsd-tl-time">{x.t}</div>
                        <div>{x.n}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ALBUM */}
          {on("album") && GAL.length > 0 && (
            <section className="hsd-gallery hsd-paper">
              <div className="hsd-inner">
                <div className="hsd-gallery-head">
                  {galHead && <img className={wow("fadeInUpSlow")} src={galHead} alt="" loading="lazy" decoding="async" />}
                  <h2 className={`hsd-section-title ${wow("bounceInRight", "slow")}`}>
                    {T.gallery[0]}<br />{T.gallery[1]} <span>{T.gallery[2]}</span>
                  </h2>
                </div>
                <div className="hsd-masonry">
                  {cols.map((col, c) => (
                    <div key={c}>
                      {col.map(({ u, i }) => (
                        <button key={i} type="button" className={`hsd-photo ${wow(c === 0 ? "fadeInLeftSlow" : "fadeInRightSlow", "slow")}`} onClick={() => setLb(i)} aria-label={`Xem lớn ảnh ${i + 1}`}>
                          <img src={u} alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" style={{ objectPosition: GPOS[i] }} />
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SỔ LƯU BÚT + ĐẾM NGƯỢC */}
          {(on("guestbook") || on("countdown")) && (
            <section className="hsd-comments hsd-paper">
              <Asset src={IMG.lotusLg} className="hsd-lotus-large" />
              <div className="hsd-inner">
                {W.gifts.length === 0 && <div className={`hsd-chuhy ${wow("fadeInUpSlow")}`}><Asset src={IMG.hyRed} /></div>}
                {on("guestbook") && (
                  <>
                    <h2 className={`hsd-section-title ${wow("fadeInDownSlow", "slow")}`}>{T.guestbook}</h2>
                    <div className={`hsd-section-subtitle ${wow("fadeInRightSlow", "slow")}`}>{T.guestbookSub}</div>
                    <form className={`hsd-comment-form ${wow("fadeIn")}`} onSubmit={sendWish}>
                      <div className={`hsd-form-group ${wow("fadeInDownSlow", "slow")}`}>
                        <input className="hsd-form-control" placeholder={T.wishName} required type="text" maxLength={150} value={wish.name} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                      </div>
                      <div className={`hsd-form-group ${wow("fadeInDownSlow", "slow")}`}>
                        <textarea className="hsd-form-control" placeholder={T.wishText} required rows={3} maxLength={1000} value={wish.text} disabled={sending} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                      </div>
                      {wishError && <p style={{ textAlign: "center", fontSize: 14 }} role="alert">{wishError}</p>}
                      <div className="hsd-btns">
                        <button type="button" className="hsd-btn-ai" onClick={suggest} disabled={sending} title={T.wishAi} aria-label={T.wishAi}>🪄</button>
                        <button type="submit" className="hsd-btn" disabled={sending}>{sending ? T.wishSending : T.wishSend}</button>
                      </div>
                      {saved > 0 && <p key={saved} role="status" aria-live="polite" style={{ margin: "12px 0 0", textAlign: "center", fontSize: 14, color: "green" }}>{T.wishSaved}</p>}
                    </form>
                    <div className="hsd-comment-list" aria-live="polite">
                      {wishes.length === 0 ? (
                        <div className="hsd-no-comments">{T.wishEmpty}</div>
                      ) : (
                        <>
                          {visibleWishes.map((x, i) => (
                            <div className="hsd-comment-box" key={`${x.at}-${i}`}>
                              <div className="hsd-c-name">{x.name}</div>
                              {fmtAt(x.at) && <div className="hsd-c-time">{fmtAt(x.at)}</div>}
                              <div className="hsd-c-content">{x.text}</div>
                            </div>
                          ))}
                          {wishes.length > shown && (
                            <div className="hsd-view-more"><button type="button" onClick={() => setShown((n) => n + PAGE)}>{T.more}</button></div>
                          )}
                        </>
                      )}
                    </div>
                  </>
                )}
                {on("countdown") && main && (
                  <div className="hsd-countdown">
                    <div className="hsd-countdown-title">{T.countdown}</div>
                    <div className={`hsd-countdown-inner ${wow("fadeInUpSlow")}`} suppressHydrationWarning>
                      {cd.map((n, i) => (
                        <span key={i} style={{ display: "contents" }}>
                          {i > 0 && <div className="hsd-colon">:</div>}
                          <div className="hsd-box" suppressHydrationWarning>{String(n).padStart(2, "0")}</div>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* HỘP MỪNG CƯỚI */}
          {on("gifts") && W.gifts.length > 0 && (
            <section className="hsd-gift hsd-paper">
              <div className="hsd-inner">
                <h2 className={`hsd-section-title ${wow("fadeInDownSlow", "slow")}`}>{T.gifts}</h2>
                <div className={`hsd-section-subtitle ${wow("fadeInRightSlow", "slow")}`}>{T.giftsSub}</div>
                <div className="hsd-present-box">
                  <button type="button" className="hsd-present-inner" onClick={() => { setGiftIdx(0); setDlg("gift"); }} aria-label={T.giftDialog}>
                    <img className="hsd-pulse" src={IMG.present} alt="" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* CẢM ƠN */}
          <section className="hsd-thankyou">
            <div className="hsd-thankyou-inner">
              <div className="hsd-thankyou-title hsd-pulse">{T.thanks}</div>
              {W.closing && <div className={`hsd-thankyou-text ${wow("fadeInUpSlow")}`}>{W.closing}</div>}
            </div>
          </section>
        </div>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && GAL.length > 0 && (
        <div className="hsd-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + GAL.length - 1) % GAL.length); }} aria-label="Ảnh trước">‹</button>
          <img src={GAL[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % GAL.length); }} aria-label="Ảnh sau">›</button>
          <div className="cnt">{lb + 1} / {GAL.length}</div>
        </div>
      )}

      {/* HỘP THOẠI */}
      {dlg !== null && (
        <div className="hsd-mo" onClick={() => setDlg(null)}>
          <div className="hsd-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hsd-dlg-x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "rsvp" && (
              <>
                <div className="hsd-dlg-head">{rsvpDone ? "Cảm ơn bạn" : T.rsvpOpen}</div>
                <div className="hsd-dlg-body">
                  {rsvpDone ? (
                    <>
                      <p className="sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                      <div className="acts"><button type="button" className="go" onClick={() => setDlg(null)}>{T.close}</button></div>
                    </>
                  ) : (
                    <>
                      <label>Họ và tên
                        <input type="text" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} />
                      </label>
                      <div className="hsd-rd">
                        {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                          <label key={v} className={rsvp.attend === v ? "on" : ""}>
                            <input type="radio" name="hsd-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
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
                      <div className="acts"><button type="button" className="go" onClick={sendRsvp}>{T.rsvpSend}</button></div>
                    </>
                  )}
                </div>
              </>
            )}

            {dlg === "gift" && gift && (
              <>
                <div className="hsd-dlg-head">{T.giftDialog}</div>
                <div className="hsd-dlg-body">
                  {W.gifts.length > 1 && (
                    <div className="hsd-seg">
                      {W.gifts.map((g, i) => <button key={i} type="button" className={giftIdx === i ? "on" : ""} onClick={() => setGiftIdx(i)}>{g.who}</button>)}
                    </div>
                  )}
                  <div className="hsd-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR" /> : T.noQr}</div>
                  <div className="hsd-bank">
                    <b>{gift.bank}</b>
                    <div className="no"><span>{gift.no}</span><button type="button" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button></div>
                    <div>{gift.name}</div>
                  </div>
                  <div className="acts"><button type="button" className="go" onClick={() => setDlg(null)}>{T.close}</button></div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
