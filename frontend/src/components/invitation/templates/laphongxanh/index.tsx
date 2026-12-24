"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Playfair_Display, Dancing_Script } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toLaPhongXanh } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Chỉ giữ 2 font Google làm fallback (hỗ trợ tiếng Việt tốt). Font chính vẫn là custom TTF. */
const fDisplay = Playfair_Display({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500"],
  variable: "--f-lpx-display",
  display: "swap",
});
const fScript = Dancing_Script({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "600"],
  variable: "--f-lpx-script",
  display: "swap",
});

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH + FONT (public/laphongxanh/) ============
   images/bg-paper.png, envelope-*, and.png, leaf.png, destiny.png,
   album-decor.png, invite-title.png, icon-tl1-3.png, giftbox/*.webp
   font/*.ttf : Boton, Hayollan-VN, Hepta-Slab(+Bold), Roboto-Slab, UTM-Edwardian
================================================================================ */
const B = "/laphongxanh/";
const IMG = {
  paper: `${B}images/bg-paper.png`,
  and: `${B}images/and.png`,
  leaf: `${B}images/leaf.png`,
  destiny: `${B}images/destiny.png`,
  album: `${B}images/album-decor.png`,
  invite: `${B}images/invite-title.png`,
  finger: `${B}images/envelope-finger.png`,
  giftbox: `${B}images/giftbox/la_phong_xanh.webp`,
  tl: [`${B}images/icon-tl1.png`, `${B}images/icon-tl2.png`, `${B}images/icon-tl3.png`],
};

const DEFAULTS = { primary: "#05251f", deep: "#183229" };

const T = {
  salutation: "Trân trọng kính mời",
  loveStory: "Love Story",
  introText: "Trân trọng báo tin\nlễ thành hôn của con chúng tôi",
  atTime: "VÀO LÚC",
  partyTitle: "Thông tin tiệc cưới",
  guestArrival: "Đón khách",
  partyStart: "Khai tiệc",
  venueCaption: "Tiệc cưới được tổ chức tại",
  directions: "Xem chỉ đường",
  timeline: "Timeline",
  album: ["The", "Album"],
  countdown: "Countdown",
  note: "Chúng tôi rất vui khi được mời bạn đến dự lễ cưới – một dấu mốc ý nghĩa trong hành trình chung đôi.\n\nSẽ thật hạnh phúc nếu bạn có thể đến chung vui và cùng lưu giữ những khoảnh khắc đáng nhớ trong ngày đặc biệt này.\n\nRất mong bạn có thể thu xếp thời gian đến tham dự và cùng chúc phúc cho chúng tôi.",
  guestbook: "Sổ lưu bút",
  guestbookSub: "Cảm ơn bạn rất nhiều vì đã gửi những lời chúc mừng tốt đẹp nhất đến chúng tôi!",
  wishName: "Tên của bạn",
  wishText: "Lời chúc",
  wishNamePh: "Nhập tên của bạn",
  wishTextPh: "Gửi vài lời yêu thương đến cô dâu chú rể",
  wishSend: "Gửi",
  wishSending: "Đang gửi...",
  wishSaved: "Lời chúc đã được gửi. Cảm ơn bạn!",
  wishAi: "Gợi ý lời chúc",
  wishEmpty: "Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc!",
  privateWish: "Gửi lời chúc riêng tư tới cô dâu chú rể",
  rsvpOpen: "Xác nhận tham dự",
  rsvpSend: "Gửi xác nhận",
  gifts: "Hộp quà mừng",
  giftsSub: "Cảm ơn tình cảm của mọi người dành cho chúng mình!",
  giftHint: "Chạm vào hộp quà",
  giftDialog: "Quà mừng",
  thanks: "Thank you!",
  close: "Đóng",
  noQr: "Chưa có ảnh QR",
  copy: "Sao chép",
  copied: "Đã chép",
  openSeal: "Mở thiệp tại dấu sáp",
  play: "Phát nhạc",
  pause: "Tạm dừng nhạc",
  hint: "Chạm để phát nhạc",
};

const WEEK = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm có tin vui nhé!",
  "Chúc mừng hạnh phúc hai bạn! Mong tổ ấm nhỏ luôn đầy ắp tiếng cười.",
  "Chúc hai bạn mãi yêu thương, cùng nhau đi hết quãng đường phía trước.",
  "Chúc hai bạn đồng lòng chung sức, thuận vợ thuận chồng, bách niên giai lão!",
];

const K = { pressIn: 100, pressOut: 180, fly: 260, open: 340, clearing: 1195, remove: 2195 };
const MUSIC_COLOR = "#05251f";

const GIFT_DECORS = [
  { n: 1, src: "la_phong_xanh", style: { left: -20, top: 10, width: 34, zIndex: 1, transform: "rotate(-22deg)" } },
  { n: 2, src: "saraya_gold", style: { left: 168, top: 2, width: 38, zIndex: 1, transform: "rotate(20deg)" } },
  { n: 3, src: "baroque_v2_darkgreen", style: { left: -16, top: 120, width: 26, zIndex: 1, transform: "rotate(-18deg)" } },
  { n: 4, src: "qasr_gold", style: { left: 182, top: 114, width: 24, zIndex: 1, transform: "rotate(14deg)" } },
  { n: 5, src: "double_phoenix_green", style: { left: -8, top: 172, width: 44, zIndex: 3, transform: "rotate(8deg)" } },
  { n: 6, src: "la_phong_xanh", style: { left: 26, top: 182, width: 26, zIndex: 3, transform: "rotate(-10deg)" } },
  { n: 7, src: "double_dragon_green", style: { left: 118, top: 176, width: 40, zIndex: 3, transform: "rotate(-14deg)" } },
];

const SPINE_VIEW = "0 0 428.2526550292969 469.20654296875";
const SPINE_D =
  "M 299.7768585205078 51.843017578125 C 299.7768585205078 59.509684244791664, 328.32703552246094 61.30206298828125, 299.7768585205078 97.843017578125 C 271.2266815185547 134.38397216796875, 128.47579650878905 218.09928385416669, 128.47579650878905 271.0887451171875 C 128.47579650878905 324.0782063802083, 271.2266815185547 382.76015218098956, 299.7768585205078 415.77978515625 C 328.32703552246094 448.79941813151044, 299.7768585205078 460.3020833333333, 299.7768585205078 469.20654296875";

const HEART_SM = "M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314";
const PIN = "M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6";

