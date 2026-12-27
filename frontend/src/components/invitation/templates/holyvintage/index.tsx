"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Be_Vietnam_Pro, Cormorant_Garamond, Great_Vibes } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toHolyVintage } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Font của mẫu gốc (next/font/google, đủ bộ ký tự tiếng Việt) */
const fVibes = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-vibes" });
const fCormorant = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-cormorant" });
const fBvp = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-bvp" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH TRANG TRÍ (đặt trong frontend/public/nodo/images/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   giay.webp       : nền giấy (phủ cả thiệp + màn mở nơ)
   no.webp         : chiếc nơ đỏ (cổng mở thiệp, góc ảnh bìa, khung RSVP)
   phong-bi.webp   : phong bì (cổng mở thiệp, hộp mừng cưới)
   phong-bi-net.webp : phong bì nét mảnh mờ sau tiêu đề mục
   nhan.webp       : đôi nhẫn (thư trong phong bì, mờ sau tiêu đề mục)
   khung-anh.webp  : khung ảnh Save the date nghiêng 3D
   Ảnh bìa: media.hero_url (hoặc cover_url, ảnh đầu tiên). Album: media.photos. Nhạc: media.music_url.
   Ảnh cô dâu / chú rể: Person.photo_url (nếu có), không thì lấy ảnh 1 và 2 trong album.
