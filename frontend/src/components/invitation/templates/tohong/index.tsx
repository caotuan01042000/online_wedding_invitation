"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Be_Vietnam_Pro, Cormorant_Garamond, Imperial_Script } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toToHong } from "./adapter";
import { useWishes } from "../../shared/useWishes";

/* Font của mẫu gốc (next/font/google, đủ bộ ký tự tiếng Việt) */
const fVibes = Imperial_Script({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-vibes" });
const fCormorant = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-cormorant" });
const fBvp = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-bvp" });

const TZ = "Asia/Ho_Chi_Minh";

/* Ảnh trang trí đặt ở frontend/public/tohong/. Thiếu file nào thì dùng hình CSS giữ chỗ. */
const B = "/tohong/";
const IMG = {
  paper: `${B}giay-kem.webp`, blue: `${B}giay-do.webp`,
  lining: `${B}bi-long.webp`, pocket: `${B}bi-than.webp`, flap: `${B}bi-nap.webp`, seal: `${B}dau-sap.webp`,
  
};

// Mặc định theo mẫu Nơ Đỏ. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#7A1E2C", deep: "#5A1520" };

const T = {
  gateTo: "Thân gửi", gateGuest: "bạn thương mến", gateHint: "Chạm vào dấu sáp để mở", gateLabel: "Mở phong bì thiệp cưới",
  saveDate: "Save the date", ticker: "Chuyện chúng mình",
  invKicker: "Trân trọng kính mời", guest: "Quý khách",
  invText: "Đến chung vui và sẻ chia niềm hạnh phúc cùng gia đình chúng tôi.",
  famKicker: "Gia đình", famTitle: "Báo tin vui",
  cerKicker: "Hôn lễ", cerTitle: "Lễ thành hôn", cerAt: "Tại",
  calKicker: "Ngày chung đôi", calTitle: "Hẹn nhau ngày này",
  days: ["Ngày", "Giờ", "Phút", "Giây"], week: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  albumTitle: ["Những ngày", "có nhau"], albumSub: ["Từng khoảnh khắc,", "đều muốn giữ lại."], albumNote: ["Bên nhau,", "qua những ngày bình thường."], albumMore: "Xem thêm ảnh",
  mapKicker: "Chờ đón bạn", mapTitle: "Tiệc cưới", party: "Tiệc cưới", addCal: "Thêm vào lịch",
  progKicker: "Lịch trình", progTitle: "Một ngày trọn vẹn",
  rsvpKicker: "Hồi âm", rsvpTitle: "Bạn sẽ đến chứ?", rsvpLead: "Sự hiện diện của bạn là món quà ý nghĩa nhất với chúng mình",
  yes: "Chắc chắn rồi ♥", no: "Tiếc quá, mình bận",
  giftKicker: "Mừng cưới", giftTitle: "Hộp mừng cưới", giftHint: "Chạm vào phong bì để mở mã QR", giftOne: "Mừng cưới",
  finK: "Cảm ơn bạn", finNote: "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi",
  wishPh: "Gửi lời chúc...", wishShort: "Lời chúc quá ngắn.", namePh: "Ví dụ: Minh Phạm",
  close: "Đóng", copy: "Sao chép số tài khoản", copied: "Đã sao chép ✓", noQr: "Chưa có ảnh QR",
  musicOn: "Bật nhạc nền", musicOff: "Tắt nhạc nền", musicHint: "Chạm để bật nhạc ♪",
};

const HEART = "M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z";
const WRAP = 15; // số lời chúc tối đa hiện trong khung chat nổi

/* ===== CSS GỐC CỦA MẪU NƠ ĐỎ (đổi tên: style_*→thg-*, lx-*→ndl-*, ib→ndb, dk→ndk, tpl-*→ndt-) ===== */
const CORE_CSS = `
.nds-shell{min-height:100dvh;background:var(--tbg);position:relative}
.nds-aside,.nds-backdrop{display:none}
.nds-card{position:relative}
@media (min-width:640px){.nds-shell{background:#1b1517;padding:40px 0}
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
.ndt-root .tx-side .tx-side-b{font:inherit;font-size:13.5px;font-weight:600;min-height:42px;width:auto;margin:0;padding:0 10px;border-radius:var(--tx-radius,12px);border:1.5px solid color-mix(in srgb,var(--tx-accent,#7A1E2C) 45%,transparent);background:transparent;color:var(--tx-ink,inherit);box-shadow:none;text-transform:none;letter-spacing:normal;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.ndt-root .tx-side .tx-side-b.on{background:var(--tx-accent,#7A1E2C);border-color:var(--tx-accent,#7A1E2C);color:var(--tx-on-accent,#fff)}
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

.ndt-root{--ib-bg:color-mix(in srgb,var(--tx-card,#fff) 82%,transparent);--ib-fg:var(--tx-ink,#2B2226);--ib-line:var(--tx-line,#E6DCCD);--ib-accent:var(--tx-accent,#7A1E2C);--ib-on-accent:var(--tx-on-accent,#fff);--ib-heart:#E0526A;--ib-bubble:#F7D6DC;--ib-bubble-fg:#6E2A34}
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
.ndb-line>.ndb-bubble{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;padding:6px 12px;border-radius:14px 14px 14px 4px;font-size:12.5px;line-height:1.4;overflow-wrap:anywhere;background:color-mix(in srgb,var(--ib-bubble) 62%,transparent);color:var(--ib-bubble-fg);-webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);border:1px solid color-mix(in srgb,#fff 45%,transparent);box-shadow:0 6px 16px -10px rgba(60,25,30,.5)}
.ndb-line>.ndb-bubble:focus-visible{outline:2px solid var(--ib-accent);outline-offset:2px}
.ndb-line b{font-weight:650;margin-right:3px}
.ndb-line b:after{content:":"}
.ndb-line.me>.ndb-bubble{background:color-mix(in srgb,var(--ib-accent) 80%,transparent);color:var(--ib-on-accent)}
@keyframes ndb-float{0%{opacity:0;transform:translateY(16px) scale(.96);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
10%{opacity:1;transform:translateY(0) scale(1);animation-timing-function:cubic-bezier(.35,.4,.55,.9)}
to{opacity:0;transform:translateY(-110px) scale(1)}
}
.ndb-card{position:absolute;left:16px;right:16px;bottom:78px;z-index:3;pointer-events:auto;padding:26px 20px 16px;border-radius:24px;background:radial-gradient(120% 80% at 50% 0,#fff 0,color-mix(in srgb,var(--ib-bubble) 55%,#fff) 100%);border:1.5px solid color-mix(in srgb,var(--ib-heart) 30%,#fff);color:var(--ib-bubble-fg);text-align:center;box-shadow:0 22px 40px -18px rgba(110,42,52,.55),0 0 0 6px color-mix(in srgb,var(--ib-bubble) 45%,transparent);animation:ndb-card-pop .45s cubic-bezier(.3,1.5,.5,1) both}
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

.thg-mag{display:grid;grid-template-columns:1fr 1fr;column-gap:12px;align-items:start}
.thg-magHead{grid-column:1;grid-row:1;padding-top:4px}
.thg-magHead h2{margin:0;font-family:var(--f-vibes),cursive;font-weight:400;font-size:38px;white-space:nowrap;position:relative;z-index:2;line-height:1.08;color:var(--wine);padding:0 .1em .1em}
.thg-magHead p{margin:14px 0 0;font-family:var(--f-cormorant),serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--tx-soft)}
.thg-magIt{position:relative;margin:0}
.thg-magIt>button{all:unset;display:block;width:100%;cursor:zoom-in;overflow:hidden;box-shadow:0 14px 26px -18px rgba(90,21,32,.6)}
.thg-magIt>button:focus-visible{outline:2px solid var(--wine);outline-offset:3px}
.thg-magPh{width:100%;height:100%}
.thg-magNo{display:block;margin:0 0 6px;font-family:var(--f-cormorant),serif;font-size:12px;letter-spacing:2px;color:var(--tx-soft)}
.thg-a1{grid-column:2;grid-row:1/span 2;margin-left:-22%}
.thg-a1 .thg-magNo{text-align:right}
.thg-a1>button{aspect-ratio:3/4.3}
.thg-a2{grid-column:1;grid-row:2/span 2;margin-top:58%;z-index:1}
.thg-a2>button{aspect-ratio:3/4}
.thg-a3{grid-column:2;grid-row:3/span 2;margin-top:34%}
.thg-a3 .thg-magNo{text-align:right}
.thg-a3>button{aspect-ratio:3/4}
.thg-magNote{grid-column:1;grid-row:4;align-self:end;margin:0;padding-bottom:14px;font-family:var(--f-cormorant),serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--tx-soft)}
.thg-magNote:after{content:"";display:block;width:30px;height:1px;margin-top:12px;background:var(--wine)}
.thg-a4{grid-column:1/-1;grid-row:5;margin-top:26px}
.thg-a4>button{aspect-ratio:16/10}
.thg-magMore{all:unset;grid-column:1/-1;grid-row:6;justify-self:center;margin-top:22px;padding:6px 2px;border-bottom:1px solid var(--wine);cursor:pointer;font-family:var(--f-cormorant),serif;font-size:17px;color:var(--wine)}
.thg-magMore span{margin-left:10px}
.thg-magMore:focus-visible{outline:2px solid var(--wine);outline-offset:4px}
.thg-qrCard{text-align:center}
.thg-qr{display:inline-flex;padding:12px;border-radius:16px;background:#fff;border:1px solid var(--rose)}
.thg-qrCard dl{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:18px 0 14px;text-align:left;font-size:13.5px}
.thg-qrCard dt{color:var(--tx-soft)}
.thg-qrCard dd{margin:0;font-weight:600;text-align:right;overflow-wrap:anywhere}
.thg-copy{width:100%}
.thg-withBar .thg-fin .ndl-fin-in{padding-bottom:120px}
.thg-withBar .ndk-in{bottom:calc(76px + env(safe-area-inset-bottom,0px))}
.thg-root{--wine:#7A1E2C;--wine-d:#5A1520;--cream:#FBF5F0;--pale:#F3E3DC;--gold:#9E3B47;--tx-ink:#454B50;--tx-accent:#7A1E2C;--tx-soft:#626A70;--tx-card:#FFFEFB;--tx-line:#E3DAC4;--tx-script:var(--f-vibes),cursive;--tx-serif:var(--f-cormorant),serif;--tx-on-accent:#FBF5F0;--tx-radius:4px;--tx-bg:var(--cream);--tx-gold:var(--gold);--ib-accent:var(--wine);--ib-bubble:#F3E3DC;--ib-bubble-fg:#5A1520;--ib-heart:#7A1E2C;position:relative;max-width:480px;width:100%;margin:0 auto;background:var(--paper) center top/480px repeat,var(--cream);font-family:var(--f-bvp),sans-serif;font-weight:400;color:var(--tx-ink);overflow:clip}
.thg-root .ndl-h h2,.thg-root .ndl-sheet h3,.thg-script{font-family:var(--tx-script);font-weight:400;font-size:52px;line-height:1.3;color:var(--wine)}
.thg-root .ndl-sheet h3{font-size:38px}
.thg-sec{position:relative;padding:56px 26px;text-align:center}
.thg-red{--tx-ink:#FBF5F0;--tx-soft:#F6E4DF;--tx-card:rgba(255,255,255,.08);--tx-line:rgba(248,247,242,.3);--tx-accent:#FBF5F0;--tx-on-accent:#5A1520;background:var(--bluepaper) center/480px repeat,var(--wine);color:#FBF5F0;margin:34px 0}
.thg-red .ndl-h h2,.thg-red .thg-script{color:#FBF5F0}
.thg-root .thg-red .ndl-kick{color:#F6E4DF}
.thg-wave{position:absolute;left:0;width:100%;height:36px;fill:var(--wine);pointer-events:none}
.thg-waveT{bottom:calc(100% - 1px)}.thg-waveB{top:calc(100% - 1px);transform:scaleY(-1)}
.thg-thread{display:block;width:100%;height:110px;fill:none;stroke:var(--gold);stroke-width:1.3;pointer-events:none}
.thg-heart{display:block;margin:0 auto;width:32px;height:32px;fill:var(--wine)}

.thg-gate.ndl-gate{position:relative;touch-action:none;min-height:100dvh;height:auto;padding:40px 24px;background:var(--paper) center/480px,var(--cream)}
.thg-gTo{margin:0 0 56px;font-family:var(--tx-script);font-size:34px;line-height:1.4;color:var(--wine)}
.thg-open{width:min(90%,360px,56svh);perspective:1100px}
.thg-stage{position:relative;display:block;width:100%;aspect-ratio:4/3;filter:drop-shadow(0 20px 22px rgba(90,21,32,.25))}
.thg-layer{position:absolute;inset:0;display:block}
.thg-layer>img{width:100%;height:100%;object-fit:contain;opacity:0}
.thg-layer.has>img{opacity:1}
.thg-layer.has{background:none!important;clip-path:none!important;border:0!important;box-shadow:none!important}
.thg-lining{z-index:1;background:var(--wine)}
.thg-letter{position:absolute;z-index:2;inset:6% 6%;container-type:inline-size;overflow:hidden;background:var(--cream);color:var(--wine);text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.thg-letter>span{position:absolute;inset:2.5cqw;display:flex;flex-direction:column;align-items:center;gap:1.5cqw;padding:3.5cqw 3cqw;border:1px solid var(--gold);font-size:4.2cqw;line-height:1.3}
.thg-letter .thg-heart{width:8cqw;height:8cqw;flex:none}
.thg-letter b{font-family:var(--tx-serif);font-size:6.4cqw;font-weight:500;line-height:1.2;overflow-wrap:anywhere}
.thg-pocket{z-index:3;background:#F1E6DF;clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%)}
.thg-flap{z-index:4;transform-origin:50% 0;background:#FBFAF5;clip-path:polygon(0 0,100% 0,50% 62%)}
.thg-seal{position:absolute;z-index:5;left:39%;top:47%;width:22%;aspect-ratio:1}
.thg-seal .thg-layer{border-radius:50%;background:radial-gradient(circle at 35% 30%,#B23446,#9E3B47 55%,#5A1520);display:flex;align-items:center;justify-content:center}
.thg-seal .thg-heart{fill:#F8EDE6;width:55%;height:55%}
@media (max-height:620px){.thg-gate.ndl-gate{padding:12px}.thg-gTo{margin-bottom:24px;font-size:26px}.thg-gNames{margin-top:12px;font-size:20px}}
.thg-light{position:absolute;z-index:6;inset:-20% -60%;opacity:0;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(151,193,222,.55) 45%,rgba(255,236,186,.8) 52%,rgba(190,170,215,.4) 58%,transparent 68%)}
.thg-gNames{margin:40px 0 0;font-family:var(--tx-serif);font-size:26px;line-height:1.3;color:var(--wine);overflow-wrap:anywhere}
.thg-gDate{margin:6px 0 0;letter-spacing:4px;font-size:13px;color:var(--tx-soft)}

.thg-cover{position:relative;min-height:100svh;padding:64px 24px 24px;overflow:hidden}
.thg-music{color:var(--wine);background:var(--tx-card)!important}
.thg-names{margin:14px 0 24px;font-family:var(--tx-serif);font-weight:400;font-size:clamp(36px,11vw,52px);line-height:1.15;color:var(--wine);overflow-wrap:anywhere}
.thg-names>span{display:block;width:82%}
.thg-names>span:last-child{margin-left:18%;text-align:right}
.thg-names em{display:block;text-align:center;font-family:var(--tx-script);font-size:40px;color:var(--gold)}
.thg-duo{position:relative;display:grid;grid-template-columns:1.35fr 1fr;gap:10px;align-items:end}
.thg-duo .ndl-ph{aspect-ratio:3/4.4;border-radius:12px}
.thg-duo .thg-second{aspect-ratio:3/4;margin-bottom:-28px}
.thg-duo>.thg-over{position:absolute;left:-30px;right:-30px;bottom:6%;width:calc(100% + 60px);height:120px}
.thg-coverDate{margin:52px 0 0;text-align:center;font-family:var(--tx-serif);font-size:28px;letter-spacing:5px;color:var(--wine)}

.thg-invT{margin:0 auto 34px;max-width:310px;line-height:1.85;font-size:15px}
.thg-root .ndl-fam{margin-bottom:34px;overflow-wrap:anywhere}
.thg-pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.thg-pair figure:last-child{margin-top:48px}
.thg-pair .ndl-ph{aspect-ratio:3/4;border-radius:12px;border:1px solid var(--gold);padding:5px}
.thg-pair small{display:block;margin-top:12px;font-size:12px;color:var(--tx-soft)}
.thg-pair b{display:block;font-family:var(--tx-serif);font-weight:500;font-size:22px;color:var(--wine);overflow-wrap:anywhere}
.thg-strip{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:14px}
.thg-strip span{width:42px;height:44px;display:flex;align-items:center;justify-content:center;border:1px solid var(--tx-line);border-radius:8px;color:var(--tx-soft);font-variant-numeric:tabular-nums}
.thg-strip span.on{width:58px;height:76px;flex-direction:column;border-radius:14px;border:0;background:var(--wine);color:#FBF5F0;font-size:21px}
.thg-strip .thg-heart{width:14px;height:14px;fill:#FBF5F0}

.thg-curve{display:block;width:100%;height:auto;overflow:visible;font-family:var(--tx-serif);font-style:italic;font-size:15px;fill:#FBF5F0}
.thg-when{font-family:var(--tx-serif);font-size:26px;line-height:1.5}
.thg-place{margin:10px 0 0;font-weight:600;line-height:1.6;overflow-wrap:anywhere}

.thg-prog{list-style:none;margin:0;padding:0}
.thg-prog li{position:relative;display:flex;min-height:130px;align-items:center}
.thg-prog li:nth-child(2n){justify-content:flex-end}
.thg-prog li>.thg-thread{position:absolute;inset:0;height:100%}
.thg-prog li>div{position:relative;width:44%;overflow-wrap:anywhere}
.thg-prog time{display:block;font-family:var(--tx-serif);font-size:28px;color:var(--wine)}
.thg-prog b{font-weight:500;line-height:1.5}

.thg-mag{display:grid;grid-template-columns:1fr 1fr;column-gap:12px;align-items:start;text-align:left}
.thg-magHead{grid-column:1;grid-row:1}
.thg-magHead h2{margin:0;font-family:var(--tx-script);font-weight:400;font-size:38px;line-height:1.25;color:var(--wine)}
.thg-magHead p,.thg-magNote{font-family:var(--tx-serif);font-style:italic;font-size:17px;line-height:1.5;color:var(--tx-soft)}
.thg-magNote{grid-column:1;grid-row:4;align-self:end}

.thg-form{max-width:380px;margin:0 auto;text-align:left}
.thg-lead{margin:0 0 18px;font-family:var(--tx-serif);font-style:italic;font-size:18px;line-height:1.5}
.thg-gifts{display:flex;gap:14px;justify-content:center}
.thg-gifts button{flex:1;max-width:170px;min-height:110px;border:1px solid var(--gold);outline:5px solid var(--tx-card);outline-offset:-10px;background:var(--pale);font-family:var(--tx-serif);font-size:20px;color:var(--wine-d);touch-action:manipulation;transition:transform .16s cubic-bezier(.23,1,.32,1)}
.thg-gifts button:active{transform:scale(.97)}
.thg-gifts button:focus-visible{outline:2px solid var(--wine);outline-offset:3px}
.thg-fin.ndl-fin{min-height:560px}
.thg-fin .ndl-fin-ov{background:linear-gradient(180deg,var(--cream),transparent 20%,rgba(74,20,28,.72) 62%,rgba(74,20,28,.92))}
.thg-withBar .thg-fin .ndl-fin-in{padding-bottom:120px}
.thg-finNames{margin-top:14px;font-family:var(--tx-serif);font-size:24px;overflow-wrap:anywhere}
.thg-root button,.thg-root a{-webkit-tap-highlight-color:transparent}
.thg-root input,.thg-root textarea{font-size:16px!important}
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
.nd .thg-root em{font-style:normal}
.nd .ndl-map{overflow:hidden}
.nd .ndl-map iframe{display:block;width:100%;height:100%;border:0}
.nd .ndl-ph img{position:relative;z-index:1}
.nd-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(30,10,14,.94)}
.nd-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.nd-lb button{border:0;background:none;padding:8px;color:#fff;font-size:38px;line-height:1;cursor:pointer}
.nd-lb .x{position:absolute;right:12px;top:8px}
.nd-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font:14px Arial,sans-serif}
.nd .ndl-btn.thg-copy{margin-top:4px}
.nd .ndl-gift-empty{display:flex;align-items:center;justify-content:center;width:176px;height:176px;font-size:13px;color:#8A6A66;text-align:center}
.nd .ndb-bar input[type=text]{min-height:0}
.nd .thg-withBar .ndb-wish input{border:0}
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
  draw: { from: { clipPath: "inset(0% 0% 100% 0%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, ease: "linear", dur: 1.4 },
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
function Art({ src, className, fx, dur, style }: { src: string; className?: string; fx?: string; dur?: number; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden draggable={false} decoding="async" className={className} style={style} data-fx={fx} data-fx-dur={dur} onError={() => setBad(true)} />;
}

function Hdr({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <header className="ndl-h" data-fx="write">
      <span className="ndl-kick">{kicker}</span>
      <h2>{children}</h2>
    </header>
  );
}

// Lớp ảnh trang trí: chưa có file thì giữ hình CSS, có ảnh thì ảnh thay thế
function Layer({ src, className, children }: { src: string; className?: string; children?: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  return (
    <span className={`thg-layer ${className ?? ""}${ok ? " has" : ""}`} aria-hidden>
      <img src={src} alt="" draggable={false} ref={(el) => { if (el?.complete && el.naturalWidth) setOk(true); }} onLoad={() => setOk(true)} onError={(e) => { e.currentTarget.style.display = "none"; }} />
      {!ok && children}
    </span>
  );
}

// Sợi chỉ vàng: đoạn nào cũng bắt đầu và kết thúc ở giữa nên nối liền nhau
function Thread({ d = "M50 0C96 22 4 74 50 100", className = "" }: { d?: string; className?: string }) {
  return (
    <svg className={`thg-thread ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" data-fx="draw" aria-hidden>
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const Heart = () => (
  <svg className="thg-heart" viewBox="0 0 24 24" aria-hidden><path d={HEART} /></svg>
);

const Wave = ({ side }: { side: "T" | "B" }) => (
  <svg className={`thg-wave thg-wave${side}`} viewBox="0 0 480 36" preserveAspectRatio="none" aria-hidden><path d="M0 36V22C90 -8 190 40 300 20S440 0 480 10V36Z" /></svg>
);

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

function RsvpForm({ defaultName = "", onSend, sending }: {
  defaultName?: string;
  onSend: (name: string, text: string) => Promise<boolean>;
  sending: boolean;
}) {
  const [f, setF] = useState({ name: defaultName, note: "" });
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const name = f.name.trim();
    const note = f.note.trim();
    if (!name) return setMsg("Vui lòng nhập họ và tên.");
    if (note.length < 3) return setMsg(T.wishShort);
    setMsg("");
    if (await onSend(name, note)) setDone(name);
    else setMsg("Gửi chưa được, bạn thử lại nhé.");
  };

  if (done)
    return (
      <div className="ndl-done" role="status">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={HEART} /></svg>
        <p>Cảm ơn {done}! Hẹn gặp bạn trong ngày vui.</p>
      </div>
    );

  return (
    <form noValidate className="ndl-form" onSubmit={submit}>
      <label>Họ và tên
        <input type="text" maxLength={40} autoComplete="name" placeholder={T.namePh} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      </label>
      <label>Lời nhắn
        <textarea rows={2} maxLength={200} placeholder="Trăm năm hạnh phúc!" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </label>
      <button type="submit" className="ndl-btn ndl-submit" disabled={sending}>
        {sending ? "Đang gửi..." : "Gửi"}
      </button>
      <p className="ndl-msg ndl-err" role="status" aria-live="polite">{msg}</p>
    </form>
  );
}

 


export default function ToHongTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toToHong(data), [data]);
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
  const SIDE = ALBUM[4] ?? ALBUM[1] ?? null;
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
  const heartKey = "to-hong-hearts";

  // khoá cuộn trang khi chưa mở thiệp (giữ đúng cách của mẫu gốc, kể cả ở chế độ preview)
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

  // đo phần CÓ HÌNH của ảnh phong bì (bỏ viền trong suốt) để đặt bản lề nắp và cỡ lá thiệp
  useEffect(() => {
    if (open) return;
    let alive = true;
    // mép trái/trên/phải/dưới của phần có hình, tính theo % khung 4:3
    const measure = (src: string) => new Promise<{ l: number; t: number; r: number; b: number } | null>((done) => {
      const img = new window.Image();
      img.onerror = () => done(null);
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 200;
        c.height = Math.max(1, Math.round((200 * img.naturalHeight) / img.naturalWidth));
        const ctx = c.getContext("2d");
        if (!ctx) return done(null);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        let px: Uint8ClampedArray;
        try { px = ctx.getImageData(0, 0, c.width, c.height).data; } catch { return done(null); /* ảnh khác domain */ }
        let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
        for (let y = 0; y < c.height; y++)
          for (let x = 0; x < c.width; x++)
            if (px[(y * c.width + x) * 4 + 3] > 128) {
              x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1);
            }
        if (x1 <= x0) return done(null);
        const ratio = img.naturalWidth / img.naturalHeight / (4 / 3); // object-fit: contain
        const w = Math.min(1, ratio), h = Math.min(1, 1 / ratio);
        const X = (v: number) => ((1 - w) / 2 + (w * v) / c.width) * 100;
        const Y = (v: number) => ((1 - h) / 2 + (h * v) / c.height) * 100;
        done({ l: X(x0), t: Y(y0), r: X(x1), b: Y(y1) });
      };
      img.src = src;
    });
    Promise.all([measure(IMG.flap), measure(IMG.pocket)]).then(([f, body]) => {
      const gate = gateRef.current;
      if (!alive || !gate) return;
      const flap = gate.querySelector<HTMLElement>(".thg-flap");
      if (flap && f) flap.style.transformOrigin = `50% ${f.t.toFixed(2)}%`;
      const letter = gate.querySelector<HTMLElement>(".thg-letter");
      const box = body ?? f;
      if (!letter || !box) return;
      // lá thiệp nhỏ hơn thân phong bì, chừa lề đều mỗi bên 6% bề rộng thân
      const gx = (box.r - box.l) * 0.06, gy = (box.b - box.t) * 0.06;
      const top = body && f ? f.t : box.t;
      letter.style.inset = `${(top + gy).toFixed(2)}% ${(100 - box.r + gx).toFixed(2)}% ${(100 - box.b + gy).toFixed(2)}% ${(box.l + gx).toFixed(2)}%`;
    });
    return () => { alive = false; };
  }, [open]);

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

  // Mở phong bì: dấu sáp → nắp lật → thiệp trượt lên → ánh kính màu → vào bìa (tự động)
  const openGate = () => {
    if (stage !== "closed") return;
    // gọi play() ngay trong lúc chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    setStage("leaving");
    const gate = gateRef.current;
    if (!gate || reduced() || typeof Element.prototype.animate !== "function") {
      setArmed(true);
      finishGate();
      return;
    }
    const anims: Animation[] = [];
    const A = (sel: string, kf: Keyframe[], delay: number, duration: number, easing = "cubic-bezier(.23,1,.32,1)") => {
      gate.querySelectorAll(sel).forEach((el) => anims.push(el.animate(kf, { delay, duration, easing, fill: "forwards" })));
    };
    const inOut = "cubic-bezier(.77,0,.175,1)";
    A(".thg-gOut", [{ opacity: 1 }, { opacity: 0 }], 0, 300);
    A(".thg-seal", [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(18px) scale(1.14)" }], 0, 380);
    A(".thg-flap", [{ transform: "rotateX(0deg)" }, { transform: "rotateX(180deg)" }], 220, 850, inOut);
    A(".thg-letter", [{ transform: "none" }, { transform: "translateY(-62%) scale(1.03)" }], 940, 950, inOut);
    A(".thg-stage>.thg-light", [{ opacity: 0, transform: "translateX(-40%)" }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: "translateX(40%)" }], 1200, 1100);
    anims.push(gate.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 2150, duration: 450, easing: "ease", fill: "forwards" }));
    // nắp lật quá nửa thì chui ra sau lá thiệp
    const flap = gate.querySelector<HTMLElement>(".thg-flap");
    timers.current.push(setTimeout(() => { if (flap) flap.style.zIndex = "1"; }, 645));
    timers.current.push(setTimeout(() => setArmed(true), 2150));
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      finishGate();
    };
    Promise.allSettled(anims.map((a) => a.finished)).then(end);
    timers.current.push(setTimeout(end, 3500));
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

  const postWish = async (name: string, msg: string) => {
    if (!(await sendWishApi(name, msg))) return false;
    setGuest(name);
    setBubbles((b) => [...b, { key: ++keyRef.current, name, text: msg, me: true }]);
    return true;
  };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = text.trim();
    if (msg.length < 3) { setToast(T.wishShort); timers.current.push(setTimeout(() => setToast(""), 2600)); return; }
    if (!guest.trim()) { setAskName(true); return; }
    if (await postWish(guest.trim(), msg)) {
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
  const vars = { "--wine": th.primary, "--wine-d": th.deep, "--tx-accent": th.primary, "--ib-accent": th.primary, "--paper": `url("${IMG.paper}")`, "--bluepaper": `url("${IMG.blue}")` } as React.CSSProperties;

  // dải 5 ngày quanh ngày cưới
  const strip = cer ? [-2, -1, 0, 1, 2].map((k) => new Date(Date.UTC(cer.y, cer.m - 1, cer.day + k)).getUTCDate()) : [];

  return (
    <div className={`nd ${fVibes.variable} ${fCormorant.variable} ${fBvp.variable}`}>
      <style>{CORE_CSS + EXTRA_CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      <div className="nds-shell" style={{ ["--tbg" as string]: "#F3E3DC" }}>
        <div className="nds-backdrop" aria-hidden>{HERO && <img src={HERO} alt="" />}</div>
        <aside className="nds-aside" aria-hidden>
          <span className="nds-kicker">Thiệp báo hỷ</span>
          <span className="nds-names">{W.groom.short} &amp; {W.bride.short}</span>
          <span className="nds-date">{dateTxt}</span>
          <span className="nds-scroll">Cuộn để xem thiệp</span>
        </aside>

        <div className="nds-card">
          <div ref={root} className={`ndt-root thg-root ${hasBar ? "thg-withBar" : ""}`} style={vars}>

            {/* 1. PHONG BÌ: trang bị khoá cuộn tới khi mở xong */}
            {stage !== "open" && (
              <section ref={gateRef} className="ndl-gate thg-gate" aria-label="Màn mở thiệp">
                <p className="thg-gTo thg-gOut">{T.gateTo} {T.gateGuest}</p>
                <button type="button" className="ndl-art thg-open" aria-label={T.gateLabel} disabled={stage !== "closed"} onClick={openGate}>
                  <span className="thg-stage">
                    <Layer src={IMG.lining} className="thg-lining" />
                    <span className="thg-letter" aria-hidden><span><Heart /><b>{W.groom.short} &amp; {W.bride.short}</b>{dateTxt}</span></span>
                    <Layer src={IMG.pocket} className="thg-pocket" />
                    <Layer src={IMG.flap} className="thg-flap" />
                    <span className="thg-seal"><Layer src={IMG.seal}><Heart /></Layer></span>
                    <span className="thg-light" aria-hidden />
                  </span>
                </button>
                <span className="ndl-hint thg-gOut" aria-hidden>{T.gateHint}</span>
                <p className="thg-gNames thg-gOut">{W.groom.short} &amp; {W.bride.short}</p>
                <p className="thg-gDate thg-gOut">{dateTxt}</p>
              </section>
            )}

            {/* 2. BÌA */}
            <section className="thg-cover">
              {MUSIC && (
                <button type="button" className={`ndl-music ${playing ? "on" : ""} thg-music`} aria-pressed={playing} aria-label={playing ? T.musicOff : T.musicOn} onClick={toggleMusic}>♪</button>
              )}
              <div data-fx="fade-down"><Heart /></div>
              <h1 className="thg-names">
                <span data-fx="write" data-fx-delay="0.2">{W.groom.short}</span>
                <em data-fx="fade-up" data-fx-delay="0.9">&amp;</em>
                <span data-fx="write" data-fx-delay="1.1">{W.bride.short}</span>
              </h1>
              <div className="thg-duo">
                <div data-fx="zoom-out" data-fx-delay="0.3"><Ph src={HERO} pos={posOf(HERO)} alt={`${W.groom.short} & ${W.bride.short}`} label="Ảnh bìa" /></div>
                <div data-fx="fade-up" data-fx-delay="0.6"><Ph src={SIDE} pos={posOf(SIDE)} className="thg-second" label="Ảnh cưới" /></div>
                <Thread className="thg-over" d="M0 20C30 110 62 -10 100 70" />
              </div>
              <p className="thg-coverDate" data-fx="write">{dateTxt}</p>
              <Thread />
            </section>

            {/* 3. LỜI MỜI + HAI GIA ĐÌNH + NGÀY */}
            <section data-sec="invite families couple" className="thg-sec">
              <Hdr kicker={T.invKicker}>{T.guest}</Hdr>
              <p className="thg-invT">{T.invText}</p>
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
              <div className="thg-pair">
                {([[W.groom, GROOM, "Chú rể"], [W.bride, BRIDE, "Cô dâu"]] as const).map(([p, src, who]) => (
                  <figure key={who} data-fx="fade-up">
                    <Ph src={src} pos={posOf(src)} alt={who} label={who} />
                    <figcaption><small>{p.role || who}</small><b>{p.full || p.short}</b></figcaption>
                  </figure>
                ))}
              </div>
              {cer && (
                <div data-fx="fade-up">
                  <Thread />
                  <p className="thg-script">Tháng {cer.m}, {cer.y}</p>
                  <div className="thg-strip" role="img" aria-label={`Ngày cưới ${dots(cer)}`}>
                    {strip.map((n, i) => <span key={i} className={i === 2 ? "on" : ""}>{i === 2 && <Heart />}{n}</span>)}
                  </div>
                </div>
              )}
            </section>

            {/* 4. THÁNH LỄ */}
            {showCeremony && cer && (
              <section data-sec="ceremony" className="thg-sec thg-red">
                <Wave side="T" />
                <svg className="thg-curve" viewBox="0 0 420 70" role="img" aria-label="Yêu là nhìn nhau bằng cả trái tim">
                  <path id="th-curve" d="M5 55C110 0 300 0 415 55" fill="none" />
                  <text textAnchor="middle"><textPath href="#th-curve" startOffset="50%">Yêu là nhìn nhau bằng cả trái tim</textPath></text>
                </svg>
                <Hdr kicker={T.cerKicker}>{T.cerTitle}</Hdr>
                <div data-fx="fade-up">
                  <p className="thg-when">{W.ceremony.time && <>{W.ceremony.time}<br /></>}{capVi(cer.weekday)}, {dots(cer)}</p>
                  {W.ceremony.lunar && <p>{paren(W.ceremony.lunar)}</p>}
                  {W.ceremony.place && <p className="thg-place">{W.ceremony.place}</p>}
                  {on("map") && W.ceremony.mapEmbed && (
                    <div className="ndl-map ndl-ph"><iframe src={W.ceremony.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Bản đồ nơi làm lễ" /></div>
                  )}
                  <div className="ndl-btns">
                    {W.ceremony.googleUrl && <a className="ndl-btn" href={W.ceremony.googleUrl} target="_blank" rel="noopener noreferrer">Chỉ đường</a>}
                    {W.ceremony.calendarUrl && <a className="ndl-btn ndl-ghost" href={W.ceremony.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a>}
                  </div>
                </div>
                <Wave side="B" />
              </section>
            )}

            {/* 5. LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section data-sec="program" className="thg-sec">
                <Hdr kicker={T.progKicker}>{T.progTitle}</Hdr>
                <ol className="thg-prog">
                  {W.schedule.map((x, i) => (
                    <li key={`${x.t}-${i}`}>
                      <Thread d={i % 2 ? "M50 0C50 24 12 20 12 50S50 76 50 100" : "M50 0C50 24 88 20 88 50S50 76 50 100"} />
                      <div data-fx="fade-up"><time>{x.t}</time><b>{x.n}</b></div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 6. TIỆC CƯỚI + ĐẾM NGƯỢC */}
            {par && (
              <section data-sec="party countdown" className="thg-sec">
                <Hdr kicker={T.mapKicker}>{T.mapTitle}</Hdr>
                <p className="thg-when">{[W.party.time, capVi(par.weekday), dateTxt].filter(Boolean).join(", ")}</p>
                {on("countdown") && (
                  <div className="ndl-cd" role="timer" aria-label="Đếm ngược đến ngày cưới">
                    {cd.map((v, i) => <div key={i}><b suppressHydrationWarning>{v}</b><span>{T.days[i]}</span></div>)}
                  </div>
                )}
                {on("map") && (W.party.place || W.party.address) && (
                  <div className="ndl-venue" data-fx="fade-up" data-sec="map" style={{ marginTop: 28 }}>
                    {W.party.place && <h3>{W.party.place}</h3>}
                    {W.party.address && <p>{W.party.address}</p>}
                    {W.party.mapEmbed && (
                      <div className="ndl-map ndl-ph"><iframe src={W.party.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" title="Bản đồ địa điểm tiệc cưới" /></div>
                    )}
                    <div className="ndl-btns">
                      {W.party.googleUrl && <a className="ndl-btn" href={W.party.googleUrl} target="_blank" rel="noopener noreferrer">Google Map</a>}
                      {W.party.appleUrl && <a className="ndl-btn ndl-ghost" href={W.party.appleUrl} target="_blank" rel="noopener noreferrer">Apple Map</a>}
                    </div>
                  </div>
                )}
                {W.party.calendarUrl && (
                  <div className="ndl-btns" style={{ gridTemplateColumns: "1fr" }}>
                    <a className="ndl-btn ndl-ghost" href={W.party.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a>
                  </div>
                )}
              </section>
            )}

            {/* 7. ALBUM */}
            {on("album") && ALBUM.length > 0 && (
              <section data-sec="album" className="thg-sec">
                <div className="thg-mag">
                  <div className="thg-magHead" data-fx="write">
                    <h2>{T.albumTitle[0]}<br />{T.albumTitle[1]}</h2>
                    <p>{T.albumSub[0]}<br />{T.albumSub[1]}</p>
                  </div>
                  {MAG.map((u, i) => (
                    <figure key={`${u}-${i}`} className={`thg-magIt thg-a${i + 1}`} data-fx="fade-up" data-fx-delay={i * 0.06}>
                      <span className="thg-magNo" aria-hidden />
                      <button type="button" aria-label={`Xem ảnh ${i + 1}`} onClick={() => openLb(i)}><Ph src={u} pos={posOf(u)} className="thg-magPh" /></button>
                    </figure>
                  ))}
                  <p className="thg-magNote">{T.albumNote[0]}<br />{T.albumNote[1]}</p>
                  <button type="button" className="thg-magMore" onClick={() => openLb(0)}>{T.albumMore}</button>
                </div>
              </section>
            )}

            {/* 8. HỒI ÂM */}
            {/* {on("rsvp") && (
              <section data-sec="rsvp" className="thg-sec thg-red">
                <Wave side="T" />
                <Hdr kicker={T.rsvpKicker}>{T.rsvpTitle}</Hdr>
                <p className="thg-lead">{T.rsvpLead}</p>
                <div className="thg-form" data-fx="fade-up"><RsvpForm onSend={postWish} sending={sending} /></div>
                <Wave side="B" />
              </section>
            )} */}

            {/* MỪNG CƯỚI */}
            {on("gifts") && W.gifts.length > 0 && (
              <section data-sec="gift" className="thg-sec">
                <Hdr kicker={T.giftKicker}>{T.giftTitle}</Hdr>
                <div className="thg-gifts" data-fx="fade-up">
                  {W.gifts.slice(0, 2).map((g, i) => (
                    <button key={g.side + i} type="button" aria-label={`Mở mã QR ${giftLabel(g.side).toLowerCase()}`} onClick={() => { setGiftIdx(i); setSheet("gift"); }}>{giftLabel(g.side)}</button>
                  ))}
                </div>
              </section>
            )}

            {/* 9. CẢM ƠN */}
            <Thread d="M50 0C90 30 10 60 50 100" />
            <Heart />
            <section className="ndl-fin thg-fin" data-sec="finale">
              <Ph src={FIN} pos={posOf(FIN)} className="ndl-fin-ph" />
              <div className="ndl-fin-ov" aria-hidden />
              <div className="ndl-fin-in">
                <p className="thg-script" style={{ color: "#FBF5F0" }} data-fx="write">{T.finK}</p>
                <p>{W.closing || T.finNote}</p>
                <p className="thg-finNames">{W.groom.short} &amp; {W.bride.short}</p>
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
            <div className="ndk" style={{ ["--dk-bg" as string]: th.primary, ["--dk-fg" as string]: "#FFF4E8", ["--dk-ring" as string]: "#B8935A", ["--dk-shape" as string]: "50%", ["--dk-border" as string]: "1.5px solid #E9CFC6" }}>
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
                <RsvpForm defaultName={guest} onSend={postWish} sending={sending} />
              </Sheet>
            )}
            {W.gifts.length > 0 && (
              <Sheet open={sheet === "gift"} onClose={() => setSheet(null)} title={gift ? `Mừng cưới · ${giftLabel(gift.side)}` : ""} label="Mã QR mừng cưới">
                {gift && (
                  <div className="thg-qrCard">
                    <div className="thg-qr">
                      {gift.qr ? <img src={gift.qr} alt={`Mã QR ${giftLabel(gift.side).toLowerCase()}`} width={176} height={176} style={{ width: 176, height: 176, objectFit: "contain" }} /> : <span className="ndl-gift-empty">{T.noQr}</span>}
                    </div>
                    <dl>
                      <dt>Ngân hàng</dt><dd>{gift.bank || "—"}</dd>
                      <dt>Số tài khoản</dt><dd>{gift.no || "—"}</dd>
                      <dt>Chủ tài khoản</dt><dd>{gift.name ? gift.name.toUpperCase() : "—"}</dd>
                    </dl>
                    <button type="button" className="ndl-btn thg-copy" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button>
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