/* ===== CORE CSS – tinh chỉnh khoảng cách, hierarchy, mobile ===== */
const CORE_CSS = `
.lpx-page{--lpx-paper-texture:url(${B}images/bg-paper.png);min-height:100vh;overflow:hidden;background:#2a2a2a;color:#05251f;font-family:var(--lpx-boton);font-size:16px;line-height:1.55}
.lpx-card{width:min(100%,480px);min-height:100vh;margin-inline:auto;overflow:visible;background-color:#fffbf0;background-image:var(--lpx-paper-texture);background-size:100% auto;background-repeat:repeat;box-shadow:0 0 32px rgba(0,0,0,.28);transition:opacity .9s cubic-bezier(.22,.61,.36,1),transform .9s cubic-bezier(.22,.61,.36,1)}
.lpx-intro{position:fixed;z-index:60;inset:0;overflow:hidden;pointer-events:none}
.lpx-envelope-scene{--seam:54dvh;--ease-soft:cubic-bezier(.22,.61,.36,1);--ease-spring:cubic-bezier(.34,1.56,.64,1);position:relative;width:min(100%,480px);height:100vh;height:100svh;margin-inline:auto;overflow:hidden;background-color:#fffbf0;background-image:var(--lpx-paper-texture);background-size:100% auto;background-repeat:repeat;transition:opacity .9s var(--ease-soft);font-weight:400;perspective:1600px;perspective-origin:50% var(--seam);pointer-events:auto;-webkit-tap-highlight-color:transparent}
.lpx-envelope-scene.is-clearing{opacity:0}
.lpx-envelope-scene.is-open{pointer-events:none}
.lpx-envelope-body{position:absolute;z-index:1;inset:0;background:url(${B}images/envelope-body.webp) center/cover no-repeat;transition:transform 1.5s var(--ease-soft),opacity 1.5s var(--ease-soft);will-change:transform,opacity}
.lpx-envelope-lower{position:absolute;z-index:2;top:calc(var(--seam) + 12svh);left:0;display:flex;width:100%;flex-direction:column-reverse;gap:16px;color:#c9a24a;text-align:center;text-shadow:0 1px 6px rgba(0,0,0,.4);pointer-events:none;transition:transform 1.5s var(--ease-soft),opacity 1.2s var(--ease-soft)}
.lpx-envelope-invite-to{font-family:var(--lpx-hepta);font-size:14px;letter-spacing:.28em;text-transform:uppercase}
.lpx-envelope-names{margin-top:6px;font-family:var(--lpx-hayollan);font-size:clamp(36px,10vw,46px);line-height:1.15}
.lpx-envelope-flap{position:absolute;z-index:4;top:0;left:0;width:100%;height:var(--seam);background:url(${B}images/envelope-flap.webp) center bottom/cover no-repeat;transform-origin:center top;transition:transform 1.5s var(--ease-soft),opacity 1.5s var(--ease-soft);will-change:transform,opacity;backface-visibility:hidden}
.lpx-envelope-seal{position:absolute;z-index:6;top:calc(var(--seam) - 4dvh);left:50%;width:min(27vw,120px);transform:translate(-50%,-50%);border:0;padding:0;background:transparent;cursor:pointer;filter:drop-shadow(0 8px 16px rgba(0,0,0,.45));transition:transform .22s var(--ease-spring),opacity .35s var(--ease-soft);will-change:transform,opacity}
.lpx-envelope-seal:disabled{cursor:default}
.lpx-envelope-seal.hint{animation:lpx-envelope-seal-hint 2.2s var(--ease-soft) infinite}
.lpx-envelope-seal.press-in{transform:translate(-50%,-50%) scale(1.12)}
.lpx-envelope-seal.press-out{transform:translate(-50%,-50%) scale(.96)}
.lpx-envelope-seal.fly{transform:translate(-50%,-50%) translateY(-42px) rotate(10deg) scale(.9);opacity:0;transition:transform .36s var(--ease-soft),opacity .36s var(--ease-soft)}
.lpx-envelope-seal-art{display:block;width:100%;aspect-ratio:1;background:url(${B}images/envelope-seal.png) center/contain no-repeat;pointer-events:none;user-select:none}
.lpx-envelope-finger{position:absolute;z-index:7;top:var(--seam);left:50%;display:inline-block;transform:translate(-50%,-50%);opacity:0;pointer-events:none;animation:lpx-finger-fade-in .75s 1s forwards}
.lpx-envelope-finger>img{display:block;width:72px;height:auto;margin-left:30px;transform-origin:center bottom;animation:lpx-finger-bounce 1s infinite both}
.lpx-envelope-scene.is-open .lpx-envelope-body{transform:translateY(100%);opacity:0}
.lpx-envelope-scene.is-open .lpx-envelope-flap{transform:translateY(-104%) rotateX(9deg);opacity:0}
.lpx-envelope-scene.is-open .lpx-envelope-lower{transform:translateY(60vh);opacity:0}
.lpx-envelope-scene.is-open .lpx-envelope-finger{opacity:0!important}
@keyframes lpx-envelope-seal-hint{0%,to{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(1.04)}}
@keyframes lpx-finger-fade-in{0%{opacity:0}to{opacity:1}}
@keyframes lpx-finger-bounce{0%,20%,53%,80%,to{animation-timing-function:cubic-bezier(.215,.61,.355,1);transform:translateZ(0)}40%,43%{animation-timing-function:cubic-bezier(.755,.05,.855,.06);transform:translate3d(0,-28px,0) scaleY(1.08)}70%{transform:translate3d(0,-12px,0) scaleY(1.04)}90%{transform:translate3d(0,-3px,0)}}
@media(prefers-reduced-motion:reduce){:root:not([data-intro-motion]) .lpx-envelope-scene,:root:not([data-intro-motion]) .lpx-envelope-scene *,:root:not([data-intro-motion]) .lpx-card{transition:none!important;animation:none!important}}

/* Banner */
.lpx-banner{position:relative}
.lpx-banner-photo{position:relative;height:min(68vw,680px);max-height:720px;overflow:hidden}
.lpx-banner-image{position:absolute;inset:0 20px 0 0;overflow:hidden;border-radius:0 0 120px 0}
.lpx-banner-image:after{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(0,0,0,.22),transparent 42%,rgba(0,0,0,.12));content:""}
.lpx-banner-image>img{display:block;width:100%;height:100%;object-fit:cover}
.lpx-hero-names{position:absolute;z-index:1;top:14px;right:0;left:0;padding-right:32px;color:#fffdf5;font-family:var(--lpx-boton);font-size:clamp(40px,11vw,52px);line-height:.9;text-align:right;text-transform:uppercase;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.lpx-hero-names .lpx-name{display:block;line-height:1.25}
.lpx-hero-names .lpx-name+.lpx-name{margin-top:-8px}
.lpx-hero-and{position:absolute;top:18px;left:48px;width:min(62vw,260px);height:auto;opacity:.95}
.lpx-banner-body{position:relative;padding:40px 72px 55px 24px}
.lpx-love-story>span{display:block;margin:0 0 10px -4px;font-family:var(--lpx-hayollan);font-size:clamp(40px,11vw,50px);line-height:1.1}
.lpx-love-story p{max-width:300px;margin:0;color:#05251f;font-family:var(--lpx-hepta);font-size:13px;line-height:1.75}
.lpx-date-vertical{position:absolute;top:28px;right:20px;display:flex;width:56px;flex-direction:column;align-items:stretch;color:#05251f;font-family:var(--lpx-roboto);font-size:48px;font-weight:400;line-height:1}
.lpx-date-vertical>span{display:block;text-align:center}
.lpx-date-vertical i{display:block;width:100%;height:1px;margin:8px 0;border-top:1px solid #05251f;opacity:.7}

/* Single photo */
.lpx-single-photo{height:300px;margin:0;overflow:hidden;background:#e7dfd1}
.lpx-single-photo img,.lpx-calendar-photo>img{display:block;width:100%;height:100%;object-fit:cover}

/* Info section */
.lpx-info{position:relative;padding:36px 24px 140px;text-align:center}
.lpx-family-row{display:grid;grid-template-columns:1fr 1fr;gap:28px;min-height:80px}
.lpx-family{color:#5c635c;font-family:var(--lpx-boton);font-size:13px;line-height:1.7}
.lpx-family-left{text-align:left}
.lpx-family-right{text-align:right}
.lpx-family-label{color:#05251f;font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}
.lpx-family-parent{font-size:13px;text-transform:uppercase}
.lpx-family .lpx-address{color:#69706a;font-size:12px;line-height:1.6;text-transform:none;white-space:pre-line;margin-top:4px}
.lpx-family-divider{position:relative;height:6px;margin:20px 0 24px}
.lpx-family-divider-line{position:absolute;top:2.5px;right:6px;left:0;height:1px;background:#05251f;opacity:.35}
.lpx-family-divider-dot{position:absolute;top:0;right:0;width:6px;height:6px;border-radius:50%;background:#05251f}
.lpx-greeting{margin:0 0 20px;color:#5c635c;font-size:13px;line-height:1.6;text-align:right;text-transform:uppercase;white-space:pre-line;letter-spacing:.04em}
.lpx-couple-names{display:flex;flex-direction:column;align-items:stretch;color:#05251f;margin:0 0 28px;padding-right:6px;font-family:var(--lpx-edwardian);font-size:clamp(42px,12vw,62px);line-height:1.25;text-align:right}
.lpx-couple-names span+span{margin-top:-8px}

/* Events */
.lpx-events{margin-top:8px;text-align:left}
.lpx-event{position:relative;box-sizing:border-box;width:100%;padding:0 0 28px}
.lpx-event+.lpx-event{margin-top:20px}
.lpx-event:nth-child(odd){padding-right:18px;border-right:1px solid #05251f;text-align:right}
.lpx-event:nth-child(2n){padding-left:18px;border-left:1px solid #05251f;text-align:left}
.lpx-event:after{position:absolute;z-index:1;bottom:-2px;left:-5px;width:10px;height:10px;background:#05251f;content:"";mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill-rule='evenodd' d='${HEART_SM}'/%3E%3C/svg%3E") center/contain no-repeat;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill-rule='evenodd' d='${HEART_SM}'/%3E%3C/svg%3E") center/contain no-repeat}
.lpx-event:nth-child(odd):after{right:-5px;left:auto}
.lpx-event-heading{margin-bottom:4px}
.lpx-event-name{display:inline-block;margin:0 0 0 -16px;padding:4px 24px 4px 12px;border-radius:0 0 20px;background:#05251f;color:#fffbf0;font-family:var(--lpx-boton);font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.lpx-event:nth-child(odd) .lpx-event-name{margin-right:-16px;margin-left:0;padding:4px 12px 4px 24px;border-radius:0 0 0 20px}
.lpx-event-caption,.lpx-event-lunar{display:block;margin:6px 0 0;color:#69706a;font-size:13px}
.lpx-event-time{display:block;margin:10px 0 0;color:#05251f;font-family:var(--lpx-boton);font-size:22px;letter-spacing:.5px;text-transform:uppercase}
.lpx-event-date{display:flex;height:34px;align-items:center;gap:6px;color:#05251f;font-family:var(--lpx-roboto);font-size:21px}
.lpx-event:nth-child(odd) .lpx-event-date{justify-content:flex-end}
.lpx-event:nth-child(2n) .lpx-event-date{justify-content:flex-start}
.lpx-event-date i{width:1px;height:18px;margin:0 4px;border-right:1px solid #05251f;opacity:.6}
.lpx-reception-times{display:flex;justify-content:flex-start;gap:28px;margin:14px 0 0}
.lpx-reception-times>div{display:flex;flex-direction:column;align-items:flex-start}
.lpx-reception-times span{color:#69706a;font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.lpx-reception-times strong{color:#05251f;font-family:var(--lpx-boton);font-size:18px;font-weight:400;margin-top:2px}
.lpx-event-address{display:block;margin:18px 0 0;color:#69706a;font-size:13px;line-height:1.5;text-transform:uppercase}
.lpx-event-address>.lpx-venue-caption{margin:0 0 4px;font-size:12px}
.lpx-event-address-label{display:block;color:#05251f;font-size:15px;line-height:1.4}
.lpx-party-venue-name{font-size:17px;font-weight:700}
.lpx-event-address-details{color:#69706a;font-size:12px;line-height:1.5;text-transform:uppercase}
.lpx-event-map{margin-top:16px}
.lpx-event-map>a{display:inline-flex;align-items:center;gap:6px;padding:6px 16px;border:1px solid #05251f;border-radius:24px;color:#05251f;text-decoration:none;font-family:var(--lpx-boton);font-size:12px;letter-spacing:.04em;text-transform:uppercase;transition:background .2s,color .2s}
.lpx-event-map>a:hover{background:#05251f;color:#fffbf0}
.lpx-event-map svg{width:12px;height:12px;flex-shrink:0}

/* Calendar */
.lpx-calendar-section{position:relative;z-index:1;min-height:300px;overflow:visible;padding:12px 0 32px;border-radius:0 0 48px;background:#05251f;color:#fffbf0}
.lpx-leaf{position:absolute;z-index:1;pointer-events:none}
.lpx-leaf>img{display:block;width:100%;height:auto}
.lpx-info-leaf{bottom:-36px;left:4px;width:140px;transform-origin:left bottom}
.lpx-info-leaf>img{transform:rotate(32deg)}
.lpx-calendar h3{width:260px;margin:0 0 0 12px;color:#fffbf0;font-family:var(--lpx-hayollan);font-size:38px;font-weight:400;line-height:1.6;text-align:center}
.lpx-calendar-line{position:relative;height:6px;margin:-18px 28px 0 80px;color:#fffbf0}
.lpx-calendar-line>span{position:absolute;top:2.5px;right:3px;left:0;height:1px;background:currentColor;opacity:.7}
.lpx-calendar-line>i{position:absolute;top:0;right:0;width:6px;height:6px;border-radius:50%;background:currentColor}
.lpx-calendar table{width:min(360px,calc(100% - 24px));margin:14px 0 0 20px;border-collapse:collapse;table-layout:fixed;color:#fffbf0;font-family:var(--lpx-boton);font-size:12px;text-align:center}
.lpx-calendar th,.lpx-calendar td{height:34px;padding:0;font-weight:400;vertical-align:middle}
.lpx-calendar-date{position:relative;display:inline-block;width:30px;height:30px}
.lpx-day{position:relative;z-index:1;display:block;line-height:30px}
.lpx-day-active{color:#05251f;font-weight:700}
.lpx-calendar-heart{position:absolute;inset:0;z-index:0;display:block;width:30px;height:30px;color:#fffbf0}
@keyframes lpx-heart-beat{0%,28%,70%,to{transform:scale(1)}14%,42%{transform:scale(1.25)}}
@media(prefers-reduced-motion:reduce){.lpx-calendar-heart{animation:none}}

/* Destiny photo */
.lpx-destiny-section{padding-top:20px}
.lpx-calendar-photo{position:relative;height:min(88vw,680px);margin:0;overflow:hidden;border-radius:120px 0 0;background:#183229}
.lpx-calendar-photo .lpx-destiny{position:absolute;right:0;bottom:24px;left:0;width:100%;height:auto;object-fit:contain}

/* Schedule / Timeline */
.lpx-schedule-section{position:relative;isolation:isolate;padding:48px 0 40px}
.lpx-schedule-section>h2{margin:0 0 28px;color:#05251f;font-family:var(--lpx-hayollan);font-size:clamp(44px,12vw,56px);font-weight:400;line-height:1.15;text-align:center}
.lpx-timeline-spine{position:absolute;top:140px;left:20px;width:calc(100% - 40px);height:440px;overflow:visible}
.lpx-timeline-spine path{stroke:#05251f;stroke-width:1;opacity:.85}
.lpx-spine-leaf{position:absolute;z-index:1;width:26px;height:auto;object-fit:contain}
.lpx-spine-leaf-one{top:320px;left:48%;transform:translate(-50%,-50%) rotate(-16deg)}
.lpx-spine-leaf-two{top:460px;left:47%;transform:translate(-50%,-50%) rotate(20deg)}
.lpx-timeline-bottom-leaf{right:-20px;bottom:-32px;width:130px;transform-origin:right bottom}
.lpx-timeline-bottom-leaf>img{transform:rotate(-30deg)}
.lpx-schedule-section ol{position:relative;margin:0;padding:0;list-style:none}
.lpx-timeline-item{display:flex;flex-direction:column;align-items:center;gap:6px;width:220px;text-align:center;margin-bottom:28px}
.lpx-timeline-item-1{margin-left:0}
.lpx-timeline-item-2{margin-left:auto;margin-right:8%}
.lpx-timeline-item-3{margin-left:0}
.lpx-timeline-icon{display:block;width:48px;height:48px;flex:none;background:#05251f;mask:var(--lpx-icon) center/contain no-repeat;-webkit-mask:var(--lpx-icon) center/contain no-repeat}
.lpx-timeline-icon>img{display:block;width:100%;height:auto;visibility:hidden}
.lpx-timeline-item>span{display:block;max-width:130px;color:#05251f;font-family:var(--lpx-hepta);font-size:13px;line-height:1.45;text-transform:uppercase}
.lpx-timeline-item time{display:block;margin-bottom:2px;font-size:15px;font-weight:700}

/* Flow timeline (non-3 items) */
.lpx-schedule-flow{padding:48px 24px 60px}
.lpx-schedule-flow>h2{position:static}
.lpx-schedule-flow .lpx-timeline-track{position:relative;margin-top:20px}
.lpx-timeline-curve{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.lpx-timeline-curve path{stroke:#05251f;stroke-width:1;opacity:.8}
.lpx-timeline-curve-leaf{position:absolute;z-index:1;width:24px;height:auto;pointer-events:none}
.lpx-schedule-flow ol{position:relative;display:flex;flex-direction:column;gap:20px;padding:40px 0 48px}
.lpx-schedule-flow .lpx-timeline-item{position:relative;width:52%;height:auto;padding:0 8px}
.lpx-schedule-flow .lpx-timeline-item:nth-child(2n){align-self:flex-end}
.lpx-schedule-flow .lpx-timeline-item:only-child{align-self:center}
.lpx-timeline-track:has(li:only-child)>.lpx-timeline-curve,.lpx-timeline-track:has(li:only-child)>.lpx-timeline-curve-leaf{display:none}
.lpx-schedule-flow .lpx-timeline-item>span{max-width:100%;overflow-wrap:anywhere}

/* Album */
.lpx-gallery-section{position:relative;padding:48px 0 0;isolation:isolate}
.lpx-destiny-section+.lpx-gallery-section{padding-top:120px}
.lpx-album-heading{position:relative;margin-bottom:24%}
.lpx-album-decor{display:block;width:100%;aspect-ratio:3/2;object-fit:cover}
.lpx-album-title{position:absolute;z-index:2;top:48%;left:7%;width:46%;color:#fffbf0;transform:translateY(-55%)}
.lpx-album-title>span{display:block;font-family:var(--lpx-hayollan);font-size:clamp(52px,14vw,72px);line-height:.9}
.lpx-album-title>strong{display:block;margin:-10px 0 0 18px;font-family:var(--lpx-boton);font-size:clamp(32px,9vw,44px);font-weight:400;line-height:1.1;text-transform:uppercase;letter-spacing:.02em}
.lpx-album-photo{position:absolute;z-index:1;top:50%;right:6%;height:140%;aspect-ratio:7/10;margin:0;overflow:hidden;border-radius:40px;transform:translateY(-50%)}
.lpx-album-photo img{display:block;width:100%;aspect-ratio:7/10;object-fit:cover;border-radius:40px}
.lpx-gallery-grid{position:relative;z-index:1;width:calc(100% + 4px);margin:0 -2px}
.lpx-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0}
.lpx-photo-grid>div{aspect-ratio:243/360;padding:2px}
.lpx-photo-grid>div:first-child{grid-column:1/-1;aspect-ratio:243/160}
.lpx-photo-grid>div:nth-child(4),.lpx-photo-grid>div:nth-child(5){aspect-ratio:243/160}
.lpx-gallery-grid img{width:100%;height:100%;object-fit:cover}

/* Note / Invitation text */
.lpx-note{display:grid;min-height:420px;place-items:center;padding:48px 20px;isolation:isolate}
.lpx-note-card{display:flex;width:100%;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:36px 24px;border:1px solid rgba(5,37,31,.18);border-radius:40px;color:#05251f;text-align:center}
.lpx-note-title{display:block;width:min(100%,180px);height:auto;margin-bottom:20px}
.lpx-note-card p{width:100%;margin:0;color:#05251f;font-family:var(--lpx-hepta);font-size:13.5px;line-height:1.85;white-space:pre-line}
.lpx-note-signature{width:100%;margin-top:22px;color:#05251f;font-family:var(--lpx-hayollan);font-size:20px;line-height:1.4}

/* Guestbook */
.lpx-guestbook{min-height:480px}
.lpx-guestbook-inner{min-height:480px;margin-bottom:20px;overflow:visible;padding:44px 16px 36px;border-radius:0 0 48px;background:#05251f;color:#fffbf0;text-align:center}
.lpx-guestbook h2{margin:0 0 8px;color:#fffbf0;font-family:var(--lpx-hayollan);font-size:clamp(36px,10vw,46px);font-weight:500;line-height:1.2}
.lpx-guestbook-subtitle{max-width:400px;margin:0 auto 22px;color:rgba(255,251,240,.88);font-size:14px;line-height:1.55}
.lpx-wish-form{display:grid;max-width:400px;gap:12px;margin:0 auto;padding:16px;border-radius:12px;background:rgba(255,255,255,.1)}
.lpx-wish-form input,.lpx-wish-form textarea{width:100%;border:1px solid rgba(255,251,240,.35);border-radius:8px;padding:10px 14px;background:#fff;color:#212529;font:400 15px/1.4 var(--lpx-boton)}
.lpx-wish-form input{height:42px}
.lpx-wish-form textarea{min-height:72px;resize:vertical}
.lpx-form-actions{display:grid;gap:10px}
.lpx-form-primary-actions{display:flex;gap:8px}
.lpx-wish-suggest-button{width:42px;height:40px;flex:0 0 42px;border:1.5px solid #fffbf0;border-radius:8px;background:transparent;color:#fffbf0;font-size:16px;transition:transform .15s ease,background .15s}
.lpx-wish-suggest-button:hover{transform:scale(1.05);background:rgba(255,251,240,.12)}
.lpx-wish-form button[type=submit]{flex:1;height:40px;border:1.5px solid #fffbf0;border-radius:8px;padding:0 14px;background:#05251f;color:#fffbf0;font:500 13px/1 var(--lpx-boton);letter-spacing:.04em;text-transform:uppercase}
.lpx-wish-form button:disabled{opacity:.55}
.lpx-rsvp-button{width:100%;height:40px;margin:0;border:1.5px solid #05251f;border-radius:8px;padding:0 14px;background:#fff;color:#05251f;font:600 13px/1 var(--lpx-boton);letter-spacing:.04em;text-transform:uppercase}
.lpx-rsvp-button-standalone{margin-top:20px}
.lpx-rsvp-section{display:flex;justify-content:center;padding:36px 20px}
.lpx-wishes{display:grid;max-width:400px;gap:10px;max-height:360px;margin:18px auto 0;padding:0 2px 0 0;overflow-y:auto;overscroll-behavior:contain;scrollbar-color:rgba(255,251,240,.35) transparent;scrollbar-width:thin;list-style:none;text-align:left}
.lpx-wishes li{padding:12px 14px;border-left:2px solid rgba(255,251,240,.5);background:rgba(255,255,255,.08);color:#fffbf0;border-radius:0 8px 8px 0}
.lpx-wishes p{margin:4px 0;line-height:1.5;font-size:14px}
.lpx-wishes time{color:rgba(255,251,240,.65);font:11px/1.3 system-ui,sans-serif}
.lpx-wishes-empty{text-align:center;opacity:.75;border:none;background:transparent}
.lpx-comment-list{max-width:400px;margin:20px auto 0;text-align:left}
.lpx-private-message{padding-bottom:8px;color:rgba(255,251,240,.7);font:italic 14px/1.4 var(--lpx-boton)}
.lpx-private-message svg{width:14px;height:14px;margin-right:6px;fill:currentColor;vertical-align:-2px}

/* Countdown */
.lpx-countdown{margin:0;padding:48px 16px 32px;color:#05251f;text-align:center}
.lpx-countdown>span{display:block;margin-bottom:14px;font-family:var(--lpx-hayollan);font-size:clamp(40px,11vw,50px);line-height:1}
.lpx-countdown-inner{display:flex;align-items:center;justify-content:center;color:#05251f;font-family:var(--lpx-hepta);font-size:clamp(26px,7vw,32px);line-height:1.2}
.lpx-countdown-value{width:44px;flex:0 0 44px;text-align:center}
.lpx-countdown-colon{padding:0 8px;opacity:.5}

/* Gifts */
.lpx-gifts{padding:40px 20px 48px;text-align:center}
.lpx-gift-title{margin:0 0 6px;font-family:var(--lpx-hayollan);font-size:clamp(36px,10vw,46px);color:#05251f}
.lpx-gift-sub{margin:0 0 24px;color:#69706a;font-size:14px}
.lpx-gift-box{position:relative;display:inline-block;width:200px;height:220px;border:0;background:none;cursor:pointer;padding:0}
.lpx-gift-shadow{position:absolute;left:20%;right:20%;bottom:8px;height:14px;border-radius:50%;background:rgba(5,37,31,.18);filter:blur(4px)}
.lpx-gift-img{position:relative;z-index:2;width:160px;height:auto;margin:0 auto;display:block}
.lpxg-decor{position:absolute;pointer-events:none}
.lpx-sp{position:absolute;color:#c9a24a;font-size:16px;line-height:1;opacity:.7}
.lpx-sp.a{left:6px;top:56px}.lpx-sp.b{right:10px;top:80px;animation-delay:.5s}.lpx-sp.c{left:18px;top:148px;animation-delay:1.1s}.lpx-sp.d{right:24px;top:18px;animation-delay:1.6s}
.lpx-gift-hint{position:absolute;left:0;right:0;bottom:0;text-align:center;color:#69706a;font-size:12px;letter-spacing:.02em}

/* Thanks */
.lpx-thanks{color:#fffbf0}
.lpx-thanks-image{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:48px 0 0;background:#05251f}
.lpx-thanks-image>img{display:block;width:100%;height:100%;object-fit:cover}
.lpx-thanks-image:after{position:absolute;inset:0;background:linear-gradient(180deg,transparent,rgba(0,0,0,.55));content:"";pointer-events:none}
.lpx-thanks-content{position:absolute;z-index:1;inset:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:24px 24px 28px;color:#fffbf0;text-align:left}
.lpx-thanks-content>span{font-family:var(--lpx-hayollan);font-size:clamp(40px,11vw,50px);line-height:1.2}

/* Animations */
.lpx-wow:not([data-lpx-state]){visibility:hidden}
.lpx-wow[data-lpx-state=run]{animation-duration:1s;animation-fill-mode:both;animation-timing-function:ease}
.lpx-wow.lpx-slow[data-lpx-state=run]{animation-duration:1.6s}
.lpx-fade-in[data-lpx-state=run]{animation-name:lpx-fade-in}
.lpx-fade-in-up-slow[data-lpx-state=run]{animation-name:lpx-fade-in-up-slow}
.lpx-fade-in-down-slow[data-lpx-state=run]{animation-name:lpx-fade-in-down-slow}
.lpx-fade-in-left-slow[data-lpx-state=run]{animation-name:lpx-fade-in-left-slow}
.lpx-fade-in-right-slow[data-lpx-state=run]{animation-name:lpx-fade-in-right-slow}
.lpx-rotate-in-down-right[data-lpx-state=run]{animation-name:lpx-rotate-in-down-right}
.lpx-heart-beat[data-lpx-state=run]{animation-name:lpx-heart-beat;animation-duration:1.3s;animation-iteration-count:1000;animation-timing-function:ease-in-out}
.lpx-photo-grid>div:nth-child(2n).lpx-fade-in-left-slow[data-lpx-state=run]{animation-name:lpx-fade-in-right-slow}
@keyframes lpx-fade-in{0%{opacity:0}to{opacity:1}}
@keyframes lpx-fade-in-up-slow{0%{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes lpx-fade-in-down-slow{0%{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:translateY(0)}}
@keyframes lpx-fade-in-left-slow{0%{opacity:0;transform:translate3d(-4%,0,0)}to{opacity:1;transform:translateZ(0)}}
@keyframes lpx-fade-in-right-slow{0%{opacity:0;transform:translate3d(16px,0,0)}to{opacity:1;transform:translateZ(0)}}
.lpx-leaf-in-down-left[data-lpx-state=run]{animation-name:lpx-leaf-in-down-left}
.lpx-leaf-in-down-right[data-lpx-state=run]{animation-name:lpx-leaf-in-down-right}
@keyframes lpx-leaf-in-down-left{0%{opacity:0;transform:rotate(-40deg)}to{opacity:1;transform:none}}
@keyframes lpx-leaf-in-down-right{0%{opacity:0;transform:rotate(40deg)}to{opacity:1;transform:none}}
@keyframes lpx-rotate-in-down-right{0%{opacity:0;transform:rotate(40deg)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.lpx-wow:not([data-lpx-state]){visibility:visible;animation:none!important}}

/* Music player */
.lpx-music{position:fixed;right:14px;bottom:52px;z-index:40}
.lpx-music button{position:relative;display:block;width:46px;height:46px;border:0;border-radius:50%;padding:0;cursor:pointer;background:none;box-shadow:0 8px 18px -4px rgba(0,0,0,.28);transition:transform .2s}
.lpx-music button:hover{transform:scale(1.08)}
.lpx-music button:active{transform:scale(.96)}
.lpx-music .disc{position:absolute;inset:0;border-radius:50%;background:linear-gradient(to right bottom,${MUSIC_COLOR}cc,${MUSIC_COLOR},${MUSIC_COLOR}dd)}
.lpx-music .disc:before{content:"";position:absolute;inset:3px;border-radius:50%;border:1px solid rgba(255,255,255,.18)}
.lpx-music .disc:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(to top right,rgba(255,255,255,.28),transparent 55%)}
.lpx-music .ico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff}
.lpx-music .eq{display:flex;align-items:flex-end;gap:2px;height:14px}
.lpx-music .eq i{display:block;width:3px;border-radius:999px;background:#fff}
.lpx-music .ping{position:absolute;inset:0;border-radius:50%;background:${MUSIC_COLOR};opacity:.55;pointer-events:none}
.lpx-music .tip{position:absolute;right:0;bottom:54px;white-space:nowrap;border-radius:8px;padding:7px 12px;background:${MUSIC_COLOR};color:#fff;font-size:13px;font-weight:500;box-shadow:0 8px 16px -4px rgba(0,0,0,.25)}
.lpx-music .tip:after{content:"";position:absolute;right:14px;bottom:-7px;border:5px solid transparent;border-top:7px solid ${MUSIC_COLOR};border-bottom:0}
.lpx-music-spin{animation:lpx-spin-cd 3s linear infinite}
.lpx-music-bounce{animation:lpx-bounce-gentle 2s ease-in-out infinite}
.lpx-music-ping{animation:lpx-ping-slow 1.5s cubic-bezier(0,0,.2,1) infinite}
.lpx-music-dance-1{animation:lpx-dance .4s ease-in-out infinite}
.lpx-music-dance-2{animation:lpx-dance .4s ease-in-out .1s infinite}
.lpx-music-dance-3{animation:lpx-dance .4s ease-in-out .2s infinite}
.lpx-music-dance-4{animation:lpx-dance .4s ease-in-out .3s infinite}
@keyframes lpx-spin-cd{to{transform:rotate(360deg)}}
@keyframes lpx-dance{0%,to{height:22%}50%{height:100%}}
@keyframes lpx-bounce-gentle{0%,to{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes lpx-ping-slow{0%{transform:scale(1);opacity:.55}75%,to{transform:scale(1.7);opacity:0}}

/* Modal + Lightbox */
.lpx-mo{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55)}
.lpx-dlg{position:relative;width:100%;max-width:400px;max-height:90svh;overflow:auto;border-radius:14px;background:var(--lpx-paper);color:#05251f;font-family:var(--lpx-hepta);box-shadow:0 20px 50px rgba(0,0,0,.4)}
.lpx-dlg-head{padding:14px 44px;background:var(--lpx-forest);color:#fffbf0;text-align:center;font-family:var(--lpx-hayollan);font-size:28px;line-height:1.3}
.lpx-dlg-x{position:absolute;right:6px;top:6px;width:40px;height:40px;border:0;background:none;color:#fffbf0;font:26px/1 Georgia,serif;cursor:pointer}
.lpx-dlg-body{padding:20px}
.lpx-dlg-body label{display:block;margin-top:14px;font-size:14px}
.lpx-dlg-body label:first-child{margin-top:0}
.lpx-dlg-body input[type=text],.lpx-dlg-body select{display:block;width:100%;min-height:42px;margin-top:6px;padding:.4rem .75rem;border:1px solid #d8d4cc;border-radius:8px;background:#fff;color:#212529;font-size:15px}
.lpx-dlg-body input:focus,.lpx-dlg-body select:focus{border-color:#05251f;outline:0}
.lpx-dlg-body .sub{margin:0 0 14px;font-size:14px;text-align:center;color:var(--lpx-muted);line-height:1.55}
.lpx-dlg-body .acts{display:flex;justify-content:center;gap:12px;margin-top:20px}
.lpx-dlg-body .go{min-width:150px;min-height:42px;padding:.4rem .75rem;border:1.5px solid var(--lpx-forest);border-radius:8px;background:var(--lpx-forest);color:#fffbf0;font-size:13px;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}
.lpx-dlg-body .go:disabled{opacity:.55;cursor:not-allowed}
.lpx-rd{display:flex;gap:10px;margin-top:14px}
.lpx-rd label{flex:1;margin:0!important;padding:10px 4px;border:1px solid var(--lpx-forest);border-radius:8px;text-align:center;cursor:pointer;color:var(--lpx-forest);font-size:13px}
.lpx-rd label.on{background:var(--lpx-forest);color:#fffbf0}
.lpx-rd input{position:absolute;opacity:0;width:0;height:0}
.lpx-seg{display:flex;gap:8px;margin-bottom:14px}
.lpx-seg button{flex:1;min-height:40px;border:1px solid var(--lpx-forest);border-radius:8px;background:none;color:var(--lpx-forest);cursor:pointer;font-size:13px}
.lpx-seg button.on{background:var(--lpx-forest);color:#fffbf0}
.lpx-qr{display:flex;align-items:center;justify-content:center;width:180px;height:180px;margin:0 auto 14px;padding:8px;border:1px dashed var(--lpx-forest);border-radius:10px;font-size:13px;color:#888;text-align:center}
.lpx-qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.lpx-bank{text-align:center;line-height:1.65}
.lpx-bank b{display:block;font-size:16px;color:var(--lpx-forest)}
.lpx-bank .no{display:inline-flex;align-items:center;gap:10px;font-size:18px;font-weight:700;letter-spacing:.03em}
.lpx-bank .no button{border:1px solid var(--lpx-forest);border-radius:999px;padding:2px 12px;background:none;color:var(--lpx-forest);font-size:12px;font-weight:400;cursor:pointer}
.lpx-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(0,10,8,.94)}
.lpx-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.lpx-lb button{border:0;background:none;padding:8px;color:#fff;font-size:36px;line-height:1;cursor:pointer}
.lpx-lb .x{position:absolute;right:12px;top:8px}
.lpx-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ccc;font:13px system-ui,sans-serif}

/* Gift box animations (kept concise) */
@keyframes lpxgGiftBob{0%,to{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes lpxgBoxPop{0%{transform:translateY(0) scale(1)}45%{transform:translateY(-12px) scale(1.06) rotate(-2deg)}to{transform:translateY(-6px) scale(1.04)}}
@keyframes lpxgHintPulse{0%,to{opacity:.45}50%{opacity:1}}
@keyframes lpxgSparkleAnim{0%,to{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.1)}}
@keyframes lpxgDecorFlyUp1{0%{translate:0;opacity:1}55%{translate:-5px -24px;opacity:1}80%{translate:-12px -48px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp2{0%{translate:0;opacity:1}55%{translate:5px -26px;opacity:1}80%{translate:12px -52px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp3{0%{translate:0;opacity:1}55%{translate:-3px -28px;opacity:1}80%{translate:-8px -56px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp4{0%{translate:0;opacity:1}55%{translate:4px -30px;opacity:1}80%{translate:10px -60px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp5{0%{translate:0;opacity:1}55%{translate:-2px -34px;opacity:1}80%{translate:-6px -68px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp6{0%{translate:0;opacity:1}55%{translate:3px -32px;opacity:1}80%{translate:8px -64px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
@keyframes lpxgDecorFlyUp7{0%{translate:0;opacity:1}55%{translate:5px -30px;opacity:1}80%{translate:12px -62px;opacity:0}81%{translate:0;opacity:0}to{translate:0;opacity:1}}
.lpxg-bob{animation:lpxgGiftBob 3s ease-in-out infinite}
.lpx-gift-box:hover .lpxg-box,.lpx-gift-box:focus-visible .lpxg-box{animation:lpxgBoxPop .65s cubic-bezier(.34,1.56,.64,1) forwards}
.lpxg-hint{animation:lpxgHintPulse 2s ease-in-out infinite}
.lpxg-sparkle{animation:lpxgSparkleAnim 2s ease-in-out infinite}
.lpxg-sparkle-2{animation:lpxgSparkleAnim 2s ease-in-out .5s infinite}
.lpxg-sparkle-3{animation:lpxgSparkleAnim 2s ease-in-out 1.1s infinite}
.lpxg-sparkle-4{animation:lpxgSparkleAnim 2s ease-in-out 1.6s infinite}
.lpx-gift-box:hover .lpxg-decor-1,.lpx-gift-box:focus-visible .lpxg-decor-1{animation:lpxgDecorFlyUp1 1.5s ease-in-out infinite}
.lpx-gift-box:hover .lpxg-decor-2,.lpx-gift-box:focus-visible .lpxg-decor-2{animation:lpxgDecorFlyUp2 1.7s ease-in-out .12s infinite}
.lpx-gift-box:hover .lpxg-decor-3,.lpx-gift-box:focus-visible .lpxg-decor-3{animation:lpxgDecorFlyUp3 1.35s ease-in-out .25s infinite}
.lpx-gift-box:hover .lpxg-decor-4,.lpx-gift-box:focus-visible .lpxg-decor-4{animation:lpxgDecorFlyUp4 1.6s ease-in-out .4s infinite}
.lpx-gift-box:hover .lpxg-decor-5,.lpx-gift-box:focus-visible .lpxg-decor-5{animation:lpxgDecorFlyUp5 1.8s ease-in-out .08s infinite}
.lpx-gift-box:hover .lpxg-decor-6,.lpx-gift-box:focus-visible .lpxg-decor-6{animation:lpxgDecorFlyUp6 1.25s ease-in-out .3s infinite}
.lpx-gift-box:hover .lpxg-decor-7,.lpx-gift-box:focus-visible .lpxg-decor-7{animation:lpxgDecorFlyUp7 1.6s ease-in-out .18s infinite}
@media(prefers-reduced-motion:reduce){.lpxg-bob,.lpxg-hint,.lpxg-sparkle,.lpxg-sparkle-2,.lpxg-sparkle-3,.lpxg-sparkle-4,.lpxg-decor,.lpxg-decor-1,.lpxg-decor-2,.lpxg-decor-3,.lpxg-decor-4,.lpxg-decor-5,.lpxg-decor-6,.lpxg-decor-7{animation:none!important}.lpx-gift-box:hover .lpxg-box,.lpx-gift-box:focus-visible .lpxg-box{animation:none!important;transform:none}}

/* Mobile refinements */
@media(max-width:400px){
  .lpx-info{padding-inline:16px}
  .lpx-family-row{gap:16px}
  .lpx-hero-names{font-size:38px;padding-right:20px}
  .lpx-banner-body{padding:32px 56px 24px 18px}
  .lpx-date-vertical{right:14px;font-size:40px}
  .lpx-note-card{padding:28px 18px;border-radius:28px}
  .lpx-couple-names{font-size:clamp(36px,11vw,48px)}
}
`;