================================================================================ */
const B = "/holyvintage/";
const svg = (w: number, h: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' width='${w}' height='${h}'>${body}</svg>`)}`;
const G = "#A8843F", INK = "#5B3A22", IVORY = "#FBF6EA";
const line = (d: string, sw: number, c = G) => `<path d='${d}' fill='none' stroke='${c}' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'/>`;
const RINGS = svg(400, 260, `<g fill='none' stroke='${G}' stroke-width='9'><circle cx='160' cy='165' r='74'/><circle cx='240' cy='165' r='74'/></g>${line("M200 15V85M176 38H224", 9)}`);

// Điền `${B}ten-file.webp` vào đây khi đã có ảnh; để "" thì dùng hoạ tiết SVG vẽ sẵn
const ASSET = { paper: `${B}giay.webp`, corner: `${B}vom-goc.webp`, env: `${B}phong-bi.webp`, envLine: `${B}nha-tho.webp`, rings: `${B}nhan.webp`, frame: `${B}khung-anh.webp`, lixi: `${B}li-xi.webp` };
const IMG = {
  paper: ASSET.paper,
  corner: ASSET.corner || svg(400, 560, `<g opacity='.55'>${line("M30 550V220C30 110 110 50 200 20C290 50 370 110 370 220V550", 7)}${line("M55 550V225C55 130 125 75 200 48C275 75 345 130 345 225V550", 3)}${line("M200 110V250M155 158H245", 10)}</g>`),
  env: ASSET.env || svg(819, 1229, `<path d='M70 610L410 860L749 610V1140H70Z' fill='#E6D3A8' stroke='${G}' stroke-width='6'/>${line("M70 1140L350 815M749 1140L470 815", 4)}${line("M95 690V1115H724V690", 2)}`),
  envLine: ASSET.envLine || svg(400, 400, line("M40 380H360M70 380V230L200 140L330 230V380M165 380V300C165 275 182 255 200 245C218 255 235 275 235 300V380M160 168V95L200 55L240 95V168M200 55V10M182 26H218M100 340V270Q115 245 130 270V340M270 340V270Q285 245 300 270V340", 5, INK)),
  rings: ASSET.rings || RINGS,
  lixi: ASSET.lixi,
  lixiDraft: svg(800, 1200, `<rect x='60' y='40' width='680' height='1120' rx='36' fill='#9B2D23'/><path d='M60 76Q60 40 96 40H704Q740 40 740 76V250L400 420L60 250Z' fill='#B23A2C' stroke='${G}' stroke-width='10'/><circle cx='400' cy='420' r='90' fill='${G}'/>${line("M400 370V475M365 405H435", 16, IVORY)}`),
  frame: ASSET.frame || svg(1776, 1444, `<g fill='${IVORY}' stroke='${G}' stroke-width='8'><rect x='270' y='145' width='850' height='380' transform='rotate(17.8 695 335)'/><rect x='600' y='653' width='782' height='540' transform='rotate(-13.1 991 923)'/></g>`),
};

// Mặc định theo mẫu Nơ Đỏ. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#5B3A22", deep: "#3A2414" };

const T = {
  gateTo: "Thân gửi", gateGuest: "bạn thương mến", gateHint: "Chạm để mở thiệp", gateLabel: "Mở phong bì, xem thiệp",
  saveDate: "Save the date", ticker: "Giao ước yêu thương",
  invKicker: "Trân trọng kính mời", guest: "Quý khách",
  invText: "Đến hiệp ý cầu nguyện và chung vui cùng gia đình chúng tôi trong ngày lãnh nhận Bí tích Hôn phối.",
  famKicker: "Gia đình", famTitle: "Báo tin vui",
  cerKicker: "Hôn lễ", cerTitle: "Thông tin lễ cưới", cerAt: "Tại",
  calKicker: "Ngày chung đôi", calTitle: "Hẹn nhau ngày này", verse: "Sự gì Thiên Chúa đã phối hợp, loài người không được phân ly.", verseRef: "Mt 19,6",
  days: ["Ngày", "Giờ", "Phút", "Giây"], week: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  albumTitle: ["Những ngày", "có nhau"], albumSub: ["Từng khoảnh khắc,", "đều muốn giữ lại."], albumNote: ["Bên nhau,", "qua những ngày bình thường."], albumMore: "Xem thêm ảnh",
  mapKicker: "Địa điểm", mapTitle: "Đường đến tiệc cưới", party: "Tiệc cưới", addCal: "Thêm vào lịch",
  progKicker: "Lịch trình", progTitle: "Một ngày trọn vẹn",
  rsvpKicker: "Hồi âm", rsvpTitle: "Bạn sẽ đến chứ?", rsvpLead: "Sự hiện diện của bạn là món quà ý nghĩa nhất với chúng mình",
  yes: "Chắc chắn rồi ♥", no: "Tiếc quá, mình bận",
  giftKicker: "Mừng cưới", giftTitle: "Hộp mừng cưới", giftHint: "Chạm vào bao lì xì để mở mã QR", giftOne: "Mừng cưới",
  finK: "Cảm ơn bạn", finNote: "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi",
  wishPh: "Gửi lời chúc...", wishShort: "Lời chúc quá ngắn.", namePh: "Ví dụ: Minh Phạm",
  close: "Đóng", copy: "Sao chép số tài khoản", copied: "Đã sao chép ✓", noQr: "Chưa có ảnh QR",
  musicOn: "Bật nhạc nền", musicOff: "Tắt nhạc nền", musicHint: "Chạm để bật nhạc ♪",
};

const HEART = "M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z";
const WRAP = 15; // số lời chúc tối đa hiện trong khung chat nổi

/* ===== CSS GỐC CỦA MẪU NƠ ĐỎ (đổi tên: style_*→ndc-*, lx-*→ndl-*, ib→ndb, dk→ndk, tpl-*→ndt-) ===== */
const CORE_CSS = `
.nds-shell{min-height:100dvh;background:var(--tbg);position:relative}
.nds-aside,.nds-backdrop{display:none}
.nds-card{position:relative}
@media (min-width:640px){.nds-shell{background:#1f170f;padding:40px 0}
.nds-backdrop{display:block;position:fixed;inset:0;overflow:hidden;background:radial-gradient(120% 80% at 50% 0,color-mix(in srgb,var(--tbg) 85%,#fff),var(--tbg) 55%,color-mix(in srgb,var(--tbg) 60%,#000))}
.nds-backdrop:before{content:"";position:absolute;inset:0;opacity:.12;background-image:radial-gradient(circle at 1px 1px,#fff 1px,transparent 1.5px);background-size:22px 22px}
.nds-backdrop:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,.05) 50%,rgba(0,0,0,.35))}
.nds-backdrop img{width:100%;height:100%;object-fit:cover;filter:blur(28px) saturate(1.1);transform:scale(1.15);opacity:.55}
.nds-card{max-width:480px;margin:0 auto;border-radius:28px;overflow:clip;box-shadow:0 50px 120px -30px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08)}
}
@media (min-width:1100px){.nds-shell{display:grid;grid-template-columns:1fr 480px 1fr;column-gap:48px;padding:48px 32px}
.nds-card{grid-column:2;margin:0}
.nds-aside{display:flex;position:fixed;top:48px;left:32px;width:calc((100vw - 640px) / 2);height:calc(100dvh - 96px);flex-direction:column;justify-content:center;align-items:flex-end;text-align:right;gap:14px;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.35);z-index:1}
.nds-kicker{font:600 12px/1 var(--font-sans);letter-spacing:5px;text-transform:uppercase;opacity:.8}
.nds-names{font-family:var(--font-serif);font-style:italic;font-size:clamp(44px,4.4vw,76px);line-height:1;max-width:9ch}
.nds-date{font-family:var(--font-serif);font-size:26px;letter-spacing:3px;opacity:.9}
.nds-scroll{margin-top:26px;font:500 12px var(--font-sans);letter-spacing:3px;text-transform:uppercase;opacity:.7;animation:nds-bob 2.2s ease-in-out infinite}
.nds-scroll:after{content:" ↓"}
}
@keyframes nds-bob{50%{transform:translateY(6px)}
}
@media (prefers-reduced-motion:reduce){.nds-scroll{animation:none}
}
@keyframes ndt-spin{to{transform:rotate(1turn)}
}
@keyframes ndt-rise{0%{opacity:0;transform:translateY(28px)}
to{opacity:1;transform:none}
}
@keyframes ndt-fade{0%{opacity:0;transform:translateY(14px) scale(.98)}
to{opacity:1;transform:none}
}
.ndt-root{position:relative}
.ndt-root *,.ndt-root :after,.ndt-root :before{box-sizing:border-box}
.ndt-root img{max-width:100%}
.ndt-in>*{animation:ndt-fade .9s cubic-bezier(.2,.7,.2,1) both}
.ndt-in>:nth-child(2){animation-delay:.08s}
.ndt-in>:nth-child(3){animation-delay:.16s}
.ndt-in>:nth-child(4){animation-delay:.24s}
.ndt-in>:nth-child(5){animation-delay:.32s}
.ndt-in>:nth-child(6){animation-delay:.4s}
.ndt-in>:nth-child(7){animation-delay:.48s}
.ndt-in>:nth-child(8){animation-delay:.56s}
.im-wave{transform-box:fill-box;transform-origin:center;animation:im-wave 2.4s ease-out infinite}
.im-wave2{animation-delay:1.2s}
@keyframes im-wave{0%{transform:scale(1);opacity:.8}
to{transform:scale(3.4);opacity:0}
}
.ndt-root [data-fx-float],.ndt-root [data-fx-sway]{will-change:transform}
[data-fx=write][data-writing]{-webkit-mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr, 115%) + 18%));mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr, 115%) + 18%))}
.fx-caret{display:inline-block;width:.08em;height:1.05em;margin-left:.06em;vertical-align:-.15em;background:currentColor;animation:fx-caret .8s steps(1) infinite}
@keyframes fx-caret{50%{opacity:0}
}
@media (prefers-reduced-motion:reduce){.im-wave,.ndt-in>*,.ndt-rv{animation:none!important}
}
.tx-side{display:flex;flex-direction:column;gap:6px;text-align:left;font-size:13px;font-weight:600;color:var(--tx-ink,inherit)}
.tx-side>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ndt-root .tx-side .tx-side-b{font:inherit;font-size:13.5px;font-weight:600;min-height:42px;width:auto;margin:0;padding:0 10px;border-radius:var(--tx-radius,12px);border:1.5px solid color-mix(in srgb,var(--tx-accent,#6b4727) 45%,transparent);background:transparent;color:var(--tx-ink,inherit);box-shadow:none;text-transform:none;letter-spacing:normal;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.ndt-root .tx-side .tx-side-b.on{background:var(--tx-accent,#6B4727);border-color:var(--tx-accent,#6B4727);color:var(--tx-on-accent,#fff)}
.ndt-root .tx-side .tx-side-b:focus-visible{outline:2px solid var(--tx-accent,currentColor);outline-offset:2px}
.ndt-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.ndt-msg-ok{font-weight:600}
.ndt-in>[data-fx-float],.ndt-in>[data-fx-spin],.ndt-in>[data-fx-sway]{animation:none}

.ndk{position:sticky;bottom:0;height:0;z-index:40;pointer-events:none}
.ndk-in{position:absolute;right:14px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.ndk-btn{pointer-events:auto;position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:var(--dk-bg);color:var(--dk-fg);border:var(--dk-border);border-radius:var(--dk-shape);padding:0;box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 4px color-mix(in srgb,var(--dk-bg) 18%,transparent);transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .35s,box-shadow .3s;-webkit-tap-highlight-color:transparent}
.ndk-btn:hover{transform:translateY(-3px) scale(1.04)}
.ndk-btn:active{transform:scale(.94)}
.ndk-btn:focus-visible{outline:2px solid var(--dk-ring);outline-offset:3px}
.ndk-top{opacity:0;transform:translateY(14px) scale(.8);pointer-events:none}
.ndk-top.show{opacity:1;transform:none;pointer-events:auto}
.ndk-top.show:hover{transform:translateY(-3px) scale(1.04)}
.ndk-ring{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);pointer-events:none}
.ndk-ring circle:last-child{transition:stroke-dashoffset .15s linear}
.ndk-music .ndk-disc{display:flex;transition:transform .3s}
.ndk-music.on .ndk-disc{animation:ndk-spin 5s linear infinite}
.ndk-music.on{box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 4px color-mix(in srgb,var(--dk-ring) 35%,transparent);animation:ndk-glow 2.4s ease-in-out infinite}
.ndk-eq{position:absolute;bottom:7px;left:50%;translate:-50% 0;display:flex;gap:2px;align-items:flex-end;height:8px;opacity:0;transition:opacity .3s}
.ndk-music.on .ndk-eq{opacity:1}
.ndk-eq i{width:2px;height:3px;background:currentColor;border-radius:1px;animation:ndk-eq .9s ease-in-out infinite}
.ndk-eq i:nth-child(2){animation-delay:.2s}
.ndk-eq i:nth-child(3){animation-delay:.4s}
.ndk-slash{position:absolute;width:26px;height:2px;background:currentColor;rotate:-45deg;border-radius:2px;box-shadow:0 0 0 1.5px var(--dk-bg)}
.ndk-hint{pointer-events:none;font:500 12px/1 system-ui,sans-serif;color:var(--dk-fg);background:var(--dk-bg);padding:8px 12px;border-radius:999px;white-space:nowrap;box-shadow:0 8px 20px -10px rgba(0,0,0,.5);animation:ndk-hint 2.2s ease-in-out infinite;margin-bottom:-2px}
@keyframes ndk-spin{to{transform:rotate(1turn)}
}
@keyframes ndk-eq{0%,to{height:3px}
50%{height:8px}
}
@keyframes ndk-glow{50%{box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 9px color-mix(in srgb,var(--dk-ring) 12%,transparent)}
}
@keyframes ndk-hint{0%,to{transform:translateY(0)}
50%{transform:translateY(-4px)}
}
@media (prefers-reduced-motion:reduce){.ndk-eq i,.ndk-hint,.ndk-music.on,.ndk-music.on .ndk-disc{animation:none}
}

.ndt-root{--ib-bg:color-mix(in srgb,var(--tx-card,#fff) 82%,transparent);--ib-fg:var(--tx-ink,#2B2226);--ib-line:var(--tx-line,#E6DCCD);--ib-accent:var(--tx-accent,#6B4727);--ib-on-accent:var(--tx-on-accent,#fff);--ib-heart:#E0526A;--ib-bubble:#EEDFBB;--ib-bubble-fg:#4A2F1A}
.ndb{position:sticky;bottom:0;height:0;z-index:45;pointer-events:none}
.ndb-in{position:absolute;left:0;right:0;bottom:0;padding:0 10px calc(10px + env(safe-area-inset-bottom, 0px));opacity:0;transform:translateY(24px);transition:opacity .5s,transform .6s cubic-bezier(.2,.7,.2,1)}
.ndb.is-on .ndb-in{opacity:1;transform:none}
.ndb.is-on .ndb-bar{pointer-events:auto}
.ndb-bar{position:relative;display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:var(--ib-bg);border:1px solid var(--ib-line);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);box-shadow:0 14px 30px -16px rgba(40,25,15,.45);color:var(--ib-fg)}
.ndb-bar button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ndb-bar button:focus-visible,.ndb-bar input:focus-visible{outline:2px solid var(--ib-accent);outline-offset:2px}
.ndb-rsvp{flex:none;height:40px;padding:0 14px;border:0;border-radius:999px;background:var(--ib-accent);color:var(--ib-on-accent);font-size:12px!important;font-weight:600;letter-spacing:1.5px;transition:transform .2s,filter .2s}
.ndb-rsvp:hover{filter:brightness(1.08)}
.ndb-rsvp:active{transform:scale(.95)}
.ndb-wish{position:relative;flex:1;min-width:0;display:flex;align-items:center;height:40px;padding:0 4px 0 14px;border-radius:999px;background:color-mix(in srgb,var(--tx-card,#fff) 92%,transparent);border:1px solid var(--ib-line)}
.ndb-wish input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:14px;color:var(--ib-fg);outline:none}
.ndb-wish input::placeholder{color:var(--tx-soft,#8C7B6D)}
.ndb-wish>button{flex:none;width:32px;height:32px;border:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:transparent;color:var(--ib-accent);transition:opacity .2s,transform .2s}
.ndb-wish>button:disabled{opacity:.35;cursor:default}
.ndb-wish>button:not(:disabled):active{transform:scale(.9)}
.ndb-gift,.ndb-heart{flex:none;position:relative;height:40px;border:0;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:4px;background:transparent;color:var(--ib-fg);transition:transform .2s}
.ndb-heart{min-width:40px;padding:0 8px;color:var(--ib-heart)}
.ndb-heart b{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ib-fg)}
.ndb-heart:active svg{transform:scale(1.35)}
.ndb-heart svg{transition:transform .18s cubic-bezier(.3,1.6,.5,1)}
.ndb-gift{width:40px;background:color-mix(in srgb,var(--ib-accent) 12%,transparent);color:var(--ib-accent);animation:ndb-wiggle 4s ease-in-out 2s infinite}
.ndb-gift:active{transform:scale(.92)}
.ndb-sr{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ndb-name,.ndb-sr{position:absolute}
.ndb-name{left:6px;right:6px;bottom:calc(100% + 8px);display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border-radius:18px;background:var(--tx-card,#fff);border:1px solid var(--ib-line);box-shadow:0 12px 26px -14px rgba(40,25,15,.45);animation:ndb-pop .3s cubic-bezier(.2,.7,.2,1) both}
.ndb-name span{flex:none;font-size:12px;color:var(--tx-soft,#8C7B6D)}
.ndb-name input{flex:1;min-width:0;height:34px;border:1px solid var(--ib-line);border-radius:10px;padding:0 10px;font:inherit;font-size:14px;background:transparent;color:var(--ib-fg)}
.ndb-name-ok{flex:none;height:34px;padding:0 14px;border:0;border-radius:10px;background:var(--ib-accent);color:var(--ib-on-accent);font-size:13px!important;font-weight:600}
.ndb-chat{bottom:calc(100% + 14px);height:200px;margin:0;padding:0;list-style:none;pointer-events:none;overflow:hidden}
.ndb-chat,.ndb-line{position:absolute;left:0;right:0}
.ndb-line{bottom:0;animation:ndb-float 5.6s cubic-bezier(.3,.55,.35,1) forwards;will-change:transform,opacity}
.ndb-txt{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-clamp:3;overflow:hidden}
.ndb-line>.ndb-bubble{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;padding:6px 12px;border-radius:14px 14px 14px 4px;font-size:12.5px;line-height:1.4;overflow-wrap:anywhere;background:color-mix(in srgb,var(--ib-bubble) 62%,transparent);color:var(--ib-bubble-fg);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);border:1px solid color-mix(in srgb,#fff 45%,transparent);box-shadow:0 6px 16px -10px rgba(58,36,20,.5)}
.ndb-line>.ndb-bubble:focus-visible{outline:2px solid var(--ib-accent);outline-offset:2px}
.ndb-line b{font-weight:650;margin-right:3px}
.ndb-line b:after{content:":"}
.ndb-line.me>.ndb-bubble{background:color-mix(in srgb,var(--ib-accent) 80%,transparent);color:var(--ib-on-accent)}
@keyframes ndb-float{0%{opacity:0;transform:translateY(16px) scale(.96);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
10%{opacity:1;transform:translateY(0) scale(1);animation-timing-function:cubic-bezier(.35,.4,.55,.9)}
to{opacity:0;transform:translateY(-110px) scale(1)}
}
.ndb-card{position:absolute;left:16px;right:16px;bottom:78px;z-index:3;pointer-events:auto;padding:26px 20px 16px;border-radius:24px;background:radial-gradient(120% 80% at 50% 0,#fff 0,color-mix(in srgb,var(--ib-bubble) 55%,#fff) 100%);border:1.5px solid color-mix(in srgb,var(--ib-heart) 30%,#fff);color:var(--ib-bubble-fg);text-align:center;box-shadow:0 22px 40px -18px rgba(74,47,26,.55),0 0 0 6px color-mix(in srgb,var(--ib-bubble) 45%,transparent);animation:ndb-card-pop .45s cubic-bezier(.3,1.5,.5,1) both}
.ndb-card-badge{position:absolute;left:50%;top:-20px;width:40px;height:40px;margin-left:-20px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--ib-heart);color:#fff;font-size:20px;line-height:1;box-shadow:0 6px 14px -4px rgba(224,82,106,.6);border:3px solid #fff;animation:ndb-beat 1.4s ease-in-out infinite}
.ndb-card-msg{margin:0;max-height:min(42vh,260px);overflow:auto;font-size:15px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.ndb-card-from{margin:10px 0 0;font-family:var(--tx-script,cursive);font-size:20px;color:var(--ib-accent)}
.ndb-card-x{all:unset;position:absolute;top:8px;right:10px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;cursor:pointer;color:var(--ib-bubble-fg);background:color-mix(in srgb,var(--ib-bubble) 60%,transparent)}
.ndb-card-x:focus-visible{outline:2px solid var(--ib-accent)}
.ndb-card-hearts{position:absolute;inset:0;pointer-events:none;overflow:visible}
.ndb-card-hearts i{position:absolute;font-style:normal;color:var(--ib-heart);opacity:0;animation:ndb-card-heart 2.4s ease-in-out infinite}
.ndb-card-hearts i:first-child{left:8%;top:18%;font-size:13px}
.ndb-card-hearts i:nth-child(2){right:12%;top:40%;font-size:10px;animation-delay:.8s}
.ndb-card-hearts i:nth-child(3){left:16%;bottom:14%;font-size:11px;animation-delay:1.6s}
@keyframes ndb-card-pop{0%{opacity:0;transform:translateY(20px) scale(.7) rotate(-3deg)}
to{opacity:1;transform:none}
}
@keyframes ndb-beat{0%,to{transform:scale(1)}
15%{transform:scale(1.18)}
30%{transform:scale(.96)}
45%{transform:scale(1.1)}
}
@keyframes ndb-card-heart{0%{opacity:0;transform:translateY(6px) scale(.6)}
40%{opacity:.8}
to{opacity:0;transform:translateY(-22px) scale(1.1)}
}
.ndb-burst{position:absolute;right:64px;bottom:34px;width:0;height:0;pointer-events:none}
.ndb-burst i{position:absolute;left:-8px;bottom:0;font-style:normal;font-size:18px;color:var(--ib-heart);text-shadow:0 2px 6px rgba(224,82,106,.35);animation:ndb-fly var(--d) cubic-bezier(.2,.6,.35,1) forwards}
@keyframes ndb-fly{0%{opacity:0;transform:translate(0) scale(.3)}
15%{opacity:1;transform:translate(calc(var(--x) * .3),-24px) scale(var(--s))}
to{opacity:0;transform:translate(var(--x),-170px) scale(calc(var(--s) * .8)) rotate(calc(var(--x) * .6deg))}
}
.ndb-toast{position:absolute;left:50%;bottom:66px;margin:0;width:max-content;max-width:calc(100% - 40px);padding:8px 14px;border-radius:999px;background:var(--ib-fg);color:var(--tx-card,#fff);font-size:12.5px;text-align:center;opacity:0;transform:translate(-50%,6px);transition:opacity .3s,transform .3s;pointer-events:none}
.ndb-toast.on{opacity:1;transform:translate(-50%)}
.ndb-toast.up{bottom:136px;z-index:2}
@keyframes ndb-pop{0%{opacity:0;transform:translateY(8px)}
}
@keyframes ndb-wiggle{0%,88%,to{rotate:0deg}
91%{rotate:-12deg}
94%{rotate:10deg}
97%{rotate:-5deg}
}
@media (prefers-reduced-motion:reduce){.ndb-card,.ndb-card-badge,.ndb-card-hearts i{animation:none}
.ndb-card-hearts{display:none}
.ndb-chat{display:flex;flex-direction:column;justify-content:flex-end;gap:6px}
.ndb-line{position:static}
.ndb-gift,.ndb-line,.ndb-name{animation:none}
.ndb-in{transition:none}
}
@media (max-width:360px){.ndb-rsvp{padding:0 10px}
.ndb-heart b{display:none}
}

.ndl-ph{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;overflow:hidden;background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--tx-line) 55%,transparent) 0 1px,transparent 1px 11px),color-mix(in srgb,var(--tx-card) 82%,var(--tx-line))}
.ndl-ph,.ndl-ph-label{color:var(--tx-soft)}
.ndl-ph-label{font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--tx-card) 80%,transparent);border:1px dashed color-mix(in srgb,var(--tx-soft) 50%,transparent)}
.ndt-root{--lx-screen:max(620px,min(100svh,880px))}
.ndl-gate{position:absolute;top:0;left:0;right:0;height:var(--lx-screen);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden;z-index:5}
.ndl-open{font:inherit;font-size:15px;font-weight:600;letter-spacing:1px;min-height:50px;padding:0 34px;border:0;border-radius:999px;cursor:pointer;background:var(--tx-accent);color:var(--tx-on-accent,#fff);position:relative;overflow:hidden;transition:transform .25s,box-shadow .25s;box-shadow:0 14px 30px -14px color-mix(in srgb,var(--tx-accent) 80%,transparent)}
.ndl-open:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-120%);animation:ndl-shine 3.2s ease-in-out 1s infinite}
.ndl-open:hover{transform:translateY(-2px)}
.ndl-open:disabled{cursor:default}
@keyframes ndl-shine{60%,to{transform:translateX(120%)}
}
.ndl-art{all:unset;position:relative;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.ndl-art:hover{transform:scale(1.05)}
.ndl-art:active{transform:scale(.95)}
.ndl-art:disabled{cursor:default}
.ndl-art:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:6px;border-radius:12px}
.ndl-pulse{pointer-events:none;border-radius:var(--pulse-r,50%)}
.ndl-pulse,.ndl-pulse i{position:absolute;inset:0}
.ndl-pulse i{border-radius:inherit;border:1.5px solid var(--pulse,var(--tx-gold,var(--tx-accent)));opacity:0;animation:ndl-ripple 2.6s cubic-bezier(.2,.6,.3,1) infinite}
.ndl-pulse i+i{animation-delay:1.3s}
@keyframes ndl-ripple{0%{transform:scale(1);opacity:.8}
to{transform:scale(1.55);opacity:0}
}
.ndl-art:disabled .ndl-pulse{display:none}
.ndl-hint{display:inline-flex;align-items:center;gap:8px;margin-top:18px;font-size:11.5px;font-weight:600;letter-spacing:3px;text-transform:uppercase;animation:ndl-blink 2.6s ease-in-out infinite}
.ndl-hint:before{content:"";width:16px;height:16px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 11V5.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V11h.3V9.8a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.8-2.4L4.3 15a1.5 1.5 0 0 1 2.3-1.9L9 15z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 11V5.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V11h.3V9.8a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.8-2.4L4.3 15a1.5 1.5 0 0 1 2.3-1.9L9 15z'/%3E%3C/svg%3E") center/contain no-repeat;animation:ndl-tap 1.3s ease-in-out infinite}
@keyframes ndl-blink{50%{opacity:.55}
}
@keyframes ndl-tap{50%{transform:translateY(-3px) rotate(-8deg)}
}
.is-leaving .ndl-hint{opacity:0;transition:opacity .3s;animation:none}
.ndt-root:has(.ndl-gate) .ndk-hint{display:none}
.ndl-music{position:absolute;top:16px;right:16px;z-index:4;width:42px;height:42px;border-radius:50%;border:1px solid color-mix(in srgb,currentColor 40%,transparent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;background:rgba(0,0,0,.22);backdrop-filter:blur(6px)}
.ndl-music.on svg{animation:ndl-spin 4s linear infinite}
@keyframes ndl-spin{to{transform:rotate(1turn)}
}
.ndl-h{text-align:center;margin:0 0 26px}
.ndl-kick{display:block;font-size:11px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:var(--tx-gold,var(--tx-accent));margin-bottom:8px}
.ndl-h h2{margin:0;font-family:var(--tx-serif);font-weight:500;font-size:32px;line-height:1.15;color:var(--tx-ink)}
.ndl-invite{text-align:center}
.ndl-inv-k{margin:0;font-size:12px;letter-spacing:4px;text-transform:uppercase;color:var(--tx-soft)}
.ndl-guest{margin:12px 0 18px;font-family:var(--tx-script);font-size:36px;line-height:1.25;color:var(--tx-accent)}
.ndl-guest span{padding:0 10px 4px;border-bottom:1.5px solid color-mix(in srgb,var(--tx-accent) 60%,transparent)}
.ndl-inv-t{margin:0 auto;max-width:340px;font-size:15px;line-height:1.75;color:var(--tx-ink)}
.ndl-fam{display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:center}
.ndl-fam-side{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--tx-ink)}
.ndl-fam-label{font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--tx-accent);margin-bottom:6px}
.ndl-fam-side b{font-weight:600}
.ndl-fam-side small{margin-top:6px;font-size:12.5px;line-height:1.5;color:var(--tx-soft)}
.ndl-couple{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:34px}
.ndl-person{margin:0;text-align:center}
.ndl-pp{aspect-ratio:3/4;border-radius:var(--tx-radius,16px)}
.ndl-person figcaption{margin-top:12px;display:flex;flex-direction:column;gap:4px}
.ndl-role{font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--tx-soft)}
.ndl-pname{font-family:var(--tx-serif);font-size:21px;font-weight:500;line-height:1.25;color:var(--tx-ink)}
.ndl-amp{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--tx-script);font-size:24px;color:var(--tx-on-accent,#fff);background:var(--tx-accent);box-shadow:0 0 0 5px var(--tx-bg,#fff)}
.ndl-cers{display:grid;gap:16px}
.ndl-cer{position:relative;text-align:center;padding:26px 18px 22px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:var(--tx-radius,16px)}
.ndl-cer h3{margin:0;font-family:var(--tx-serif);font-weight:500;font-size:24px;color:var(--tx-accent)}
.ndl-cer-time{margin:8px 0 10px;font-size:13px;font-weight:600;letter-spacing:3px;color:var(--tx-soft)}
.ndl-cer-date{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;color:var(--tx-ink)}
.ndl-cer-date span{font-size:13px;padding:6px 0;border-block:1px solid var(--tx-line)}
.ndl-cer-date b{font-family:var(--tx-serif);font-size:52px;font-weight:500;line-height:1;color:var(--tx-accent)}
.ndl-cer-lunar{margin:10px 0 0;font-size:12.5px;font-style:italic;color:var(--tx-soft)}
.ndl-cer-venue{margin:12px 0 0;display:flex;flex-direction:column;gap:2px;font-size:13.5px;color:var(--tx-ink)}
.ndl-cer-venue span{font-size:12.5px;color:var(--tx-soft)}
.ndl-cal{max-width:360px;margin:0 auto;padding:22px 18px;background:var(--tx-card);border-radius:var(--tx-radius,16px);border:1px solid var(--tx-line)}
.ndl-cal-head{display:flex;align-items:baseline;justify-content:center;gap:10px;margin-bottom:14px}
.ndl-cal-head b{font-family:var(--tx-serif);font-size:28px;font-weight:500;color:var(--tx-ink)}
.ndl-cal-head span{font-size:13px;letter-spacing:3px;color:var(--tx-soft)}
.ndl-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px 0;text-align:center}
.ndl-cal-wd{font-size:10.5px;font-weight:700;letter-spacing:1px;color:var(--tx-soft);padding-bottom:6px}
.ndl-cal-d{position:relative;font-size:14px;line-height:36px;color:var(--tx-ink);font-variant-numeric:tabular-nums}
.ndl-cal-d.on{color:var(--tx-accent);font-weight:700}
.ndl-ring{position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%) rotate(-8deg);fill:none;stroke:var(--tx-accent);stroke-width:1.6;stroke-linecap:round;pointer-events:none}
.ndl-cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;margin-top:22px}
.ndl-cd>div{padding:14px 0 10px;border-radius:var(--tx-radius,14px);background:var(--tx-card);border:1px solid var(--tx-line)}
.ndl-cd b{display:block;font-family:var(--tx-serif);font-size:30px;font-weight:500;line-height:1.1;color:var(--tx-accent);font-variant-numeric:tabular-nums}
.ndl-cd span{font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:var(--tx-soft)}
.ndl-al-it{margin:0;position:relative;overflow:hidden;border-radius:calc(var(--tx-radius, 14px) - 4px)}
.ndl-al-it>button{all:unset;position:relative;cursor:zoom-in}
.ndl-al-it img,.ndl-al-it>button{display:block;width:100%;height:100%}
.ndl-al-it img{object-fit:cover;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.ndl-al-it:hover img{transform:scale(1.05)}
.ndl-al-it .ndl-ph{position:absolute;inset:0}
.ndl-al-grid3 .ndl-al-track{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-flow:dense;gap:6px}
.ndl-al-grid3 .ndl-al-it{aspect-ratio:1}
.ndl-al-grid3 .ndl-al-it:nth-child(12n+1),.ndl-al-grid3 .ndl-al-it:nth-child(12n+8){grid-column:span 2;grid-row:span 2;aspect-ratio:auto}
.ndl-al-stagger .ndl-al-track{column-count:2;column-gap:12px}
.ndl-al-stagger .ndl-al-it{break-inside:avoid;margin-bottom:12px;aspect-ratio:3/4}
.ndl-al-stagger .ndl-al-it:nth-child(3n+2){aspect-ratio:4/5}
.ndl-al-stagger .ndl-al-it:nth-child(3n){aspect-ratio:1}
.ndl-al-stagger .ndl-al-it:first-child{margin-top:0}
.ndl-al-film .ndl-al-track,.ndl-al-slides .ndl-al-track,.ndl-al-swipe .ndl-al-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.ndl-al-film .ndl-al-track::-webkit-scrollbar,.ndl-al-slides .ndl-al-track::-webkit-scrollbar,.ndl-al-swipe .ndl-al-track::-webkit-scrollbar{display:none}
.ndl-al-slides .ndl-al-it{flex:0 0 100%;aspect-ratio:4/5;scroll-snap-align:start;border-radius:0}
.ndl-al-nav{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:14px;font-size:12px;letter-spacing:3px;color:var(--tx-soft);font-variant-numeric:tabular-nums}
.ndl-al-nav button{font:inherit;font-size:20px;width:40px;height:40px;border-radius:50%;border:1px solid var(--tx-line);background:var(--tx-card);color:var(--tx-ink);cursor:pointer}
.ndl-al-nav button:disabled{opacity:.35;cursor:default}
.ndl-al-swipe .ndl-al-track{gap:12px;padding:0 22px 6px;margin:0 -22px;scroll-padding:0 22px}
.ndl-al-swipe .ndl-al-it{flex:0 0 72%;aspect-ratio:3/4;scroll-snap-align:start}
.ndl-al-film{background:#121010;padding:22px 0;position:relative;margin:0 -22px}
.ndl-al-film:after,.ndl-al-film:before{content:"";position:absolute;left:0;right:0;height:9px;background:repeating-linear-gradient(90deg,transparent 0 6px,#E9E1D3 6px 16px,transparent 16px 22px);opacity:.8}
.ndl-al-film:before{top:6px}
.ndl-al-film:after{bottom:6px}
.ndl-al-film .ndl-al-track{gap:8px;padding:0 22px;scroll-padding:0 22px}
.ndl-al-film .ndl-al-it{flex:0 0 64%;aspect-ratio:4/3;scroll-snap-align:start;border-radius:2px}
.ndl-al-film .ndl-ph{background:#2A2522;color:#CFC6B8}
.ndl-al-film .ndl-ph-label{background:#1A1715;color:#CFC6B8;border-color:#5A524A}
.ndl-venue{text-align:center}
.ndl-venue h3{margin:0;font-family:var(--tx-serif);font-size:25px;font-weight:500;color:var(--tx-ink)}
.ndl-venue p{margin:6px 0 0;font-size:14px;color:var(--tx-soft);line-height:1.55}
.ndl-venue-when{font-size:12.5px!important;letter-spacing:1px}
.ndl-map{height:220px;margin-top:18px;border-radius:var(--tx-radius,16px);border:1px solid var(--tx-line)}
.ndl-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.ndl-btn{font:inherit;font-size:14.5px;font-weight:600;min-height:48px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid var(--tx-accent);border-radius:var(--tx-radius,14px);background:var(--tx-accent);color:var(--tx-on-accent,#fff)!important;text-decoration:none;cursor:pointer;transition:transform .2s,filter .2s,background .2s}
.ndl-btn:hover{transform:translateY(-2px);filter:brightness(1.06)}
.ndl-btn:active{transform:scale(.98)}
.ndl-btn:disabled{opacity:.6;cursor:default}
.ndl-ghost{background:transparent;color:var(--tx-accent)!important}
.ndt-root .ndl-al-nav button:focus-visible,.ndt-root .ndl-btn:focus-visible,.ndt-root .ndl-form :focus-visible,.ndt-root .ndl-music:focus-visible,.ndt-root .ndl-open:focus-visible,.ndt-root .ndl-tabs button:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:3px}
.ndl-prog{list-style:none;margin:0;padding:0;position:relative;display:grid;gap:18px}
.ndl-prog:before{content:"";position:absolute;left:84px;top:10px;bottom:10px;width:1px;background:var(--tx-line)}
.ndl-prog li{display:grid;grid-template-columns:58px 52px 1fr;align-items:center;gap:0}
.ndl-prog time{font-family:var(--tx-serif);font-size:19px;font-weight:600;color:var(--tx-accent);font-variant-numeric:tabular-nums}
.ndl-prog i{position:relative;justify-self:center;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--tx-card);color:var(--tx-accent);border:1px solid var(--tx-line)}
.ndl-prog b{display:block;font-size:15px;font-weight:600;color:var(--tx-ink)}
.ndl-prog span{font-size:12.5px;color:var(--tx-soft);line-height:1.5}
.ndl-dress{text-align:center}
.ndl-swatches{display:flex;justify-content:center;flex-wrap:wrap;gap:14px}
.ndl-swatches span{display:flex;flex-direction:column;align-items:center;gap:6px}
.ndl-swatches i{width:48px;height:48px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08),0 8px 16px -10px rgba(0,0,0,.5)}
.ndl-swatches small{font-size:11px;color:var(--tx-soft)}
.ndl-dress p{margin:16px auto 0;max-width:320px;font-size:13.5px;line-height:1.6;color:var(--tx-soft)}
.ndl-form{gap:12px;text-align:left;position:relative}
.ndl-form,.ndl-form label{display:flex;flex-direction:column}
.ndl-form label{gap:6px;font-size:12.5px;font-weight:600;letter-spacing:.3px;color:var(--tx-ink)}
.ndl-form input,.ndl-form select,.ndl-form textarea{font:inherit;font-size:15px;font-weight:400;color:var(--tx-ink);background:var(--tx-card);border:1px solid var(--tx-line);border-radius:calc(var(--tx-radius, 14px) - 4px);padding:11px 14px;min-height:46px;width:100%;transition:border-color .2s}
.ndl-form textarea{resize:vertical}
.ndl-form input:focus,.ndl-form select:focus,.ndl-form textarea:focus{outline:none;border-color:var(--tx-accent)}
.ndl-row,.ndl-two{gap:10px}
.ndl-choice,.ndl-row,.ndl-two{display:grid;grid-template-columns:1fr 1fr}
.ndl-choice{gap:8px}
.ndl-choice button,.ndl-seats button{font:inherit;font-size:13.5px;font-weight:600;min-height:44px;border-radius:calc(var(--tx-radius, 14px) - 4px);border:1px solid var(--tx-line);background:var(--tx-card);color:var(--tx-ink);cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.ndl-choice button.on,.ndl-seats button.on{background:var(--tx-accent);border-color:var(--tx-accent);color:var(--tx-on-accent,#fff)}
.ndl-seats{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:600;color:var(--tx-ink)}
.ndl-seats div{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.ndl-submit{width:100%;margin-top:4px}
.ndl-msg{margin:0;min-height:18px;text-align:center;font-size:13px;font-weight:600;color:var(--tx-accent)}
.ndl-err{color:#C0392B}
.ndl-note{margin:0;text-align:center;font-size:12.5px;color:var(--tx-soft)}
.ndl-done{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:18px 6px;color:var(--tx-accent);animation:ndl-pop .5s cubic-bezier(.2,.7,.2,1) both}
.ndl-done p{margin:0;font-size:15.5px;line-height:1.6;font-weight:600;color:var(--tx-ink)}
.ndl-stub{font-size:12px;letter-spacing:3px;text-transform:uppercase;padding:8px 16px;border:1.5px dashed;border-radius:6px}
.ndl-pop{animation:ndl-pop .45s cubic-bezier(.2,.7,.2,1) both}
@keyframes ndl-pop{0%{opacity:0;transform:translateY(16px) scale(.98)}
}
.ndl-sheet-open{width:100%}
.ndl-sheet{position:sticky;bottom:0;height:0;z-index:60;pointer-events:none}
.ndl-sheet-bg{all:unset;height:100vh;background:rgba(20,16,14,.45);opacity:0;transition:opacity .35s}
.ndl-sheet-bg,.ndl-sheet-in{position:absolute;left:0;right:0;bottom:0}
.ndl-sheet-in{max-height:min(86svh,700px);overflow:auto;overscroll-behavior:contain;padding:14px 22px calc(26px + env(safe-area-inset-bottom, 0px));background:var(--tx-bg,#fff);border-radius:26px 26px 0 0;transform:translateY(104%);transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 -20px 40px -20px rgba(0,0,0,.35)}
.ndl-sheet.is-open{pointer-events:auto}
.ndl-sheet.is-open .ndl-sheet-bg{opacity:1}
.ndl-sheet.is-open .ndl-sheet-in{transform:none}
.ndl-sheet-grip{display:block;width:44px;height:4px;border-radius:4px;background:var(--tx-line);margin:0 auto 12px}
.ndl-sheet-x{all:unset;position:absolute;top:12px;right:16px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;cursor:pointer;color:var(--tx-soft)}
.ndl-sheet h3{margin:4px 0 14px;text-align:center;font-family:var(--tx-serif);font-weight:500;font-size:24px;color:var(--tx-ink)}
.ndl-book{display:flex;flex-direction:column;gap:14px}
.ndl-wishes{list-style:none;margin:0;padding:4px;display:grid;gap:10px;max-height:360px;overflow-y:auto;scrollbar-width:thin}
.ndl-wishes-frame{position:relative;min-width:0}
.ndl-wishes li{padding:14px 16px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:calc(var(--tx-radius, 14px) - 2px);overflow-wrap:anywhere}
.ndl-wishes p{margin:0 0 6px;font-size:14.5px;line-height:1.6;color:var(--tx-ink)}
.ndl-wishes b{font-size:12.5px;color:var(--tx-accent)}
.ndl-wishes-pushing[data-pushing=true]{overflow:hidden}
.ndl-wishes-pushing[data-pushing=true] li{animation:ndl-wish-bubble-follow .82s cubic-bezier(.2,.7,.2,1) both}
.ndl-wishes-pushing[data-pushing=true] li:first-child{animation-name:ndl-wish-bubble-out}
.ndl-wish-stack-hearts{position:absolute;z-index:2;top:5px;right:12px;width:34px;height:58px;pointer-events:none}
.ndl-wish-stack-hearts i{position:absolute;bottom:0;color:#ad6e95;font-size:15px;font-style:normal;opacity:0;animation:ndl-wish-heart-fly 1.45s ease-out both}
.ndl-wish-stack-hearts i:first-child{right:15px;animation-delay:.08s}
.ndl-wish-stack-hearts i:nth-child(2){right:3px;color:#c38aab;font-size:12px;animation-delay:.28s}
.ndl-wish-stack-hearts i:nth-child(3){right:24px;font-size:10px;animation-delay:.42s}
@keyframes ndl-wish-bubble-out{0%{opacity:1;translate:0 0}
68%{opacity:.45}
to{opacity:0;translate:0 -115%}
}
@keyframes ndl-wish-bubble-follow{0%{translate:0 0}
to{translate:0 -100%}
}
@keyframes ndl-wish-heart-fly{0%{opacity:0;transform:translateY(10px) scale(.65) rotate(-12deg)}
22%{opacity:1}
to{opacity:0;transform:translateY(-42px) scale(1.12) rotate(14deg)}
}
.ndl-empty{margin:0;text-align:center;font-size:13.5px;color:var(--tx-soft)}
.ndl-write{align-self:center;padding:0 28px}
@media(prefers-reduced-motion:reduce){.ndl-wish-stack-hearts i,.ndl-wishes-pushing li{animation:none}
.ndl-wish-stack-hearts i{opacity:.65}
}
.ndl-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--tx-line) 70%,transparent);max-width:300px;margin:0 auto 18px}
.ndl-tabs button{font:inherit;font-size:13.5px;font-weight:600;min-height:40px;border:0;border-radius:999px;background:transparent;color:var(--tx-soft);cursor:pointer;transition:background .25s,color .25s}
.ndl-tabs button.on{background:var(--tx-accent);color:var(--tx-on-accent,#fff);box-shadow:0 6px 14px -8px var(--tx-accent)}
.ndl-gift-card{display:flex;flex-direction:column;align-items:center;gap:14px;padding:24px 20px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:var(--tx-radius,16px);animation:ndl-pop .45s cubic-bezier(.2,.7,.2,1) both}
.ndl-qr{background:#fff;padding:10px;border-radius:12px;line-height:0;box-shadow:0 0 0 1px var(--tx-line)}
.ndl-gift-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0;width:100%;max-width:290px;font-size:13.5px}
.ndl-gift-card dt{color:var(--tx-soft)}
.ndl-gift-card dd{margin:0;text-align:right;font-weight:600;color:var(--tx-ink);overflow-wrap:anywhere}
.ndl-acc{font-variant-numeric:tabular-nums;letter-spacing:1px}
.ndl-copy{width:100%;max-width:290px}
.ndl-story{list-style:none;margin:0;padding:0;display:grid;gap:22px}
.ndl-story li{display:grid;grid-template-columns:120px 1fr;gap:16px;align-items:center}
.ndl-story li:nth-child(2n){grid-template-columns:1fr 120px}
.ndl-story li:nth-child(2n) .ndl-story-ph{order:2}
.ndl-story-ph{aspect-ratio:3/4;border-radius:var(--tx-radius,14px)}
.ndl-story-y{font-family:var(--tx-serif);font-size:28px;font-weight:600;color:var(--tx-accent)}
.ndl-story b{display:block;font-size:15px;color:var(--tx-ink);margin:2px 0 4px}
.ndl-story p{margin:0;font-size:13.5px;line-height:1.6;color:var(--tx-soft)}
.ndl-fin{position:relative;min-height:max(640px,min(100svh,820px));display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.ndl-fin-ph{justify-content:flex-start;padding-top:18%}
.ndl-fin-ov,.ndl-fin-ph{position:absolute;inset:0}
.ndl-fin-ov{background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.7))}
.ndl-fin-in{position:relative;z-index:1;padding:0 26px 96px;text-align:center;color:#fff}
@media (prefers-reduced-motion:reduce){.ndl-hint,.ndl-hint:before,.ndl-music.on svg,.ndl-open:after,.ndl-pulse i{animation:none}
.ndl-pulse i{opacity:.5}
.ndl-sheet-bg,.ndl-sheet-in{transition:none}
.ndl-done,.ndl-gift-card,.ndl-pop{animation:none}
}
@media (max-width:370px){.ndl-cd b{font-size:24px}
.ndl-story li,.ndl-story li:nth-child(2n){grid-template-columns:96px 1fr}
.ndl-story li:nth-child(2n) .ndl-story-ph{order:0}
}
.ndl-af-it{margin:0;position:relative}
.ndl-af-it>button{all:unset;display:block;width:100%;height:100%;cursor:zoom-in}
.ndl-af-it>button:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:3px}
.ndl-af-ph{width:100%;height:100%}

.ndc-root{--wine:#5B3A22;--wine-d:#3A2414;--cream:#F3E9D2;--rose:#D8C29A;--gold:#A8843F;--tx-ink:#43301F;--tx-accent:#5B3A22;--tx-soft:#76603F;--tx-card:#FBF6EA;--tx-line:#DCCBA6;--tx-script:var(--f-vibes),cursive;--tx-serif:var(--f-cormorant),serif;--tx-on-accent:#FBF6EA;--tx-radius:14px;--tx-bg:var(--cream);--tx-gold:var(--gold);--ib-accent:var(--wine);--ib-bubble:#F0E3C6;--ib-bubble-fg:#3A2414;--ib-heart:#8A642F;--ib-on-accent:#FBF6EA;position:relative;max-width:480px;width:100%;margin:0 auto;display:flex;flex-direction:column;background:var(--paper,none) center top/100% auto repeat-y,var(--cream);font-family:var(--f-bvp),sans-serif;color:var(--tx-ink);overflow:clip}
.ndc-root b,.ndc-root strong{font-weight:600}
.ndc-root .ndl-h{margin-bottom:34px}
.ndc-root .ndl-h .ndl-k{color:var(--wine)}
.ndc-root .ndl-h h2{font-family:var(--f-vibes),cursive;font-weight:400;font-size:46px;line-height:1.15;color:var(--wine)}
.ndc-gate{background:var(--paper,none) center/cover,radial-gradient(120% 80% at 50% 40%,#FBF5E6,#E8D8B4);gap:0}
.ndc-gate.is-leaving{pointer-events:none}
.ndc-gTo{position:relative;margin:0 0 18px;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:var(--tx-soft);text-align:center}
.ndc-gTo b{display:block;margin-top:8px;font-family:var(--f-vibes),cursive;font-weight:400;font-size:34px;letter-spacing:0;text-transform:none;color:var(--wine)}
.ndc-open{width:min(62%,260px);--pulse:var(--wine);--pulse-r:14px}
.ndc-open .ndl-pulse{display:none}
.ndc-open+.ndl-hint{margin-top:14px;color:var(--wine)}
.ndc-stage{position:relative;display:block;width:100%;aspect-ratio:819/1229;animation:nd-float 5s ease-in-out infinite}
.ndc-env{position:absolute;inset:0;z-index:2;width:100%;height:100%;filter:drop-shadow(0 18px 22px rgba(58,36,20,.28))}
.ndc-bow{position:absolute;z-index:4;left:44%;top:-4%;width:62%;height:auto;filter:drop-shadow(0 6px 6px rgba(40,24,10,.3));transform-origin:76% 26%}
.ndc-letter{position:absolute;z-index:1;left:15%;top:13%;width:70%;aspect-ratio:3/4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:var(--paper,none) center/cover,#FBF5E6;border-radius:4px;box-shadow:0 0 0 1px rgba(91,58,34,.18),0 10px 24px -10px rgba(58,36,20,.4)}
.ndc-letterRings{width:58%;height:auto}
.ndc-letterNames{display:flex;flex-direction:column;align-items:center;font-family:var(--f-vibes),cursive;font-size:22px;line-height:1.05;color:var(--wine);text-align:center}
.ndc-letterNames em{font-style:normal;font-size:.7em;color:var(--gold)}
.ndc-gNames{position:relative;margin:26px 0 0;font-family:var(--f-vibes),cursive;font-size:38px;line-height:1.1;color:var(--wine);text-align:center}
.ndc-gNames em{font-style:normal;font-size:.75em;margin:0 4px}
.ndc-gDate{position:relative;margin:6px 0 0;font-size:12px;letter-spacing:5px;color:var(--tx-soft)}
@keyframes nd-float{0%,to{transform:translateY(0) rotate(-2deg)}
50%{transform:translateY(-8px) rotate(1.5deg)}
}
.ndc-cover{position:relative;min-height:var(--lx-screen);display:flex;flex-direction:column;justify-content:center;padding:72px 0 48px 24px}
.ndc-music{color:var(--wine);background:rgba(255,251,245,.8)!important}
.ndc-coverBow{position:absolute;right:-10%;top:-3%;width:48%;height:auto;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(40,24,10,.25))}
.ndc-coverK{margin:0;font-size:11px;letter-spacing:6px;text-transform:uppercase;color:var(--tx-soft)}
.ndc-coverNames{margin:8px 0 26px;display:flex;flex-direction:column;align-items:flex-start;font-family:var(--f-vibes),cursive;font-weight:400;font-size:56px;line-height:1.12;color:var(--wine)}
.ndc-coverNames>span{display:inline-block;padding:.08em .3em .12em}
.ndc-coverNames>span:last-child{margin-left:22%}
.ndc-coverNames em{font-style:normal;font-size:30px;line-height:.8;margin-left:14%;color:var(--gold)}
.ndc-coverRow{display:flex;align-items:stretch;gap:14px}
.ndc-coverFrame{position:relative;flex:0 0 80%;aspect-ratio:3/4.3}
.ndc-coverFrame:after{content:"";position:absolute;inset:0;translate:10px 10px;border:1.5px solid var(--wine);pointer-events:none;z-index:-1}
.ndc-coverPh{width:100%;height:100%;box-shadow:0 18px 32px -16px rgba(58,36,20,.5)}
.ndc-coverSide{position:relative;flex:1;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(180deg,transparent,#000 6%,#000 94%,transparent)}
.ndc-ticker{position:absolute;left:50%;top:0;display:flex;flex-direction:row;writing-mode:vertical-rl;translate:-50% 0;animation:nd-tick 30s linear infinite}
.ndc-ticker span{white-space:nowrap;font-family:var(--f-cormorant),serif;font-size:19px;font-weight:500;letter-spacing:6px;text-transform:uppercase;color:var(--wine)}
@keyframes nd-tick{to{transform:translateY(-50%)}
}
.ndc-coverDate{margin:26px 0 0;font-family:var(--f-cormorant),serif;font-weight:600;font-size:52px;line-height:1;letter-spacing:6px;color:#D9BF85;text-shadow:-1px -1px 0 rgba(91,58,34,.28),1px 1px 0 rgba(255,255,255,.9),0 0 1px rgba(91,58,34,.2)}
.ndc-sec{position:relative;padding:84px 28px}
.ndc-tint{background:linear-gradient(180deg,rgba(216,194,154,0),rgba(216,194,154,.35) 20%,rgba(216,194,154,.35) 80%,rgba(216,194,154,0))}
.ndc-gap{height:64px}
.ndc-inv{text-align:center}
.ndc-invK{position:relative;margin:0;font-size:11px;letter-spacing:5px;text-transform:uppercase;color:var(--tx-soft)}
.ndc-invG{position:relative;display:inline-block;margin:10px 0 0;padding:.05em .3em .15em;font-family:var(--f-vibes),cursive;font-size:56px;line-height:1.15;color:var(--wine)}
.ndc-invT{margin:18px auto 0;max-width:300px;font-size:14px;line-height:1.8}
.ndc-artTitle{position:relative;isolation:isolate;padding:18px 0 6px}
.ndc-titleArt{position:absolute;z-index:-1;height:auto;opacity:.32;pointer-events:none}
.ndc-artEnv{width:46%;top:-18px}
.ndc-artRings{width:30%;top:-34px}
.ndc-artR .ndc-titleArt{right:-6px}
.ndc-artL .ndc-titleArt{left:-6px}
.ndc-artL .ndc-artEnv{transform:scaleX(-1)}
.ndc-pair{position:relative;margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.ndc-person{margin:0;text-align:center}
.ndc-pB{margin-top:46px}
.ndc-arch{position:relative;aspect-ratio:1;padding:8px;background:#FBF6EA;border-radius:3px;box-shadow:0 16px 28px -16px rgba(58,36,20,.55),0 0 0 1px rgba(91,58,34,.08)}
.ndc-pG .ndc-arch{rotate:-4deg}
.ndc-pB .ndc-arch{rotate:4deg}
.ndc-archPh{width:100%;height:100%;display:block;border-radius:2px}
.ndc-person figcaption{display:flex;flex-direction:column;align-items:center;margin-top:14px}
.ndc-person small{font-size:10px;letter-spacing:4px;text-transform:uppercase;color:var(--tx-soft)}
.ndc-person b{display:inline-block;padding:.05em .25em .15em;font-family:var(--f-vibes),cursive;font-weight:400;font-size:32px;line-height:1.15;color:var(--wine)}
.ndc-calMark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;line-height:1;color:var(--wine);opacity:.22;pointer-events:none}
.ndc-cd{margin-top:34px}
.ndc-keepWrap{perspective:1000px;margin:0 auto 40px}
.ndc-keep{position:relative;width:100%;aspect-ratio:1776/1444;transform-style:preserve-3d;animation:nd-3d 9s ease-in-out infinite}
@keyframes nd-3d{0%,to{transform:rotateX(6deg) rotateY(-8deg) translateZ(0)}
50%{transform:rotateX(-4deg) rotateY(7deg) translateZ(18px)}
}
.ndc-keepArt{position:absolute;inset:0;width:100%;height:100%}
.ndc-keepPhoto{position:absolute;left:35.6%;top:47.3%;width:40.4%;height:33.2%;rotate:-13.1deg;overflow:hidden;border-radius:3px;box-shadow:0 0 0 1px rgba(184,147,90,.35)}
.ndc-keepPh{width:100%;height:100%}
.ndc-keepNote{position:absolute;left:18%;top:17%;width:42%;margin:0;rotate:17.8deg;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;color:var(--wine)}
.ndc-keepNote span{font-family:var(--f-vibes),cursive;font-size:clamp(20px,6.4cqw,30px);line-height:1}
.ndc-keepNote b{font-family:var(--f-cormorant),serif;font-weight:500;font-size:clamp(12px,3.6cqw,16px);letter-spacing:3px}
.ndc-sec:has(.ndc-keep){container-type:inline-size}
.ndc-mag{display:grid;grid-template-columns:1fr 1fr;column-gap:12px;align-items:start}
.ndc-magHead{grid-column:1;grid-row:1;padding-top:4px}
.ndc-magHead h2{margin:0;font-family:var(--f-vibes),cursive;font-weight:400;font-size:38px;white-space:nowrap;position:relative;z-index:2;line-height:1.08;color:var(--wine);padding:0 .1em .1em}
.ndc-magHead p{margin:14px 0 0;font-family:var(--f-cormorant),serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--tx-soft)}
.ndc-magIt{position:relative;margin:0}
.ndc-magIt>button{all:unset;display:block;width:100%;cursor:zoom-in;overflow:hidden;box-shadow:0 14px 26px -18px rgba(58,36,20,.6)}
.ndc-magIt>button:focus-visible{outline:2px solid var(--wine);outline-offset:3px}
.ndc-magPh{width:100%;height:100%}
.ndc-magNo{display:block;margin:0 0 6px;font-family:var(--f-cormorant),serif;font-size:12px;letter-spacing:2px;color:var(--tx-soft)}
.ndc-a1{grid-column:2;grid-row:1/span 2;margin-left:-22%}
.ndc-a1 .ndc-magNo{text-align:right}
.ndc-a1>button{aspect-ratio:3/4.3}
.ndc-a2{grid-column:1;grid-row:2/span 2;margin-top:58%;z-index:1}
.ndc-a2>button{aspect-ratio:3/4}
.ndc-a3{grid-column:2;grid-row:3/span 2;margin-top:34%}
.ndc-a3 .ndc-magNo{text-align:right}
.ndc-a3>button{aspect-ratio:3/4}
.ndc-magNote{grid-column:1;grid-row:4;align-self:end;margin:0;padding-bottom:14px;font-family:var(--f-cormorant),serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--tx-soft)}
.ndc-magNote:after{content:"";display:block;width:30px;height:1px;margin-top:12px;background:var(--wine)}
.ndc-a4{grid-column:1/-1;grid-row:5;margin-top:26px}
.ndc-a4>button{aspect-ratio:16/10}
.ndc-magMore{all:unset;grid-column:1/-1;grid-row:6;justify-self:center;margin-top:22px;padding:6px 2px;border-bottom:1px solid var(--wine);cursor:pointer;font-family:var(--f-cormorant),serif;font-size:17px;color:var(--wine)}
.ndc-magMore span{margin-left:10px}
.ndc-magMore:focus-visible{outline:2px solid var(--wine);outline-offset:4px}
.ndc-keepWrap{margin-top:56px}
.ndc-qrCard{text-align:center}
.ndc-qr{display:inline-flex;padding:12px;border-radius:16px;background:#fff;border:1px solid var(--rose)}
.ndc-qrCard dl{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:18px 0 14px;text-align:left;font-size:13.5px}
.ndc-qrCard dt{color:var(--tx-soft)}
.ndc-qrCard dd{margin:0;font-weight:600;text-align:right;overflow-wrap:anywhere}
.ndc-copy{width:100%}
.ndc-root .ndl-sheet h3{font-family:var(--f-vibes),cursive;font-weight:400;font-size:32px;color:var(--wine)}
.ndc-fin .ndl-fin-ov{background:linear-gradient(180deg,var(--cream) 0,rgba(243,233,210,.6) 12%,rgba(243,233,210,0) 30%,rgba(48,30,16,0) 48%,rgba(48,30,16,.8) 100%)}
.ndc-withBar .ndc-fin .ndl-fin-in{padding-bottom:120px}
.ndc-withBar .ndk-in{bottom:calc(76px + env(safe-area-inset-bottom,0px))}
.ndc-finK{margin:0;padding:0 .15em .1em;font-family:var(--f-vibes),cursive;font-size:72px;line-height:1.05}
.ndc-finNote{margin:12px auto 0;max-width:310px;font-size:15px;line-height:1.75}
.ndc-finNames{margin:16px 0 0;font-size:14px;letter-spacing:6px;text-transform:uppercase}
@media (prefers-reduced-motion:reduce){.ndc-stage,.ndc-ticker{animation:none}
}
.ndc-gOut{position:relative}
.ndc-envs{position:relative;height:340px;max-width:340px;margin:0 auto}
.ndc-envBtn{all:unset;position:absolute;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .4s cubic-bezier(.3,1.5,.5,1)}
.ndc-envBtn:focus-visible{outline:2px solid var(--wine);outline-offset:4px;border-radius:10px}
.ndc-envA{left:6%;top:4%;width:52%;rotate:-14deg;z-index:2}
.ndc-envB{right:4%;top:24%;width:40%;rotate:16deg;z-index:1}
.ndc-envs:not(.ndc-envsPair) .ndc-envA{left:50%;translate:-50% 0;rotate:-8deg}
.ndc-envBtn:focus-visible,.ndc-envBtn:hover{transform:translateY(-10px) scale(1.03)}
.ndc-envImg{display:block;width:100%;height:auto;filter:drop-shadow(0 18px 22px rgba(58,36,20,.32))}
.ndc-envLabel{position:absolute;left:50%;bottom:-14px;translate:-50% 0;white-space:nowrap;padding:3px 14px 4px;border-radius:999px;background:var(--wine);color:#FBF3DF;font-family:var(--f-vibes),cursive;font-size:19px;line-height:1.2;box-shadow:0 6px 12px -6px rgba(58,36,20,.6)}
.ndc-spark{position:absolute;left:4%;top:44%;font-size:16px;color:#C6A45C;animation:nd-spark 2.6s ease-in-out infinite}
.ndc-spark2{left:auto;right:10%;top:10%;font-size:13px;animation-delay:1.3s}
@keyframes nd-spark{0%,to{opacity:.25;transform:scale(.7)}
50%{opacity:1;transform:scale(1.1) rotate(20deg)}
}
.ndc-envHint{margin:26px 0 0;text-align:center;font-size:12px;letter-spacing:2px;color:var(--tx-soft)}
.ndc-prog.ndl-prog{gap:14px}
.ndc-prog.ndl-prog:before{display:none}
.ndc-prog.ndl-prog>li{width:84%;grid-template-columns:62px 46px 1fr;padding:14px 16px 14px 12px;background:var(--cream);border:1px solid var(--rose);border-radius:18px;box-shadow:0 14px 24px -18px rgba(58,36,20,.55);rotate:-1.2deg}
.ndc-prog.ndl-prog>li:nth-child(2n){margin-left:auto;rotate:1.2deg;background:#F8F0DC}
.ndc-prog.ndl-prog>li time{font-family:var(--f-cormorant),serif;font-size:22px;color:var(--wine)}
.ndc-form{position:relative;max-width:380px;margin:0 auto;padding:38px 20px 22px;background:#FBF6EA;border-radius:22px;border:1px solid var(--rose);box-shadow:0 26px 40px -26px rgba(58,36,20,.55),inset 0 0 0 6px #FBF6EA,inset 0 0 0 7px rgba(91,58,34,.18)}
.ndc-formBow{position:absolute;right:-22px;top:-30px;width:112px;height:auto;rotate:8deg;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(40,24,10,.25))}
.ndc-formSeal{position:absolute;left:50%;top:-22px;translate:-50% 0;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#B8934E,#4A2F1A);color:#FFE9E4;font-size:20px;box-shadow:0 6px 12px -4px rgba(58,36,20,.6),inset 0 -2px 4px rgba(0,0,0,.25)}
.ndc-formLead{margin:0 0 16px;text-align:center;font-family:var(--f-cormorant),serif;font-style:italic;font-size:17px;line-height:1.5;color:var(--wine)}
.ndc-form .ndl-choice button{min-height:58px;font-family:var(--f-vibes),cursive;font-weight:400;font-size:22px;border-radius:16px;background:#fff;border:1.5px solid var(--rose);color:var(--wine);transition:transform .25s,background .25s}
.ndc-form .ndl-choice button.on{background:linear-gradient(160deg,#8A642F,#4A2F1A);border-color:transparent;color:#FBF3DF;transform:translateY(-2px);box-shadow:0 10px 18px -10px rgba(58,36,20,.7)}
.ndc-form .ndl-submit{font-family:var(--f-vibes),cursive;font-size:24px;font-weight:400;border-radius:999px}
.ndc-fin.ndl-fin{min-height:480px}
.ndc-fin .ndl-fin-ph img{transform:scale(1.18);transform-origin:50% 60%}
@media (prefers-reduced-motion:reduce){.ndc-keep,.ndc-spark{animation:none}
}
`;

/* ===== CSS BỔ SUNG CHO NEXT.JS: reset (thay Tailwind preflight), lightbox, bản đồ ===== */
const EXTRA_CSS = `
.nd{--font-sans:var(--f-bvp),system-ui,sans-serif;--font-serif:var(--f-cormorant),serif;font-family:var(--f-bvp),sans-serif}
.nd *,.nd *:before,.nd *:after{box-sizing:border-box}
:where(.nd) *{border-width:0;border-style:solid}
:where(.nd) :is(h1,h2,h3,p,ul,ol,figure,dl,dd){margin:0}
:where(.nd) :is(ul,ol){list-style:none;padding:0}
:where(.nd) :is(img,svg){display:block;vertical-align:middle}
:where(.nd) img{max-width:100%;height:auto}
:where(.nd) :is(button,input,select,textarea){font:inherit;color:inherit;margin:0}
:where(.nd) button{background:transparent;padding:0;cursor:pointer}
:where(.nd) a{color:inherit;text-decoration:none}
.nd .ndc-root em{font-style:normal}
.nd .ndl-map{overflow:hidden}
.nd .ndl-map iframe{display:block;width:100%;height:100%;border:0}
.nd .ndl-ph img{position:relative;z-index:1}
.nd-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(30,10,14,.94)}
.nd-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.nd-lb button{border:0;background:none;padding:8px;color:#fff;font-size:38px;line-height:1;cursor:pointer}
.nd-lb .x{position:absolute;right:12px;top:8px}
.nd-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font:14px Arial,sans-serif}
.nd .ndl-btn.ndc-copy{margin-top:4px}
.nd .ndl-gift-empty{display:flex;align-items:center;justify-content:center;width:176px;height:176px;font-size:13px;color:#76603F;text-align:center}
.nd .ndb-bar input[type=text]{min-height:0}
.nd .ndc-withBar .ndb-wish input{border:0}
.nd-lb{overflow:hidden;touch-action:pinch-zoom;user-select:none;cursor:pointer}
.nd-lb .x{z-index:2}
.nd-lb-open{animation:nd-lb-open .35s ease-out both}
.nd-lb-next{animation:nd-lb-next .4s cubic-bezier(.2,.7,.2,1) both}
.nd-lb-prev{animation:nd-lb-prev .4s cubic-bezier(.2,.7,.2,1) both}
@keyframes nd-lb-open{from{opacity:0;transform:scale(.9)}}
@keyframes nd-lb-next{from{opacity:0;transform:translateX(70px) scale(.97)}}
@keyframes nd-lb-prev{from{opacity:0;transform:translateX(-70px) scale(.97)}}
@media (prefers-reduced-motion:reduce){.nd-lb img{animation:none}}
`;

/* ===== HOLY VINTAGE: chỉ đổi chất liệu và hoạ tiết, không đổi bố cục hay animation ===== */
const CROSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 32'%3E%3Cpath d='M10 0h4v8h8v4h-8v20h-4V12H2V8h8z'/%3E%3C/svg%3E") center/contain no-repeat`;
const HOLY_CSS = `
.ndc-root{--rose:#D8C29A;background:var(--paper,none) center top/100% auto repeat-y,radial-gradient(90% 420px at 15% 8%,rgba(255,236,180,.55),transparent),repeating-linear-gradient(0deg,rgba(91,58,34,.025) 0 1px,transparent 1px 4px),var(--cream)}
.ndc-gate{background:var(--paper,none) center/cover,radial-gradient(120% 80% at 50% 35%,#FDF6E3,#DFCB9F)}
.ndc-gate:before,.ndc-cover:before{content:"";position:absolute;inset:12px;border:1px solid rgba(168,132,63,.55);outline:1px solid rgba(168,132,63,.3);outline-offset:-6px;border-radius:200px 200px 6px 6px;pointer-events:none}
.ndc-env{z-index:0}
.ndc-envFront{z-index:2;filter:none;clip-path:polygon(10% 61%,16.6% 62.4%,40.3% 74.6%,59.7% 74.6%,83.3% 62.4%,90% 60.8%,90% 95%,10% 95%)}
.ndc-letter{top:24%;justify-content:flex-start;padding-top:9%}
.ndc-root .ndl-kick:before{content:"";display:block;width:16px;height:22px;margin:0 auto 10px;background:currentColor;-webkit-mask:${CROSS};mask:${CROSS}}
.ndc-calMark:before,.ndc-formSeal:before{content:"";width:18px;height:25px;background:currentColor;-webkit-mask:${CROSS};mask:${CROSS}}
.ndc-calMark:before{width:24px;height:32px}
.ndc-coverPh,.ndc-coverFrame:after{border-radius:999px 999px 4px 4px}
.ndc-a1>button{border-radius:999px 999px 2px 2px}
.ndc-arch,.ndc-archPh{border-radius:999px 999px 3px 3px}
.ndc-arch{box-shadow:0 0 0 1px #A8843F,0 16px 28px -16px rgba(58,36,20,.55)}
.ndc-root .ndl-cer{padding-top:44px;border-radius:140px 140px 6px 6px;box-shadow:inset 0 0 0 5px #FBF6EA,inset 0 0 0 6px rgba(168,132,63,.55)}
.ndc-root .ndl-cal,.ndc-root .ndl-cd>div{box-shadow:inset 0 0 0 3px #FBF6EA,inset 0 0 0 4px rgba(168,132,63,.45),0 12px 22px -18px rgba(58,36,20,.6)}
.hv-verse{max-width:290px;margin:28px auto 0;padding:16px 0;border-block:3px double rgba(168,132,63,.6);font-family:var(--f-cormorant),serif;font-style:italic;font-size:18px;line-height:1.6;color:var(--wine)}
.hv-verse cite{display:block;margin-top:6px;font-size:13px;font-style:normal;color:var(--tx-soft)}
.nd button{touch-action:manipulation}
@media (pointer:coarse){.nd .ndb-wish input,.nd .ndb-name input{font-size:16px}}
`;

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
        if (el.getBoundingClientRect().top < line) { plays.delete(el); run(); }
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
const dots = (p: ReturnType<typeof parts>) => (p ? `${pad(p.day)}.${pad(p.m)}.${p.y}` : "");
const capVi = (s: string) => s.toLocaleLowerCase("vi-VN").replace(/(^|[\s/(])(\S)/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("vi-VN"));
const paren = (s: string) => {
  const t = s.trim();
  return t ? (/^\([\s\S]*\)$/.test(t) ? t : `(${t})`) : "";
};

// Ảnh có khung placeholder (kẻ sọc) khi chưa có ảnh, giống bản gốc
function Ph({ src, className, alt = "", label, pos }: { src?: string | null; className?: string; alt?: string; label?: string; pos?: string }) {
  const [bad, setBad] = useState(false);
  const has = !!src && !bad;
  return (
    <div className={`ndl-ph ${className ?? ""}`} style={has ? { overflow: "hidden", padding: 0 } : undefined}>
      {has
        ? <img src={src as string} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block" }} />
        : label ? <span className="ndl-ph-label">{label}</span> : null}
    </div>
  );
}

// Ảnh trang trí: thiếu file thì ẩn
function Art({ src, fallback, className, fx, dur, style }: { src: string; fallback?: string; className?: string; fx?: string; dur?: number; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad && !fallback) return null;
  return <img src={bad ? fallback : src} alt="" aria-hidden draggable={false} decoding="async" className={className} style={style} data-fx={fx} data-fx-dur={dur} onError={() => setBad(true)} />;
}

function Hdr({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <header className="ndl-h" data-fx="write">
      <span className="ndl-kick">{kicker}</span>
      <h2>{children}</h2>
    </header>
  );
}

function ArtTitle({ art, side = "right", children }: { art: "env" | "rings"; side?: "left" | "right"; children: React.ReactNode }) {
  return (
    <div className={`ndc-artTitle ${side === "left" ? "ndc-artL" : "ndc-artR"}`}>
      <Art src={art === "rings" ? IMG.rings : IMG.envLine} className={`ndc-titleArt ${art === "rings" ? "ndc-artRings" : "ndc-artEnv"}`} fx="write" dur={2.2} />
      {children}
    </div>
  );
}

function Sheet({ open, onClose, title, label, children }: { open: boolean; onClose: () => void; title: string; label: string; children: React.ReactNode }) {
  return (
    <div className={`ndl-sheet${open ? " is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="ndl-sheet-bg" aria-label={T.close} tabIndex={open ? 0 : -1} onClick={onClose} />
      <div className="ndl-sheet-in" role="dialog" aria-modal="true" aria-label={label}>
        <span className="ndl-sheet-grip" aria-hidden />
        <button type="button" className="ndl-sheet-x" aria-label={T.close} onClick={onClose}>×</button>
        <h3>{title}</h3>
        {open && children}
      </div>
    </div>
  );
}

function RsvpForm({ defaultName = "" }: { defaultName?: string }) {
  const [f, setF] = useState({ name: defaultName, attend: "yes", count: "1", note: "", side: "" });
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setMsg("Vui lòng nhập họ và tên.");
    // TODO: gọi POST /api/public/invitations/{slug}/rsvp khi có API (bỏ qua nếu preview)
    setDone(true);
  };
  if (done)
    return (
      <div className="ndl-done" role="status">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={HEART} /></svg>
        <p>{f.attend === "yes" ? `Cảm ơn ${f.name}! Hẹn gặp bạn trong ngày vui.` : `Cảm ơn ${f.name} đã phản hồi. Rất tiếc không được đón bạn.`}</p>
      </div>
    );
  return (
    <form noValidate className="ndl-form" onSubmit={submit}>
      <label>Họ và tên
        <input type="text" maxLength={60} autoComplete="name" placeholder={T.namePh} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </label>
      <label>Lời nhắn
        <textarea rows={2} maxLength={200} placeholder="Trăm năm hạnh phúc!" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </label>
      <button type="submit" className="ndl-btn ndl-submit">Gửi</button>
      <p className="ndl-msg ndl-err" role="status" aria-live="polite">{msg}</p>
    </form>
  );
}

 


export default function HolyVintageTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toHolyVintage(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;
  const media = data.media as typeof data.media & { groom_url?: string | null; bride_url?: string | null };

  const POS = new Map(data.media.photos.map((p) => [p.url, p.pos]));
  const posOf = (url?: string | null) => (url && POS.get(url)) || "50% 22%";

  const PHOTOS = data.media.photos.map((p) => p.url);
  const HERO = data.media.hero_url ?? data.media.cover_url ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";

  // Cách chia ảnh giống mẫu Hạc Sen Đỏ: ảnh 1 = chú rể, ảnh 2 = cô dâu; từ 6 ảnh trở lên thì album bắt đầu từ ảnh 3
  const GROOM = W.groom.photo || media.groom_url || PHOTOS[0] || null;
  const BRIDE = W.bride.photo || media.bride_url || PHOTOS[1] || null;
  const ALBUM = PHOTOS.slice(PHOTOS.length >= 6 ? 2 : 0);
  const MAG = ALBUM.slice(0, 4);
  const KEEP = ALBUM[4];
  const FIN = ALBUM[ALBUM.length - 1] ?? HERO;
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()) || f.addr);

  const [stage, setStage] = useState<"closed" | "leaving" | "open">("closed");
  const [armed, setArmed] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);
  const [lb, setLb] = useState<number | null>(null);

  const [lbDir, setLbDir] = useState<"open" | "next" | "prev">("open");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const openLb = (i: number) => { setLbDir("open"); setLb(i); };
  const stepLb = (d: 1 | -1) => {
    setLbDir(d === 1 ? "next" : "prev");
    setLb((i) => (i === null ? null : (i + d + ALBUM.length) % ALBUM.length));
  };

  // tải trước ảnh kế bên để hiệu ứng không bị giật
  useEffect(() => {
    if (lb === null || !ALBUM.length) return;
    [1, -1].forEach((d) => { new window.Image().src = ALBUM[(lb + d + ALBUM.length) % ALBUM.length]; });
  }, [lb]);

  const [sheet, setSheet] = useState<null | "rsvp" | "gift">(null);
  const [giftIdx, setGiftIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  // thanh tương tác phía dưới
  const [hearts, setHearts] = useState(0);
  const [burst, setBurst] = useState<{ key: number; x: number; d: number; s: number }[]>([]);
  const [text, setText] = useState("");
  const [guest, setGuest] = useState("");
  const [askName, setAskName] = useState(false);
  const [toast, setToast] = useState("");
  const [bubbles, setBubbles] = useState<{ key: number; name: string; text: string; me?: boolean }[]>([]);
  const [card, setCard] = useState<{ name: string; text: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef(0);
  const cursor = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scrolled = useRef(false);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  const wishesRef = useRef(wishes);
  wishesRef.current = wishes;
  const bubblesRef = useRef(bubbles);
  bubblesRef.current = bubbles;
  useFx(root, armed);

  const cer = useMemo(() => parts(W.ceremony.at), [W.ceremony.at]);
  const par = useMemo(() => parts(W.party.at), [W.party.at]);
  const showCeremony = !!cer && !!(W.ceremony.place || W.ceremony.time);
  const dateTxt = dots(par);
  const open = stage === "open";
  const heartKey = "holyvintage-hearts";

  // khoá cuộn trang khi chưa mở thiệp
  useEffect(() => {
    if (stage === "open") return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    history.scrollRestoration = "manual"; // không cho trình duyệt tự khôi phục vị trí cuộn
    el.style.overflow = "hidden";
    toTop();
    // phòng khi trình duyệt khôi phục vị trí trễ (sau khi ảnh, font tải xong)
    window.addEventListener("scroll", toTop);

    return () => {
      window.removeEventListener("scroll", toTop);
      el.style.overflow = prev;
    };
  }, [stage]);

  useEffect(() => {
    if (!par) return;
    const tick = () => setLeft(Math.max(0, par.d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [par]);

  useEffect(() => {
    try { setHearts(Number(localStorage.getItem(heartKey)) || 0); } catch { /* bỏ qua */ }
  }, []);

  // vòng tiến độ cuộn ở nút "lên đầu thiệp"
  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  // inert cho thanh tương tác khi chưa mở thiệp
  useEffect(() => {
    const el = barRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = !open;
  }, [open]);

  // Đóng hộp thoại / thẻ lời chúc bằng phím Esc
  useEffect(() => {
    if (sheet === null && lb === null && !card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setSheet(null); setLb(null); setCard(null); }
      if (lb !== null && ALBUM.length > 0) {
        if (e.key === "ArrowLeft") stepLb(-1);
        if (e.key === "ArrowRight") stepLb(1);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheet, lb, card, ALBUM.length]);

  useEffect(() => {
    if (!card) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (cardRef.current?.contains(t) || t.closest?.(".ndb-bubble")) return;
      setCard(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [card]);

  // Lời chúc của khách bay lên như khung chat (tối đa 2 bong bóng cùng lúc)
  useEffect(() => {
    if (!open || !wishes.length) return;
    if (reduced()) {
      setBubbles(wishes.slice(0, 3).reverse().map((w, i) => ({ key: i, name: w.name, text: w.text })));
      return;
    }
    const tick = () => {
      const list = wishesRef.current;
      const cur = bubblesRef.current;
      if (!list.length || cur.length >= Math.min(2, list.length)) return;
      const w = list[cursor.current % list.length];
      if (cur.some((b) => b.name === w.name && b.text === w.text)) return;
      cursor.current++;
      setBubbles((b) => [...b, { key: ++keyRef.current, name: w.name, text: w.text }]);
    };
    tick();
    const id = setInterval(tick, 2800);
    return () => clearInterval(id);
  }, [open, wishes.length]);

  useEffect(() => {
    if (!wishError) return;
    setToast(wishError);
    const id = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(id);
  }, [wishError]);

  useEffect(() => { if (askName) nameRef.current?.focus(); }, [askName]);

  // Gợi ý "Chạm để bật nhạc" nếu nhạc chưa phát được
  useEffect(() => {
    if (!open || !MUSIC || playing) return;
    setHint(true);
    const id = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(id);
  }, [open, MUSIC, playing]);

  const finishGate = () => {
    setStage("open");
    window.scrollTo({ top: 0 });
  };
    
  const autoScroll = (e: React.MouseEvent) => {
    if (preview || !open || scrolled.current) return;
    if ((e.target as HTMLElement).closest("a,button,input,textarea,select,summary,label,form,[role=dialog],.ndb,.ndk,.ndl-map")) return;
    scrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 45000 });
  };

  // Timeline tháo nơ (dựng lại từ GSAP của bản gốc bằng Web Animations API)
  const openGate = () => {
    if (stage !== "closed") return;
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    setStage("leaving");
    const gate = gateRef.current;
    if (!gate || reduced() || typeof Element.prototype.animate !== "function") {
      timers.current.push(setTimeout(() => { setArmed(true); finishGate(); }, reduced() ? 0 : 1400));
      return;
    }
    const q = (s: string) => Array.from(gate.querySelectorAll<HTMLElement>(s));
    const envs = q(".ndc-env"), [letter] = q(".ndc-letter"), [stg] = q(".ndc-stage");
    const outs = q(".ndc-gOut");
    const fw = { fill: "forwards" as const };
    const anims: Animation[] = [];
    const A = (el: Element | undefined, kf: Keyframe[], opt: KeyframeAnimationOptions) => {
      if (el) anims.push(el.animate(kf, { ...fw, ...opt }));
    };
    const ms = (s: number) => s * 1000;
    // 0s: chữ "Thân gửi / tên / ngày" mờ đi, phong bì hết lắc lư
    outs.forEach((el) => A(el, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-10px)" }], { duration: ms(0.4), easing: "cubic-bezier(.55,.085,.68,.53)" }));
    if (stg) {
      const cur = getComputedStyle(stg).transform;
      stg.style.animation = "none";
      A(stg, [{ transform: cur === "none" ? "translateY(0) rotate(0deg)" : cur }, { transform: "translateY(0) rotate(0deg)" }], { duration: ms(0.5), easing: EASE_O2 });
    }
    // 0.7s → 3.35s: lá thư trượt lên, phóng to dần rồi phủ kín màn hình
    const L = 3.35;
    A(letter, [
      { offset: 0, transform: "translateY(0%) scale(1)" },
      { offset: 0.7 / L, transform: "translateY(0%) scale(1)", easing: EASE_IO3 },
      { offset: 1.7 / L, transform: "translateY(-62%) scale(1)" },
      { offset: 1.75 / L, transform: "translateY(-62%) scale(1)", easing: EASE_O2 },
      { offset: 2.35 / L, transform: "translateY(-30%) scale(1.08)" },
      { offset: 2.45 / L, transform: "translateY(-30%) scale(1.08)", easing: EASE_I2 },
      { offset: 1, transform: "translateY(-30%) scale(3.4)" },
    ], { duration: ms(L) });
    timers.current.push(setTimeout(() => { if (letter) letter.style.zIndex = "3"; }, ms(1.7)));
    // 1.7s → 2.5s: phong bì rơi xuống và mờ đi
    envs.forEach((env) => A(env, [
      { offset: 0, opacity: 1, transform: "translateY(0%) rotate(0deg)" },
      { offset: 1.7 / 2.5, opacity: 1, transform: "translateY(0%) rotate(0deg)", easing: EASE_I2 },
      { offset: 1, opacity: 0, transform: "translateY(40%) rotate(-4deg)" },
    ], { duration: ms(2.5) }));
    // 2.95s → 3.4s: cả màn mở thiệp mờ đi
    A(gate, [
      { offset: 0, opacity: 1 },
      { offset: 2.95 / 3.4, opacity: 1, easing: "cubic-bezier(.25,.46,.45,.94)" },
      { offset: 1, opacity: 0 },
    ], { duration: ms(3.4) });
    timers.current.push(setTimeout(() => setArmed(true), ms(2.4)));
    let done = false;
    const end = () => { if (!done) { done = true; finishGate(); } };
    Promise.allSettled(anims.map((a) => a.finished)).then(end);
    timers.current.push(setTimeout(end, ms(5)));
  };

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const shootHeart = () => {
    setHearts((n) => {
      const v = n + 1;
      try { localStorage.setItem(heartKey, String(v)); } catch { /* bỏ qua */ }
      return v;
    });
    if (reduced()) return;
    const add = Array.from({ length: 6 }, () => ({
      key: ++keyRef.current,
      x: Math.round(60 * Math.random() - 30),
      d: Math.round(900 + 700 * Math.random()),
      s: +(0.7 + 0.7 * Math.random()).toFixed(2),
    }));
    setBurst((b) => [...b.slice(-18), ...add]);
  };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = text.trim();
    if (msg.length < 3) { setToast(T.wishShort); timers.current.push(setTimeout(() => setToast(""), 2600)); return; }
    if (guest.trim().length < 1) { setAskName(true); return; }
    if (await sendWishApi(guest.trim(), msg)) {
      setBubbles((b) => [...b, { key: ++keyRef.current, name: guest.trim(), text: msg, me: true }]);
      setText("");
      setAskName(false);
    }
  };

  const copyNo = (v: string) => {
    navigator.clipboard?.writeText(v).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  };
  const scrollToGift = () => root.current?.querySelector('[data-sec="gift"]')?.scrollIntoView({ behavior: "smooth", block: "start" });

  const s = left === null ? null : Math.floor(left / 1000);
  const cd = s === null ? ["--", "--", "--", "--"] : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad);
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const giftLabel = (side: "groom" | "bride") => (W.gifts.length > 1 ? (side === "groom" ? "Nhà trai" : "Nhà gái") : T.giftOne);
  const hasBar = on("wishes") || on("rsvp") || W.gifts.length > 0;
  const RING = 2 * Math.PI * 26;
  const vars = { "--wine": th.primary, "--wine-d": th.deep, "--tx-accent": th.primary, "--ib-accent": th.primary, "--paper": `url("${IMG.paper}")` } as React.CSSProperties;

  // lịch tháng
  const calFirst = par ? (new Date(Date.UTC(par.y, par.m - 1, 1)).getUTCDay() + 6) % 7 : 0;
  const calTotal = par ? new Date(Date.UTC(par.y, par.m, 0)).getUTCDate() : 0;
  const calCells = par ? Math.ceil((calFirst + calTotal) / 7) * 7 : 0;

  const cerCard = (title: string, time: string, place: string, lunar: string, dateParts: NonNullable<typeof cer>) => (
    <article className="ndl-cer" key={title}>
      <h3>{title}</h3>
      {time && <p className="ndl-cer-time">{time}</p>}
      <div className="ndl-cer-date">
        <span>{capVi(dateParts.weekday)}</span><b>{dateParts.day}</b>
        <span>Tháng {dateParts.m} · {dateParts.y}</span>
      </div>
      {lunar && <p className="ndl-cer-lunar">{paren(lunar)}</p>}
      {place && <p className="ndl-cer-venue"><b>{place}</b></p>}
    </article>
  );

  return (
    <div className={`nd ${fVibes.variable} ${fCormorant.variable} ${fBvp.variable}`}>
      <style>{CORE_CSS + EXTRA_CSS + HOLY_CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      <div className="nds-shell" style={{ ["--tbg" as string]: "#EFE3C8" }}>
        <div className="nds-backdrop" aria-hidden>{HERO && <img src={HERO} alt="" />}</div>
        <aside className="nds-aside" aria-hidden>
          <span className="nds-kicker">Thiệp mời cưới</span>
          <span className="nds-names">{W.groom.short} &amp; {W.bride.short}</span>
          <span className="nds-date">{dateTxt}</span>
          <span className="nds-scroll">Cuộn để xem thiệp</span>
        </aside>

        <div className="nds-card">
          <div ref={root} onClick={autoScroll} className={`ndt-root ndc-root ${hasBar ? "ndc-withBar" : ""}`} style={vars}>

            {/* MÀN MỞ THIỆP: THÁO NƠ */}
            {stage !== "open" && (
              <section ref={gateRef} className={`ndl-gate ndc-gate ${stage === "leaving" ? "is-leaving" : ""}`} aria-label="Màn mở thiệp">
                <p className="ndc-gTo ndc-gOut">{T.gateTo} <b>{T.gateGuest}</b></p>
                <button type="button" className="ndl-art ndc-open" aria-label={T.gateLabel} disabled={stage !== "closed"} onClick={openGate}>
                  <span className="ndl-pulse" aria-hidden><i /><i /></span>
                  <span className="ndc-stage">
                    <span className="ndc-letter" aria-hidden>
                      <Art src={IMG.rings} className="ndc-letterRings" />
                      <span className="ndc-letterNames">{W.groom.short}<em>&amp;</em>{W.bride.short}</span>
                    </span>
                    <Art src={IMG.env} className="ndc-env" />
                    <Art src={IMG.env} className="ndc-env ndc-envFront" />
                  </span>
                </button>
                <span className="ndl-hint" aria-hidden><span className="ndc-gOut">{T.gateHint}</span></span>
                <p className="ndc-gNames ndc-gOut">{W.groom.short} <em>&amp;</em> {W.bride.short}</p>
                <p className="ndc-gDate ndc-gOut">{dateTxt}</p>
              </section>
            )}

            {/* ẢNH BÌA */}
            <section className="ndc-cover">
              {MUSIC && (
                <button type="button" className={`ndl-music ${playing ? "on" : ""} ndc-music`} aria-pressed={playing} aria-label={playing ? T.musicOff : T.musicOn} onClick={toggleMusic}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />{!playing && <path d="M3 3l18 18" />}
                  </svg>
                </button>
              )}
              <Art src={IMG.corner} className="ndc-coverBow" />
              <p className="ndc-coverK" data-fx="fade-down">{T.saveDate}</p>
              <h1 className="ndc-coverNames">
                <span data-fx="write" data-fx-delay="0.2" data-fx-dur="1.4">{W.groom.short}</span>
                <em data-fx="fade-up" data-fx-delay="1.2">&amp;</em>
                <span data-fx="write" data-fx-delay="1.4" data-fx-dur="1.4">{W.bride.short}</span>
              </h1>
              <div className="ndc-coverRow">
                <div className="ndc-coverFrame" data-fx="fade-up" data-fx-delay="0.4">
                  <Ph src={HERO} pos={posOf(HERO)} className="ndc-coverPh" alt={`${W.groom.short} & ${W.bride.short}`} label="Ảnh bìa" />
                </div>
                <div className="ndc-coverSide" aria-hidden>
                  <div className="ndc-ticker">
                    {[0, 1].map((i) => <span key={i}>{T.ticker} · {W.groom.short} &amp; {W.bride.short} · {dateTxt} · </span>)}
                  </div>
                </div>
              </div>
              <p className="ndc-coverDate" data-fx="write" data-fx-dur="1.6">{dateTxt}</p>
            </section>

            {/* LỜI MỜI */}
            <section data-sec="invite" className="ndc-sec ndc-inv">
              <ArtTitle art="env">
                <p className="ndc-invK" data-fx="write">{T.invKicker}</p>
                <p className="ndc-invG" data-fx="write" data-fx-dur="1.6">{T.guest}</p>
              </ArtTitle>
              <p className="ndc-invT" data-fx="write" data-fx-delay="0.3" data-fx-dur="2.2">{T.invText}</p>
              <blockquote className="hv-verse" data-fx="blur" data-fx-delay="0.6">“{T.verse}”<cite>{T.verseRef}</cite></blockquote>
            </section>

            {/* BÁO TIN VUI: HAI BÊN GIA ĐÌNH + CÔ DÂU CHÚ RỂ */}
            <section data-sec="families couple" className="ndc-sec">
              <ArtTitle art="rings" side="left"><Hdr kicker={T.famKicker}>{T.famTitle}</Hdr></ArtTitle>
              {fams.length > 0 && (
                <div className="ndl-fam" data-fx-stagger="fade-up">
                  {fams.map((f) => (
                    <div className="ndl-fam-side" key={f.title}>
                      <span className="ndl-fam-label">{f.title}</span>
                      {f.parents.filter((x) => x.trim()).map((x) => <b key={x}>{x}</b>)}
                      {f.addr && <small>{f.addr}</small>}
                    </div>
                  ))}
                </div>
              )}
              <div className="ndc-pair">
                {([[W.groom, GROOM, "Chú rể", "ndc-pG", ""], [W.bride, BRIDE, "Cô dâu", "ndc-pB", "0.2"]] as const).map(([p, src, who, cls, delay]) => (
                  <figure key={who} className={`ndc-person ${cls}`} data-fx="clip-left" data-fx-delay={delay || undefined}>
                    <div className="ndc-arch"><Ph src={src} pos={posOf(src)} className="ndc-archPh" alt={who} label={who} /></div>
                    <figcaption>
                      <small data-fx="write">{p.role || who}</small>
                      <b data-fx="write" data-fx-delay="0.3">{p.full || p.short}</b>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>

            {/* THÔNG TIN LỄ CƯỚI */}
            {showCeremony && cer && (
              <section className="ndc-sec ndc-tint">
                <ArtTitle art="env" side="left"><Hdr kicker={T.cerKicker}>{T.cerTitle}</Hdr></ArtTitle>
                <div className="ndl-cers" data-fx-stagger="fade-up">
                  {cerCard(W.ceremony.label, W.ceremony.time, W.ceremony.place, W.ceremony.lunar, cer)}
                </div>
              </section>
            )}

            {/* LỊCH THÁNG + ĐẾM NGƯỢC */}
            {par && (
              <section data-sec="calendar countdown" className="ndc-sec">
                <ArtTitle art="rings"><Hdr kicker={T.calKicker}>{T.calTitle}</Hdr></ArtTitle>
                <div className="ndl-cal" data-fx="fade-up" data-sec="calendar">
                  <div className="ndl-cal-head"><b>Tháng {par.m}</b><span>{par.y}</span></div>
                  <div className="ndl-cal-grid" role="grid" aria-label={`Lịch tháng ${par.m} năm ${par.y}, ngày cưới ${par.day}`}>
                    {T.week.map((w) => <span key={w} className="ndl-cal-wd">{w}</span>)}
                    {Array.from({ length: calCells }, (_, i) => {
                      const n = i - calFirst + 1;
                      const ok = n >= 1 && n <= calTotal;
                      const isDay = ok && n === par.day;
                      return (
                        <span key={i} className={`ndl-cal-d ${isDay ? "on" : ""}`}>
                          {ok ? n : ""}
                          {isDay && <span className="ndc-calMark" aria-hidden />}
                        </span>
                      );
                    })}
                  </div>
                </div>
                {on("countdown") && (
                  <div className="ndl-cd ndc-cd" role="timer" aria-label="Đếm ngược đến ngày cưới" data-fx-stagger="fade-up" suppressHydrationWarning>
                    {cd.map((v, i) => <div key={i}><b suppressHydrationWarning>{v}</b><span>{T.days[i]}</span></div>)}
                  </div>
                )}
              </section>
            )}

            {/* ALBUM */}
            {on("album") && ALBUM.length > 0 && (
              <section data-sec="album" className="ndc-sec ndc-tint">
                <div className="ndc-mag">
                  <div className="ndc-magHead" data-fx="write" data-fx-dur="2">
                    <h2>{T.albumTitle[0]}<br />{T.albumTitle[1]}</h2>
                    <p>{T.albumSub[0]}<br />{T.albumSub[1]}</p>
                  </div>
                  {MAG.map((u, i) => (
                    <figure key={`${u}-${i}`} className={`ndc-magIt ndc-a${i + 1}`} data-fx="clip-left" data-fx-dur="1.1" data-fx-delay={i * 0.12}>
                      <span className="ndc-magNo">{pad(i + 1)}</span>
                      <button type="button" aria-label={`Xem ảnh ${i + 1}`} onClick={() => openLb(i)}>
                        <Ph src={u} pos={posOf(u)} className="ndc-magPh" />
                      </button>
                    </figure>
                  ))}
                  <p className="ndc-magNote" data-fx="write" data-fx-dur="1.8">{T.albumNote[0]}<br />{T.albumNote[1]}</p>
                  <button type="button" className="ndc-magMore" onClick={() => openLb(0)}>{T.albumMore} <span aria-hidden>→</span></button>
                </div>
                {KEEP && (
                  <div className="ndc-keepWrap" data-fx="fade-up">
                    <div className="ndc-keep">
                      <Art src={IMG.frame} className="ndc-keepArt" />
                      <p className="ndc-keepNote" aria-hidden><span>{T.saveDate}</span><b>{dateTxt}</b></p>
                        <div className="ndc-keepPhoto"><Ph src={KEEP} pos={posOf(KEEP)} className="ndc-keepPh" /></div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ĐƯỜNG ĐẾN TIỆC CƯỚI */}
            {on("map") && par && (W.party.place || W.party.address) && (
              <section data-sec="map" className="ndc-sec">
                <ArtTitle art="env"><Hdr kicker={T.mapKicker}>{T.mapTitle}</Hdr></ArtTitle>
                <div className="ndl-venue" data-fx="fade-up" data-sec="map">
                  {W.party.place && <h3>{W.party.place}</h3>}
                  {W.party.address && <p>{W.party.address}</p>}
                  <p className="ndl-venue-when">{[T.party, W.party.time, dateTxt].filter(Boolean).join(" · ")}</p>
                  <div className="ndl-map ndl-ph">
                    {W.party.mapEmbed && <iframe src={W.party.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" title="Bản đồ địa điểm tiệc cưới" />}
                  </div>
                  <div className="ndl-btns">
                    {W.party.googleUrl && <a className="ndl-btn" href={W.party.googleUrl} target="_blank" rel="noopener noreferrer">Google Map</a>}
                    {W.party.appleUrl && <a className="ndl-btn ndl-ghost" href={W.party.appleUrl} target="_blank" rel="noopener noreferrer">Apple Map</a>}
                  </div>
                  {W.party.calendarUrl && (
                    <div className="ndl-btns" style={{ gridTemplateColumns: "1fr" }}>
                      <a className="ndl-btn ndl-ghost" href={W.party.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section data-sec="program" className="ndc-sec ndc-tint">
                <Hdr kicker={T.progKicker}>{T.progTitle}</Hdr>
                <ol className="ndl-prog ndc-prog" data-fx-stagger="fade-up" data-sec="program">
                  {W.schedule.map((x, i) => (
                    <li key={`${x.t}-${i}`}>
                      <time>{x.t}</time>
                      <i aria-hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="14" r="6" /><circle cx="15" cy="14" r="6" /><path d="M12 1v6M10 3h4" /></svg></i>
                      <div><b>{x.n}</b></div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* HỒI ÂM */}
            {on("rsvp") && (
              <section data-sec="rsvp" className="ndc-sec">
                <ArtTitle art="rings" side="left"><Hdr kicker={T.rsvpKicker}>{T.rsvpTitle}</Hdr></ArtTitle>
                <div className="ndc-form" data-fx="fade-up">
                  <Art src={IMG.corner} className="ndc-formBow" />
                  <span className="ndc-formSeal" aria-hidden />
                  <p className="ndc-formLead">{T.rsvpLead}</p>
                  <RsvpForm />
                </div>
              </section>
            )}

            {/* HỘP MỪNG CƯỚI */}
            {on("gifts") && W.gifts.length > 0 && (
              <section data-sec="gift" className="ndc-sec ndc-tint">
                <Hdr kicker={T.giftKicker}>{T.giftTitle}</Hdr>
                <div className={`ndc-envs ${W.gifts.length > 1 ? "ndc-envsPair" : ""}`} data-fx="zoom">
                  <span className="ndc-spark" aria-hidden>✦</span>
                  <span className="ndc-spark ndc-spark2" aria-hidden>✦</span>
                  {W.gifts.slice(0, 2).map((g, i) => (
                    <button key={g.side + i} type="button" className={`ndc-envBtn ${i % 2 ? "ndc-envB" : "ndc-envA"}`} aria-label={`Mở mã QR ${giftLabel(g.side).toLowerCase()}`} onClick={() => { setGiftIdx(i); setSheet("gift"); }}>
                      <Art src={IMG.lixi} fallback={IMG.lixiDraft} className="ndc-envImg" />
                      <span className="ndc-envLabel">{giftLabel(g.side)}</span>
                    </button>
                  ))}
                </div>
                <p className="ndc-envHint">{T.giftHint}</p>
              </section>
            )}

            {/* CẢM ƠN */}
            <section className="ndl-fin ndc-fin" data-sec="finale">
              <Ph src={FIN} pos={posOf(FIN)} className="ndl-fin-ph" />
              <div className="ndl-fin-ov" aria-hidden />
              <div className="ndl-fin-in">
                <p className="ndc-finK" data-fx="write" data-fx-dur="1.6">{T.finK}</p>
                <p className="ndc-finNote">{W.closing || T.finNote}</p>
                <p className="ndc-finNames"><span>{W.groom.short}</span> &amp; <span>{W.bride.short}</span></p>
              </div>
            </section>

            {/* BÀN TAY CHẠM: RSVP · khung chat lời chúc · bắn tim · mừng cưới */}
            {hasBar && (
              <div ref={barRef} className={`ndb ${open ? "is-on" : ""}`}>
                <div className="ndb-in">
                  <div className="ndb-burst" aria-hidden>
                    {burst.map((b) => (
                      <i key={b.key} style={{ ["--x" as string]: `${b.x}px`, ["--d" as string]: `${b.d}ms`, ["--s" as string]: b.s }} onAnimationEnd={() => setBurst((a) => a.filter((x) => x.key !== b.key))}>♥</i>
                    ))}
                  </div>
                  {card && (
                    <div ref={cardRef} className="ndb-card" role="dialog" aria-label={`Lời chúc của ${card.name}`}>
                      <span className="ndb-card-hearts" aria-hidden><i>♥</i><i>♥</i><i>♥</i></span>
                      <button type="button" className="ndb-card-x" aria-label={T.close} onClick={() => setCard(null)}>×</button>
                      <span className="ndb-card-badge" aria-hidden>♥</span>
                      <p className="ndb-card-msg">{card.text}</p>
                      <p className="ndb-card-from">— {card.name}</p>
                    </div>
                  )}
                  <p className={`ndb-toast ${toast ? "on" : ""} ${askName ? "up" : ""}`} role="status" aria-live="polite">{toast}</p>
                  <form className="ndb-bar" noValidate onSubmit={sendWish}>
                    {askName && (
                      <label className="ndb-name">
                        <span>Tên của bạn</span>
                        <input ref={nameRef} type="text" maxLength={40} value={guest} onChange={(e) => setGuest(e.target.value)} placeholder={T.namePh} autoComplete="name" />
                        <button type="submit" className="ndb-name-ok">Gửi</button>
                      </label>
                    )}
                    {on("rsvp") && <button type="button" className="ndb-rsvp" aria-haspopup="dialog" onClick={() => setSheet("rsvp")}>RSVP</button>}
                    {on("guestbook") && (
                      <span className="ndb-wish">
                        <ul className="ndb-chat" aria-label="Lời chúc của khách">
                          {bubbles.slice(-WRAP).map((b) => (
                            <li key={b.key} className={`ndb-line ${b.me ? "me" : ""}`} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setBubbles((a) => a.filter((x) => x.key !== b.key)); }}>
                              <button type="button" className="ndb-bubble" aria-label={`Đọc lời chúc của ${b.name}`} onClick={() => setCard({ name: b.name, text: b.text })}>
                                <span className="ndb-txt"><b>{b.name}</b> {b.text}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                        <input type="text" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder={T.wishPh} aria-label="Viết lời chúc gửi cô dâu chú rể" enterKeyHint="send" />
                        <button type="submit" aria-label="Gửi lời chúc" disabled={sending || !text.trim()}>
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M3.4 20.4l17.4-7.5c.8-.4.8-1.5 0-1.8L3.4 3.6c-.7-.3-1.4.3-1.2 1L4 11l9 1-9 1-1.8 6.4c-.2.7.5 1.3 1.2 1z" /></svg>
                        </button>
                      </span>
                    )}
                    <button type="button" className="ndb-heart" aria-label={`Bắn tim (đã bắn ${hearts})`} onClick={shootHeart}>
                      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d={HEART} fill="currentColor" /></svg>
                      <b>{hearts > 999 ? "999+" : hearts}</b>
                      <span className="ndb-sr">Bắn tim</span>
                    </button>
                    {W.gifts.length > 0 && on("gifts") && (
                      <button type="button" className="ndb-gift" aria-label="Mừng cưới qua mã QR" aria-haspopup="dialog" onClick={scrollToGift}>
                        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
                          <path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5C10.5 4 7 3.6 6.6 5.6 6.3 7.2 9 7.5 12 7.5zm0 0c1.5-3.5 5-3.9 5.4-1.9.3 1.6-2.4 1.9-5.4 1.9z" />
                        </svg>
                      </button>
                    )}
                  </form>
                </div>
              </div>
            )}

            {/* NÚT NHẠC + NÚT LÊN ĐẦU THIỆP (vòng tiến độ cuộn) */}
            <div className="ndk" style={{ ["--dk-bg" as string]: th.primary, ["--dk-fg" as string]: "#FBF3DF", ["--dk-ring" as string]: "#A8843F", ["--dk-shape" as string]: "50%", ["--dk-border" as string]: "1.5px solid #D8C29A" }}>
              <div className="ndk-in">
                {MUSIC && (
                  <>
                    {hint && !playing && <span className="ndk-hint" aria-hidden>{T.musicHint}</span>}
                    <button type="button" className={`ndk-btn ndk-music ${playing ? "on" : ""}`} aria-pressed={playing} aria-label={playing ? T.musicOff : T.musicOn} onClick={toggleMusic}>
                      <span className="ndk-disc" aria-hidden>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>
                      </span>
                      <span className="ndk-eq" aria-hidden><i /><i /><i /></span>
                      {!playing && <span className="ndk-slash" aria-hidden />}
                    </button>
                  </>
                )}
                <button type="button" className={`ndk-btn ndk-top ${progress > 0.06 && open ? "show" : ""}`} aria-label="Lên đầu thiệp" tabIndex={progress > 0.06 && open ? 0 : -1}
                  onClick={() => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })}>
                  <svg className="ndk-ring" viewBox="0 0 60 60" aria-hidden>
                    <circle cx="30" cy="30" r="26" fill="none" stroke="var(--dk-ring)" strokeOpacity=".25" strokeWidth="2" />
                    <circle cx="30" cy="30" r="26" fill="none" stroke="var(--dk-ring)" strokeWidth="2" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} transform="rotate(-90 30 30)" />
                  </svg>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V6M6 12l6-6 6 6" /></svg>
                </button>
              </div>
            </div>

            {/* HỘP THOẠI KÉO TỪ DƯỚI LÊN */}
            {on("rsvp") && (
              <Sheet open={sheet === "rsvp"} onClose={() => setSheet(null)} title={T.rsvpTitle} label="Xác nhận tham dự">
                <RsvpForm defaultName={guest} />
              </Sheet>
            )}
            {W.gifts.length > 0 && (
              <Sheet open={sheet === "gift"} onClose={() => setSheet(null)} title={gift ? `Mừng cưới · ${giftLabel(gift.side)}` : ""} label="Mã QR mừng cưới">
                {gift && (
                  <div className="ndc-qrCard">
                    <div className="ndc-qr">
                      {gift.qr ? <img src={gift.qr} alt={`Mã QR ${giftLabel(gift.side).toLowerCase()}`} width={176} height={176} style={{ width: 176, height: 176, objectFit: "contain" }} /> : <span className="ndl-gift-empty">{T.noQr}</span>}
                    </div>
                    <dl>
                      <dt>Ngân hàng</dt><dd>{gift.bank || "—"}</dd>
                      <dt>Số tài khoản</dt><dd>{gift.no || "—"}</dd>
                      <dt>Chủ tài khoản</dt><dd>{gift.name ? gift.name.toUpperCase() : "—"}</dd>
                    </dl>
                    <button type="button" className="ndl-btn ndc-copy" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button>
                  </div>
                )}
              </Sheet>
            )}
          </div>
        </div>
      </div>

      {/* LIGHTBOX */}
      {lb !== null && ALBUM.length > 0 && (
        <div
          className="nd-lb" role="dialog" aria-label="Xem ảnh"
          onClick={(e) => {
            if (swiped.current) { swiped.current = false; return; }
            stepLb(e.clientX > window.innerWidth / 2 ? 1 : -1);
          }}
          onTouchStart={(e) => {
            swiped.current = false;
            touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current.x;
            const dy = e.changedTouches[0].clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
              swiped.current = true;
              stepLb(dx < 0 ? 1 : -1);
            }
          }}
        >
          <button type="button" className="x" onClick={(e) => { e.stopPropagation(); setLb(null); }} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); stepLb(-1); }} aria-label="Ảnh trước">‹</button>
          <img key={lb} className={`nd-lb-${lbDir}`} src={ALBUM[lb]} alt="" draggable={false} />
          <button type="button" onClick={(e) => { e.stopPropagation(); stepLb(1); }} aria-label="Ảnh sau">›</button>
          <div className="cnt">{lb + 1} / {ALBUM.length}</div>
        </div>
      )}
    </div>
  );
}