/* Font-face + base tokens + reset nhẹ */
const EXTRA_CSS = `
@font-face{font-family:"LPX Boton";src:url(${B}font/Boton.ttf) format("truetype");font-weight:400;font-display:swap}
@font-face{font-family:"LPX Hayollan";src:url(${B}font/Hayollan-VN.ttf) format("truetype");font-weight:400;font-display:swap}
@font-face{font-family:"LPX Roboto Slab";src:url(${B}font/Roboto-Slab.ttf) format("truetype");font-weight:400;font-display:swap}
@font-face{font-family:"LPX Hepta Slab";src:url(${B}font/Hepta-Slab.ttf) format("truetype");font-weight:400;font-display:swap}
@font-face{font-family:"LPX Hepta Slab";src:url(${B}font/Hepta-Slab-Bold.ttf) format("truetype");font-weight:700;font-display:swap}
@font-face{font-family:"LPX Edwardian";src:url(${B}font/UTM-Edwardian.ttf) format("truetype");font-weight:400;font-display:swap}
.lpx{
  --lpx-forest:#05251f;
  --lpx-gold:#92733b;
  --lpx-muted:#69706a;
  --lpx-paper:#fffbf0;
  --lpx-boton:"LPX Boton",var(--f-lpx-display),Georgia,"Times New Roman",serif;
  --lpx-hayollan:"LPX Hayollan",var(--f-lpx-script),cursive;
  --lpx-roboto:"LPX Roboto Slab",Georgia,serif;
  --lpx-hepta:"LPX Hepta Slab",Georgia,serif;
  --lpx-edwardian:"LPX Edwardian",cursive;
  --lpx-dancing:var(--f-lpx-script),"Dancing Script",cursive;
  font-family:var(--lpx-boton);
}
.lpx *,.lpx *:before,.lpx *:after{box-sizing:border-box}
:where(.lpx) :is(h1,h2,h3,p,ul,ol,figure){margin:0}
:where(.lpx) :is(img,svg){display:block;max-width:100%;height:auto}
:where(.lpx) :is(button,input,textarea,select){font:inherit;color:inherit;margin:0}
:where(.lpx) button{background:transparent;border:0;padding:0;cursor:pointer}
:where(.lpx) a{color:inherit}
.lpx-msg{margin:6px 0 0;font-size:13px;color:#fffbf0}
.lpx-msg.err{color:#ffb4b4}
`;

const wow = (a: string, slow = false) => `lpx-wow lpx-${a}${slow ? " lpx-slow" : ""}`;

const dtNum = (d: Date, o: Intl.DateTimeFormatOptions) =>
  Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));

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
const capVi = (s: string) =>
  s.toLocaleLowerCase("vi-VN").replace(/(^|[\s/(])(\S)/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("vi-VN"));
const fmtAt = (at: unknown) => {
  if (!at) return "";
  const d = new Date(at as string);
  return Number.isNaN(d.getTime())
    ? ""
    : new Intl.DateTimeFormat("vi-VN", {
        timeZone: TZ,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour12: false,
      }).format(d);
};
const nameSize = (s: string) => Math.round(Math.max(34, Math.min(60, 620 / Math.max(Array.from(s.trim()).length, 1))));
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const parentLabel = (s: string) => s.replace(/^(Ông|Bà)\s+/i, "$1: ");

function Asset({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

function useWow(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    const pending = () => root.querySelectorAll<HTMLElement>(".lpx-wow:not([data-lpx-state])");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const mark = () => pending().forEach((el) => { el.dataset.lpxState = "done"; });
      mark();
      const mo = new MutationObserver(mark);
      mo.observe(root, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const run = (el: HTMLElement) => {
      if (el.dataset.lpxState) return;
      el.dataset.lpxState = "run";
      const end = (ev: AnimationEvent) => {
        if (ev.target === el) {
          el.dataset.lpxState = "done";
          el.removeEventListener("animationend", end);
        }
      };
      el.addEventListener("animationend", end);
    };
    const io = new IntersectionObserver((list) => {
      for (const it of list) if (it.isIntersecting) {
        io.unobserve(it.target);
        run(it.target as HTMLElement);
      }
    });
    const seen = new WeakSet<Element>();
    const scan = () => pending().forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        io.observe(el);
      }
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [ref, enabled]);
}

function curvePath(p: { x: number; y: number }[]) {
  if (p.length < 2) return "";
  let d = `M ${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i],
      b = p[i],
      c = p[i + 1],
      e = p[i + 2] ?? c,
      k = 1 / 6;
    d += ` C ${b.x + (c.x - a.x) * k} ${b.y + (c.y - a.y) * k}, ${c.x - (e.x - b.x) * k} ${c.y - (e.y - b.y) * k}, ${c.x} ${c.y}`;
  }
  return d;
}

function TimelineCurve({ listRef, count }: { listRef: React.RefObject<HTMLOListElement | null>; count: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);
  const [leaves, setLeaves] = useState<{ x: number; y: number; rot: number }[]>([]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const box = list.getBoundingClientRect();
      const items = Array.from(list.children) as HTMLElement[];
      if (!items.length || !box.width) return;
      const pts = items.map((el, i) => {
        const r = el.getBoundingClientRect();
        return { x: (i % 2 === 0 ? 0.68 : 0.32) * box.width, y: r.top - box.top + r.height / 2 };
      });
      const first = pts[0],
        last = pts[pts.length - 1];
      pts.unshift({ x: first.x, y: Math.max(0, first.y - 40) });
      pts.push({ x: last.x, y: Math.min(box.height, last.y + 56) });
      setGeo({ w: box.width, h: box.height, d: curvePath(pts) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [listRef, count]);
  useEffect(() => {
    const p = pathRef.current;
    if (!p || !geo) return;
    const len = p.getTotalLength();
    const n = Math.max(1, count - 1);
    setLeaves(
      Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const pt = p.getPointAtLength(len * (k / (n + 1)));
        return { x: pt.x, y: pt.y, rot: k % 2 ? -16 : 20 };
      }),
    );
  }, [geo, count]);
  if (!geo) return null;
  return (
    <>
      <svg className="lpx-timeline-curve" aria-hidden viewBox={`0 0 ${geo.w} ${geo.h}`}>
        <path ref={pathRef} d={geo.d} fill="none" />
      </svg>
      {leaves.map((l, i) => (
        <img
          key={i}
          className="lpx-timeline-curve-leaf"
          src={IMG.leaf}
          alt=""
          aria-hidden
          style={{ left: l.x, top: l.y, transform: `translate(-50%, -50%) rotate(${l.rot}deg)` }}
        />
      ))}
    </>
  );
}

function MiniCalendar({ y, m, day }: { y: number; m: number; day: number }) {
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const weeks = Math.ceil((first + total) / 7);
  const month = `Tháng ${m}`;
  return (
    <div className="lpx-calendar" aria-label={`${month} năm ${y}`}>
      <h3 className={wow("fade-in-left-slow")}>{month}</h3>
      <div className={`lpx-calendar-line ${wow("fade-in")}`} aria-hidden>
        <span />
        <i />
      </div>
      <table className={wow("fade-in-up-slow")}>
        <thead>
          <tr>
            {WEEK.map((w) => (
              <th key={w} scope="col">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, r) => (
            <tr key={r}>
              {Array.from({ length: 7 }, (_, c) => {
                const n = r * 7 + c - first + 1;
                const ok = n >= 1 && n <= total;
                const on = ok && n === day;
                return (
                  <td key={c}>
                    {ok ? (
                      <span className="lpx-calendar-date">
                        {on && (
                          <svg className={`lpx-calendar-heart ${wow("heart-beat")}`} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                            <path d={HEART_SM} />
                          </svg>
                        )}
                        <span className={on ? "lpx-day lpx-day-active" : "lpx-day"}>{n}</span>
                      </span>
                    ) : (
                      <span aria-hidden />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LaPhongXanhTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toLaPhongXanh(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  // pos từ media.photos (vd "50% 30%", "center top") — fallback giống mẫu gốc
  const POS = data.media.photos.map((p) => (p as { pos?: string }).pos ?? "50% 38%");
  const posAt = (i: number | null | undefined) => (i != null && POS[i] ? POS[i] : "50% 38%");
  const HERO = data.media.hero_url ?? data.media.cover_url ?? PHOTOS[0] ?? null;
  // Nếu HERO trùng ảnh đầu album thì dùng pos[0], không thì center
  const heroPos =
    HERO && PHOTOS[0] === HERO ? posAt(0) : "50% 36%";
  const MUSIC = data.media.music_url ?? "";
  const [P1, P2, P3] = PHOTOS;
  const GRID = PHOTOS.slice(3);
  const GRID_POS = POS.slice(3);
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()));

  const [seal, setSeal] = useState<"hint" | "idle" | "press-in" | "press-out" | "fly">("hint");
  const [isOpen, setIsOpen] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [gone, setGone] = useState(false);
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
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLElement>(null);
  const tlRef = useRef<HTMLOListElement>(null);
  const hasAutoScrolled = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  useWow(root, cleared);

  const cer = useMemo(() => parts(W.ceremony.at), [W.ceremony.at]);
  const par = useMemo(() => parts(W.party.at), [W.party.at]);
  const showCeremony = !!cer && !!W.ceremony.place;
  const showMap = on("map");
  const target = cer ?? par;

  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cleared || preview || hasAutoScrolled.current) return;
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select, [role='button']")) return;
    hasAutoScrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 30000 });
  };

  useEffect(() => {
    if (!target) return;
    const tick = () => setLeft(Math.max(0, target.d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  useEffect(() => {
    document.body.style.overflow = cleared ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cleared]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDlg(null);
        setLb(null);
      }
      if (lb !== null && GRID.length > 0) {
        if (e.key === "ArrowLeft") setLb((lb + GRID.length - 1) % GRID.length);
        if (e.key === "ArrowRight") setLb((lb + 1) % GRID.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb, GRID.length]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!cleared || !MUSIC || playing) return;
    setHint(true);
    const id = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(id);
  }, [cleared, MUSIC, playing]);

  const openSeal = () => {
    if (seal !== "hint") return;
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    if (reduced()) {
      setIsOpen(true);
      setCleared(true);
      setGone(true);
      return;
    }
    setSeal("idle");
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    at(K.pressIn, () => setSeal("press-in"));
    at(K.pressOut, () => setSeal("press-out"));
    at(K.fly, () => setSeal("fly"));
    at(K.open, () => setIsOpen(true));
    at(K.clearing, () => setCleared(true));
    at(K.remove, () => setGone(true));
  };

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) {
      setWish({ name: "", text: "" });
      setSaved((n) => n + 1);
    }
  };

  const suggest = () => {
    setWish((w) => ({ ...w, text: SUGGEST[sug % SUGGEST.length] }));
    setSug(sug + 1);
  };

  const sendRsvp = () => {
    if (!rsvp.name.trim()) return;
    // TODO: gọi POST /api/public/invitations/{slug}/rsvp khi có API
    setRsvpDone(true);
  };

  const copyNo = (v: string) => {
    navigator.clipboard?.writeText(v).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const cd = s === null ? null : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const names = `${W.groom.short} & ${W.bride.short}`;
  const flow = W.schedule.length !== 3;
  const showSchedule = on("schedule") && W.schedule.length > 0;
  const vars = { "--lpx-forest": th.primary } as React.CSSProperties;
  const note = W.closing || T.note;
  const rsvpButton = (cls: string) => (
    <button type="button" className={cls} onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}>
      {T.rsvpOpen}
    </button>
  );

  return (
    <div className={`lpx ${fDisplay.variable} ${fScript.variable}`} style={vars}>
      <style>{CORE_CSS + EXTRA_CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      <div className="lpx-page" onClick={handlePageClick}>
        {MUSIC && cleared && (
          <div className="lpx-music">
            {hint && !playing && <div className="tip lpx-music-bounce">{T.hint}</div>}
            {!playing && hint && <span className="ping lpx-music-ping" />}
            <button type="button" onClick={toggleMusic} aria-label={playing ? T.pause : T.play}>
              <span className={`disc ${playing ? "lpx-music-spin" : ""}`} />
              <span className="ico">
                {playing ? (
                  <span className="eq" aria-hidden>
                    {[58, 100, 38, 78].map((h, i) => (
                      <i key={i} className={`lpx-music-dance-${i + 1}`} style={{ height: `${h}%` }} />
                    ))}
                  </span>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                  </svg>
                )}
              </span>
            </button>
          </div>
        )}

        {/* PHONG BÌ */}
        {!gone && (
          <div className="lpx-intro">
            <div className={`lpx-envelope-scene${isOpen ? " is-open" : ""}${cleared ? " is-clearing" : ""}`}>
              <div className="lpx-envelope-body" aria-hidden />
              <div className="lpx-envelope-lower">
                <div className="lpx-envelope-invite">
                  <div className="lpx-envelope-invite-to">{T.salutation}</div>
                </div>
                <div className="lpx-envelope-names">
                  {W.groom.short} &amp; {W.bride.short}
                </div>
              </div>
              <div className="lpx-envelope-flap" aria-hidden />
              <button
                type="button"
                className={`lpx-envelope-seal ${seal}`}
                aria-label={T.openSeal}
                disabled={seal !== "hint"}
                onClick={openSeal}
              >
                <span className="lpx-envelope-seal-art" />
              </button>
              <span className="lpx-envelope-finger" aria-hidden>
                <img src={IMG.finger} alt="" />
              </span>
            </div>
          </div>
        )}

        <main className="lpx-card" ref={root}>
          {/* ẢNH BÌA */}
          <section className="lpx-banner">
            <div className="lpx-banner-photo">
              {HERO ? (
                <div className={`lpx-banner-image ${wow("fade-in")}`}>
                  <img src={HERO} alt="Ảnh cưới" style={{ objectPosition: heroPos }} />
                </div>
              ) : (
                <div className="lpx-banner-image empty" />
              )}
              <div className="lpx-hero-names">
                <img className={`lpx-hero-and ${wow("fade-in-down-slow")}`} src={IMG.and} alt="" aria-hidden />
                <span className={`lpx-name ${wow("fade-in-left-slow")}`}>{W.groom.short}</span>
                <span className={`lpx-name ${wow("fade-in-right-slow")}`}>{W.bride.short}</span>
              </div>
            </div>
            <div className="lpx-banner-body">
              <div className={`lpx-love-story ${wow("fade-in-left-slow")}`}>
                <span>{T.loveStory}</span>
                {W.loveStory && <p style={{ whiteSpace: "pre-line" }}>{W.loveStory}</p>}
              </div>
              {par && (
                <div className="lpx-date-vertical" aria-label={`Ngày ${par.day} tháng ${par.m} năm ${par.y}`}>
                  <span className={wow("fade-in-right-slow")}>{pad(par.day)}</span>
                  <i />
                  <span className={wow("fade-in-right-slow")}>{pad(par.m)}</span>
                  <i />
                  <span className={wow("fade-in-right-slow")}>{String(par.y).slice(-2)}</span>
                </div>
              )}
            </div>
          </section>

          {(P1 ?? HERO) && (
            <figure className={`lpx-single-photo ${wow("fade-in")}`}>
              <img
                src={(P1 ?? HERO) as string}
                alt="Khoảnh khắc của cô dâu và chú rể"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: P1 ? posAt(0) : heroPos }}
              />
            </figure>
          )}

          {/* HAI BÊN GIA ĐÌNH + SỰ KIỆN */}
          <section className="lpx-info" id="card-info">
            {fams.length > 0 && (
              <>
                <div className="lpx-family-row">
                  {fams.map((f, i) => (
                    <article
                      key={f.title}
                      className={`lpx-family ${i === 0 ? "lpx-family-left" : "lpx-family-right"} ${wow(i === 0 ? "fade-in-left-slow" : "fade-in-right-slow")}`}
                    >
                      <div className="lpx-family-label">{f.title}</div>
                      {f.parents
                        .filter((x) => x.trim())
                        .map((x) => (
                          <div key={x} className="lpx-family-parent">
                            {parentLabel(x)}
                          </div>
                        ))}
                      {f.addr && <div className="lpx-address">{f.addr}</div>}
                    </article>
                  ))}
                </div>
                <div className={`lpx-family-divider ${wow("fade-in")}`} aria-hidden>
                  <span className="lpx-family-divider-line" />
                  <span className="lpx-family-divider-dot" />
                </div>
              </>
            )}
            <p className={`lpx-greeting ${wow("fade-in-down-slow")}`}>{T.introText}</p>
            <div className="lpx-couple-names">
              {[W.groom, W.bride].map((p, i) => {
                const full = p.full || p.short;
                return (
                  <span key={i} className={wow(i === 0 ? "fade-in-left-slow" : "fade-in-right-slow")} style={{ fontSize: nameSize(full) }}>
                    {full}
                  </span>
                );
              })}
            </div>

            {(showCeremony || par) && (
              <div className="lpx-events">
                {showCeremony && cer && (
                  <article className={`lpx-event ${wow("fade-in-up-slow")}`}>
                    <div className="lpx-event-heading">
                      <span className="lpx-event-name">{W.ceremony.label}</span>
                      <p className="lpx-event-caption">{T.atTime}</p>
                    </div>
                    <div className="lpx-event-time">{[W.ceremony.time, capVi(cer.weekday)].filter(Boolean).join(", ")}</div>
                    <div className="lpx-event-date">
                      <span>{pad(cer.day)}</span>
                      <i aria-hidden />
                      <span>{pad(cer.m)}</span>
                      <i aria-hidden />
                      <span>{String(cer.y).slice(-2)}</span>
                    </div>
                    {W.ceremony.lunar && <small className="lpx-event-lunar">{W.ceremony.lunar}</small>}
                    <div className="lpx-event-address">
                      <div className="lpx-event-address-label">{W.ceremony.place}</div>
                    </div>
                  </article>
                )}
                {par && (
                  <article className="lpx-event">
                    <div className="lpx-event-heading">
                      <span className="lpx-event-name">{T.partyTitle}</span>
                      <p className="lpx-event-caption">{T.atTime}</p>
                    </div>
                    <div className="lpx-event-time">{[W.party.time, capVi(par.weekday)].filter(Boolean).join(", ")}</div>
                    <div className="lpx-event-date">
                      <span>{pad(par.day)}</span>
                      <i aria-hidden />
                      <span>{pad(par.m)}</span>
                      <i aria-hidden />
                      <span>{String(par.y).slice(-2)}</span>
                    </div>
                    {!showCeremony && W.party.lunar && <small className="lpx-event-lunar">{W.party.lunar}</small>}
                    {(W.party.guestTime || W.party.startTime) && (
                      <div className="lpx-reception-times">
                        {W.party.guestTime && (
                          <div>
                            <span>{T.guestArrival}</span>
                            <strong>{W.party.guestTime}</strong>
                          </div>
                        )}
                        {W.party.startTime && (
                          <div>
                            <span>{T.partyStart}</span>
                            <strong>{W.party.startTime}</strong>
                          </div>
                        )}
                      </div>
                    )}
                    {(W.party.place || W.party.address) && (
                      <div className="lpx-event-address">
                        <p className="lpx-event-caption lpx-venue-caption">{T.venueCaption}</p>
                        {W.party.place && <div className="lpx-event-address-label lpx-party-venue-name">{W.party.place}</div>}
                        {W.party.address && <div className="lpx-event-address-details">{W.party.address}</div>}
                      </div>
                    )}
                    {showMap && W.party.mapUrl && (
                      <div className="lpx-event-map">
                        <a href={W.party.mapUrl} target="_blank" rel="noopener noreferrer">
                          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                            <path d={PIN} />
                          </svg>
                          {T.directions}
                        </a>
                      </div>
                    )}
                  </article>
                )}
              </div>
            )}
            <div className={`lpx-leaf lpx-info-leaf ${wow("leaf-in-down-left")}`} aria-hidden>
              <Asset src={IMG.leaf} />
            </div>
          </section>

          {/* LỊCH THÁNG */}
          {par && (
            <section className="lpx-calendar-section">
              <MiniCalendar y={par.y} m={par.m} day={par.day} />
              {W.party.calendarUrl && (
                <a className="lpx-calendar-link" href={W.party.calendarUrl} target="_blank" rel="noopener noreferrer">
                  Thêm vào lịch
                </a>
              )}
            </section>
          )}

          {/* ẢNH + DESTINY */}
          {(P2 ?? HERO) && (
            <section className="lpx-destiny-section" aria-label="Ảnh cưới">
              <figure className={`lpx-calendar-photo ${wow("fade-in-up-slow")}`}>
                <img
                  src={(P2 ?? HERO) as string}
                  alt="Ảnh cưới"
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: P2 ? posAt(1) : heroPos }}
                />
                <Asset src={IMG.destiny} className="lpx-destiny" />
              </figure>
            </section>
          )}

          {/* LỊCH TRÌNH */}
          {showSchedule && (
            <section className={`lpx-schedule-section${flow ? " lpx-schedule-flow" : ""}`} style={flow ? undefined : { minHeight: 680 }}>
              <h2 className={wow("fade-in-right-slow")}>{T.timeline}</h2>
              {!flow && (
                <>
                  <svg className="lpx-timeline-spine" preserveAspectRatio="none" aria-hidden viewBox={SPINE_VIEW}>
                    <path d={SPINE_D} fill="none" />
                  </svg>
                  <Asset src={IMG.leaf} className="lpx-spine-leaf lpx-spine-leaf-one" />
                  <Asset src={IMG.leaf} className="lpx-spine-leaf lpx-spine-leaf-two" />
                </>
              )}
              <div className={`lpx-leaf lpx-timeline-bottom-leaf ${wow("leaf-in-down-right")}`} aria-hidden>
                <Asset src={IMG.leaf} />
              </div>
              <div className="lpx-timeline-track">
                {flow && <TimelineCurve listRef={tlRef} count={W.schedule.length} />}
                <ol ref={tlRef}>
                  {W.schedule.map((x, i) => {
                    const icon = IMG.tl[i] ?? IMG.tl[2];
                    return (
                      <li
                        key={`${x.t}-${i}`}
                        className={`lpx-timeline-item lpx-timeline-item-${i + 1} ${wow(i % 2 === 0 ? "fade-in-left-slow" : "fade-in-right-slow")}`}
                      >
                        <div className="lpx-timeline-icon" style={{ ["--lpx-icon" as string]: `url("${icon}")` }} aria-hidden>
                          <img src={icon} alt="" />
                        </div>
                        <span>
                          <time>{x.t.replace(":", "h")}</time>
                          {x.n}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          )}

          {/* ALBUM */}
          {on("album") && PHOTOS.length > 0 && (
            <section className="lpx-gallery-section">
              <div className="lpx-album-heading">
                <Asset src={IMG.album} className={`lpx-album-decor ${wow("fade-in-up-slow")}`} />
                <div className="lpx-album-title">
                  <span className={wow("fade-in-left-slow")}>{T.album[0]}</span>
                  <strong className={wow("fade-in-right-slow")}>{T.album[1]}</strong>
                </div>
                {P3 && (
                  <figure className="lpx-album-photo">
                    <img
                      className={wow("rotate-in-down-right")}
                      src={P3}
                      alt=""
                      aria-hidden
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: posAt(2) }}
                    />
                  </figure>
                )}
              </div>
              {GRID.length > 0 && (
                <div className="lpx-gallery-grid">
                  <div className="lpx-photo-grid">
                    {GRID.map((u, i) => (
                      <div
                        key={`${u}-${i}`}
                        className={`lpx-ph ${wow("fade-in-left-slow", true)}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Xem lớn ảnh ${i + 1}`}
                        onClick={() => setLb(i)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setLb(i);
                          }
                        }}
                      >
                        <img
                          src={u}
                          alt={`Ảnh cưới ${i + 1}`}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: GRID_POS[i] ?? "50% 38%" }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* LỜI MỜI */}
          <section className="lpx-note">
            <div className="lpx-note-card">
              <Asset src={IMG.invite} className={`lpx-note-title ${wow("fade-in-down-slow")}`} />
              <p className={`lpx-note-text ${wow("fade-in-up-slow")}`}>{note}</p>
              <div className={`lpx-note-signature ${wow("fade-in-up-slow")}`}>{names}</div>
            </div>
          </section>

          {/* SỔ LƯU BÚT */}
          {on("guestbook") && (
            <section className="lpx-guestbook">
              <div className="lpx-guestbook-inner">
                <h2 className={wow("fade-in-down-slow")}>{T.guestbook}</h2>
                <p className={`lpx-guestbook-subtitle ${wow("fade-in-right-slow")}`}>{T.guestbookSub}</p>
                <form className={`lpx-wish-form ${wow("fade-in")}`} onSubmit={sendWish}>
                  <input
                    aria-label={T.wishName}
                    placeholder={T.wishNamePh}
                    required
                    maxLength={150}
                    value={wish.name}
                    disabled={sending}
                    onChange={(e) => setWish({ ...wish, name: e.target.value })}
                  />
                  <textarea
                    aria-label={T.wishText}
                    placeholder={T.wishTextPh}
                    required
                    rows={3}
                    maxLength={1000}
                    value={wish.text}
                    disabled={sending}
                    onChange={(e) => setWish({ ...wish, text: e.target.value })}
                  />
                  {wishError && (
                    <p className="lpx-msg err" role="alert">
                      {wishError}
                    </p>
                  )}
                  {saved > 0 && !wishError && (
                    <p key={saved} className="lpx-msg" role="status" aria-live="polite">
                      {T.wishSaved}
                    </p>
                  )}
                  <div className="lpx-form-actions">
                    <div className="lpx-form-primary-actions">
                      <button type="button" className="lpx-wish-suggest-button" aria-label={T.wishAi} title={T.wishAi} disabled={sending} onClick={suggest}>
                        🪄
                      </button>
                      <button type="submit" disabled={sending}>
                        {sending ? T.wishSending : T.wishSend}
                      </button>
                    </div>
                    {/* {on("rsvp") && rsvpButton("lpx-rsvp-button")} */}
                  </div>
                </form>
                <ul className="lpx-wishes" aria-live="polite">
                  {wishes.length === 0 ? (
                    <li className="lpx-wishes-empty">{T.wishEmpty}</li>
                  ) : (
                    wishes.map((x, i) => (
                      <li key={`${x.at}-${i}`}>
                        <strong>{x.name}</strong>
                        <p>{x.text}</p>
                        {fmtAt(x.at) && <time>{fmtAt(x.at)}</time>}
                      </li>
                    ))
                  )}
                </ul>
                <div className="lpx-comment-list">
                  <div className="lpx-private-message">
                    <svg viewBox="0 0 16 16" aria-hidden>
                      <path d="M2 1.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H7l-4.5 3v-3.1A1.5 1.5 0 0 1 1 10V3a1.5 1.5 0 0 1 1-1.5Z" />
                      <path d="M8 8.9 5.7 6.7a1.5 1.5 0 0 1 2.2-2l.1.1.1-.1a1.5 1.5 0 0 1 2.2 2L8 8.9Z" />
                    </svg>
                    {T.privateWish}
                  </div>
                </div>
              </div>
            </section>
          )}
          {!on("guestbook") && on("rsvp") && <section className="lpx-rsvp-section">{rsvpButton("lpx-rsvp-button lpx-rsvp-button-standalone")}</section>}

          {/* ĐẾM NGƯỢC */}
          {on("countdown") && cd && left !== null && left > 0 && (
            <section className="lpx-countdown">
              <span className={wow("fade-in-down-slow")}>{T.countdown}</span>
              <div className={`lpx-countdown-inner ${wow("fade-in-up-slow")}`} suppressHydrationWarning>
                {cd.map((n, i) => (
                  <span key={i} style={{ display: "contents" }}>
                    {i > 0 && (
                      <div className="lpx-countdown-colon" aria-hidden>
                        :
                      </div>
                    )}
                    <div className="lpx-countdown-value" suppressHydrationWarning>
                      {pad(n)}
                    </div>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* HỘP QUÀ */}
          {on("gifts") && W.gifts.length > 0 && (
            <section className="lpx-gifts">
              <h2 className={`lpx-gift-title ${wow("fade-in-down-slow")}`}>{T.gifts}</h2>
              <p className="lpx-gift-sub">{T.giftsSub}</p>
              <button
                type="button"
                className="lpx-gift-box"
                onClick={() => {
                  setGiftIdx(0);
                  setDlg("gift");
                }}
                aria-label={T.giftDialog}
              >
                <span className="lpx-gift-shadow" aria-hidden />
                <Asset src={IMG.giftbox} className="lpx-gift-img lpxg-bob" />
                {GIFT_DECORS.map((d) => (
                  <Asset key={d.n} src={`${B}images/giftbox/${d.src}.webp`} className={`lpxg-decor lpxg-decor-${d.n}`} style={d.style} />
                ))}
                <span className="lpx-sp a lpxg-sparkle" aria-hidden>
                  ✦
                </span>
                <span className="lpx-sp b lpxg-sparkle-2" aria-hidden>
                  ✦
                </span>
                <span className="lpx-sp c lpxg-sparkle-3" aria-hidden>
                  ✦
                </span>
                <span className="lpx-sp d lpxg-sparkle-4" aria-hidden>
                  ✦
                </span>
                <span className="lpx-gift-hint lpxg-hint">{T.giftHint}</span>
              </button>
            </section>
          )}

          {/* CẢM ƠN */}
          <footer className="lpx-thanks">
            <div className="lpx-thanks-image">
              {HERO && <img src={HERO} alt="" loading="lazy" decoding="async" style={{ objectPosition: heroPos }} />}
              <div className="lpx-thanks-content">
                <span>{T.thanks}</span>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* LIGHTBOX */}
      {lb !== null && GRID.length > 0 && (
        <div className="lpx-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>
            ✕
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb + GRID.length - 1) % GRID.length);
            }}
            aria-label="Ảnh trước"
          >
            ‹
          </button>
          <img
            src={GRID[lb]}
            alt=""
            onClick={(e) => e.stopPropagation()}
            style={{ objectPosition: GRID_POS[lb] ?? "50% 38%" }}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb + 1) % GRID.length);
            }}
            aria-label="Ảnh sau"
          >
            ›
          </button>
          <div className="cnt">
            {lb + 1} / {GRID.length}
          </div>
        </div>
      )}

      {/* HỘP THOẠI */}
      {dlg !== null && (
        <div className="lpx-mo" onClick={() => setDlg(null)}>
          <div className="lpx-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lpx-dlg-x" aria-label={T.close} onClick={() => setDlg(null)}>
              ×
            </button>

            {dlg === "rsvp" && (
              <>
                <div className="lpx-dlg-head">{rsvpDone ? "Cảm ơn bạn" : T.rsvpOpen}</div>
                <div className="lpx-dlg-body">
                  {rsvpDone ? (
                    <>
                      <p className="sub">
                        Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.
                      </p>
                      <div className="acts">
                        <button type="button" className="go" onClick={() => setDlg(null)}>
                          {T.close}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <label>
                        Họ và tên
                        <input type="text" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} />
                      </label>
                      <div className="lpx-rd">
                        {[
                          ["yes", "Mình sẽ đến"],
                          ["no", "Rất tiếc, mình bận"],
                        ].map(([v, l]) => (
                          <label key={v} className={rsvp.attend === v ? "on" : ""}>
                            <input type="radio" name="lpx-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />
                            {l}
                          </label>
                        ))}
                      </div>
                      {rsvp.attend === "yes" && (
                        <label>
                          Số người đi cùng
                          <select value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} người
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      <div className="acts">
                        <button type="button" className="go" onClick={sendRsvp}>
                          {T.rsvpSend}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {dlg === "gift" && gift && (
              <>
                <div className="lpx-dlg-head">{T.giftDialog}</div>
                <div className="lpx-dlg-body">
                  {W.gifts.length > 1 && (
                    <div className="lpx-seg">
                      {W.gifts.map((g, i) => (
                        <button key={i} type="button" className={giftIdx === i ? "on" : ""} onClick={() => setGiftIdx(i)}>
                          {g.who}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="lpx-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR" /> : T.noQr}</div>
                  <div className="lpx-bank">
                    <b>{gift.bank}</b>
                    <div className="no">
                      <span>{gift.no}</span>
                      <button type="button" onClick={() => copyNo(gift.no)}>
                        {copied ? T.copied : T.copy}
                      </button>
                    </div>
                    <div>{gift.name}</div>
                  </div>
                  <div className="acts">
                    <button type="button" className="go" onClick={() => setDlg(null)}>
                      {T.close}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
