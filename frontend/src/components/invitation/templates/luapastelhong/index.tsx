"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Cormorant_Garamond, Pinyon_Script, Taviraj } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toLuaPastelHong } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { smoothScrollTo } from "@/utils/smoothScroll";

/* Font dự phòng (khi chưa copy font gốc vào public/luapastelhong/font). Có đủ bộ ký tự tiếng Việt. */
const body = Taviraj({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--f-psp-body" });
const script = Pinyon_Script({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-psp-script" });
const edit = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["300", "400", "500"], variable: "--f-psp-edit" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH + FONT TRANG TRÍ (đặt trong frontend/public/luapastelhong/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   images/silk.webp, silk-dark.webp, paper.webp : nền lụa hồng / lụa nâu / giấy
   images/calla-white.webp, calla-pair.webp, calla-tassel.webp : hoa calla trang trí
   images/the-wedding-of.webp : chữ "the wedding of"      images/castle.webp : lâu đài viền dưới
   images/envelope-back.webp, envelope-front.webp, tag.webp : phong bì + thẻ ngày
   images/icon-camera|rings|dinner|bouquet.webp : icon lịch trình
   images/giftbox.webp : hộp quà mừng cưới      images/clock.webp : đồng hồ đếm ngược (tuỳ chọn)
   font/Navisha.woff2 (chữ viết tay), EditorialNew-UltraLight.woff2, Taviraj-Regular.woff2, Taviraj-Bold.woff2
   Ảnh bìa: kind "cover". Ảnh chính: "hero". Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/luapastelhong/";
const IMG = {
  silk: `${B}images/silk.webp`, silkDark: `${B}images/silk-dark.webp`, paper: `${B}images/paper.webp`,
  calla: `${B}images/calla-white.webp`, callaPair: `${B}images/calla-pair.webp`, callaTassel: `${B}images/calla-tassel.webp`,
  weddingOf: `${B}images/the-wedding-of.webp`, castle: `${B}images/castle.webp`,
  envBack: `${B}images/envelope-back.webp`, envFront: `${B}images/envelope-front.webp`, tag: `${B}images/tag.webp`,
  clock: `${B}images/clock.webp`, gift: `${B}images/giftbox.webp`,
  tl: [`${B}images/icon-camera.webp`, `${B}images/icon-rings.webp`, `${B}images/icon-dinner.webp`, `${B}images/icon-bouquet.webp`],
};

// Mặc định theo mẫu Lụa Pastel Hồng. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#a86e6e", deep: "#8f5a5c" };

const T = {
  salutation: "Thân mời", guest: "Quý khách", open: "Mở thiệp",
  intro: "Trân trọng kính mời\nđến dự buổi tiệc chung vui cùng\ngia đình chúng tôi",
  mr: "Ông: ", mrs: "Bà: ", directions: "Chỉ đường",
  forever: "Forever", timeline: "Timeline", scheduleTitle: "Chương trình tiệc cưới",
  countdown: "Countdown", cd: ["Days", "Hours", "Minutes", "Seconds"],
  the: "The", album: "Album", whispers: "Whispers", affection: "Affection", twoHearts: "Two hearts", oneLove: "One love",
  rsvpText: "Vui lòng xác nhận sự tham dự của bạn để chúng mình\nchuẩn bị đón tiếp một cách chu đáo nhất.\nTrân trọng cảm ơn!",
  rsvpOpen: "Xác nhận tham dự", rsvpSend: "Gửi xác nhận",
  guestbook: "Sổ lưu bút", wishName: "Tên của bạn", wishText: "Lời chúc của bạn", wishSend: "GỬI LỜI CHÚC", wishSending: "ĐANG GỬI...",
  wishSaved: "Lời chúc của bạn đã được gửi. Cảm ơn bạn!", wishEmpty: "Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc!",
  wishAi: "Gợi ý lời chúc", more: "Xem thêm",
  gifts: "Gửi quà mừng cưới", giftDialog: "Quà cưới", thanks: "Thank you!", close: "Đóng", noQr: "Chưa có ảnh QR", copy: "Sao chép", copied: "Đã chép",
  play: "Phát nhạc", pause: "Tạm dừng nhạc", hint: "Chạm để phát nhạc",
};
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];
const PAGE = 10; // số lời chúc hiện mỗi lần

/* Tim rơi ở màn hình phong bì: vị trí cố định (không random) để tránh lệch SSR */
const FALL = [
  { left: 82.23, color: "#d9a7a4", size: 14.95, sway: 28.05, dur: 9.16, delay: 2.18 },
  { left: 94.32, color: "#a86e6e", size: 22.38, sway: 0.51, dur: 12.47, delay: 1 },
  { left: 92.03, color: "#c9a24a", size: 19.22, sway: -28.06, dur: 10.68, delay: 0.81 },
  { left: 29.11, color: "#d9a7a4", size: 15.74, sway: 29.65, dur: 12.63, delay: 2.44 },
  { left: 90.14, color: "#a86e6e", size: 17.33, sway: -12.89, dur: 12.7, delay: 1.31 },
  { left: 83.46, color: "#ffffff", size: 18.35, sway: -25.83, dur: 12.48, delay: 0.01 },
  { left: 62.02, color: "#a86e6e", size: 15.91, sway: 4.73, dur: 10.87, delay: 0.03 },
  { left: 36.17, color: "#c9a24a", size: 20.11, sway: 23.72, dur: 9.05, delay: 0.9 },
  { left: 48.42, color: "#a86e6e", size: 21.23, sway: 25.64, dur: 12.4, delay: 2.36 },
  { left: 5.17, color: "#c9a24a", size: 12.32, sway: -15.57, dur: 11.91, delay: 0.09 },
  { left: 78.92, color: "#a86e6e", size: 13.41, sway: 5.17, dur: 10.78, delay: 2.36 },
  { left: 28.24, color: "#ffffff", size: 20.33, sway: -11.36, dur: 8.92, delay: 0.05 },
];
const BURST = ["#a86e6e", "#d9a7a4", "#c9a24a", "#ffffff"];
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const LINE = "#ae9273"; // viền khung ngày giờ
const ARC = "#bf9594"; // đường cong timeline

/* Đơn vị theo bề rộng thiệp: 1u = 100% bề rộng / 420 (giống mẫu gốc, đo theo ảnh thiết kế 420px) */
const u = (n: number) => `calc(var(--psp-u) * ${n})`;

/* Toàn bộ CSS lấy từ mẫu gốc (psp-*), thêm phần phong bì, hộp thoại, lightbox, nút nhạc. */
const CSS = `
@font-face{font-family:"LuaPastel Navisha";src:url(${B}font/Navisha.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"LuaPastel Editorial New";src:url(${B}font/EditorialNew-UltraLight.woff2) format("woff2");font-weight:100 400;font-style:normal;font-display:swap}
@font-face{font-family:"CamTu Taviraj";src:url(${B}font/Taviraj-Regular.woff2) format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"CamTu Taviraj";src:url(${B}font/Taviraj-Bold.woff2) format("woff2");font-weight:600 700;font-style:normal;font-display:swap}

.psp{--psp-ink:#a86e6e;--psp-ink-deep:#8f5a5c;--psp-ink-raw:168,110,110;--psp-body:"CamTu Taviraj",var(--f-psp-body),"Times New Roman",serif;--psp-script:"LuaPastel Navisha",var(--f-psp-script),"Pinyon Script",cursive;--psp-edit:"LuaPastel Editorial New",var(--f-psp-edit),"Cormorant Garamond",serif;--psp-num:"CoPhuc Hepta Slab",var(--f-psp-body),"Times New Roman",serif;min-height:100vh;background:#3a2826;color:var(--psp-ink);font-family:var(--psp-body);font-variant-numeric:lining-nums;-webkit-text-size-adjust:100%}
.psp *,.psp *:before,.psp *:after{box-sizing:border-box}
.psp :is(h1,h2,h3,p,ol,ul){margin:0;padding:0;list-style:none;font-weight:inherit}
.psp img{display:block;max-width:100%;height:auto}
.psp a{color:inherit;text-decoration:none}
.psp button,.psp input,.psp textarea,.psp select{font:inherit;color:inherit}
.psp button{background:none;border:0;padding:0;cursor:pointer}
.psp :focus-visible{outline:2px solid var(--psp-ink);outline-offset:2px}
.psp-intro :focus-visible{outline-color:#fff}

/* ===== CSS GỐC CỦA MẪU LỤA PASTEL HỒNG ===== */
.psp-root{position:relative;width:100%;max-width:480px;margin:0 auto;overflow-x:clip;background-color:#f5f1ee;container-type:inline-size;--psp-u:calc(100cqw / 420);color:var(--psp-ink);font-family:var(--psp-body);min-height:100vh}
.psp-silk{background:linear-gradient(#ffffff4d,#ffffff4d),#fff url(${IMG.silk}) center / cover no-repeat}
.psp-paper{background:#f8f4f2 url(${IMG.paper}) center top / 100% auto repeat-y}
.psp-cocoa{background:#6e4038 url(${IMG.silkDark}) center / cover no-repeat}
.psp-invite-card{border-radius:calc(var(--psp-u) * 50) 0;background-color:#fffefb;filter:drop-shadow(0 10px 18px rgba(110,64,56,.18))}
.psp-invite-card:before{content:"";position:absolute;inset:calc(var(--psp-u) * 12);border:1px solid #bfa79a;border-radius:calc(var(--psp-u) * 38) 0;pointer-events:none}
.psp-photo{display:block;overflow:hidden}
.psp-photo img{display:block;height:100%;width:100%;object-fit:cover;transition:transform .6s ease}
button.psp-photo{cursor:pointer}
button.psp-photo:hover img{transform:scale(1.04)}
.psp-btn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;border-radius:25px;padding:4px 20px;background-color:var(--psp-ink);color:#fff;font-size:20px;text-transform:uppercase;transition:transform .2s ease,background-color .2s ease}
.psp-btn:hover{background-color:var(--psp-ink-deep)}
.psp-btn:disabled{cursor:not-allowed;opacity:.6}
.psp-input{display:block;width:100%;border:1px solid var(--psp-ink);border-radius:24px;background-color:#ffffff8c;padding:8px 14px;color:var(--psp-ink);font-size:16px;outline:none;transition:box-shadow .2s ease}
.psp-input::placeholder{color:var(--psp-ink);opacity:.8}
.psp-input:focus{box-shadow:0 0 0 2px rgba(var(--psp-ink-raw),.22)}
.psp-comments{scrollbar-width:thin;scrollbar-color:#e0c4c2 transparent}
.psp-reveal{opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.16,1,.3,1)}
.psp-reveal[data-psp-shown]{opacity:1;transform:none}
@keyframes psp-sway{0%,to{rotate:0deg}50%{rotate:2.5deg}}
.psp-sway{transform-origin:50% 100%;animation:psp-sway 6s ease-in-out infinite}
.psp-swing{transform-origin:50% 0;animation:psp-sway 4.5s ease-in-out infinite}
@keyframes psp-ambient-fall{0%{transform:translateY(-8vh) translate(0) rotate(0);opacity:0}10%{opacity:.5}50%{transform:translateY(48vh) translate(var(--sway,20px)) rotate(180deg);opacity:.6}92%{opacity:.45}to{transform:translateY(105vh) translate(0) rotate(360deg);opacity:0}}
@keyframes psp-seal-pulse{0%,to{transform:translate(-50%,-50%) scale(1);box-shadow:0 4px 20px var(--shadow-color)}50%{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 6px 35px var(--shadow-color)}}
@keyframes psp-shine{0%{left:-100%}50%,to{left:100%}}
@keyframes psp-seal-break{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1;filter:brightness(1)}30%{transform:translate(-50%,-50%) scale(1.15) rotate(5deg);opacity:.9;filter:brightness(1.3)}60%{transform:translate(-50%,-50%) scale(1.05) rotate(-3deg);opacity:.5;filter:brightness(1.5)}to{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}}
@keyframes psp-seal-ring{0%{transform:translate(-50%,-50%) scale(.8);opacity:.8}to{transform:translate(-50%,-50%) scale(2.5);opacity:0}}
@keyframes psp-particle-burst{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(var(--rot-start,15deg))}to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6) rotate(var(--rot-end,180deg))}}
@keyframes psp-envelope-away{0%{transform:translateY(0) rotate(0);opacity:1}15%{transform:translateY(10px) rotate(.5deg);opacity:1}to{transform:translateY(-120vh) rotate(-2deg);opacity:0}}
@keyframes psp-decor-fly-forward{0%{transform:scaleX(var(--fly-scale-x,1));filter:blur(0px);opacity:.7}40%{transform:scale(calc(var(--fly-scale-x,1) * 1.6),1.6);filter:blur(2px);opacity:.5}to{transform:scale(calc(var(--fly-scale-x,1) * 3),3);filter:blur(10px);opacity:0}}
@keyframes psp-dance{0%,to{transform:scaleY(.4)}50%{transform:scaleY(1)}}
@keyframes psp-bounce-gentle{0%,to{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes psp-ping-slow{0%{transform:scale(1);opacity:.6}75%,to{transform:scale(1.8);opacity:0}}
@keyframes psp-pulse{0%,to{transform:scale(1)}50%{transform:scale(1.05)}}
.psp-music-bounce{animation:psp-bounce-gentle 2s ease-in-out infinite}
.psp-music-ping{animation:psp-ping-slow 1.5s cubic-bezier(0,0,.2,1) infinite}
.psp-music-dance{transform-origin:bottom;animation:psp-dance .4s ease-in-out infinite}
.psp-pulse{animation:psp-pulse 1.4s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.psp-sway,.psp-swing,.psp-pulse{animation:none!important}.psp-reveal{opacity:1;transform:none;transition:none}.psp-intro *{animation-duration:.01ms!important}}

/* ===== PHONG BÌ (màn hình mở thiệp) ===== */
.psp-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:var(--psp-body)}
.psp-intro.opening{pointer-events:none}
.psp-fall{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.psp-fall>div{position:absolute;top:-30px}
.psp-burst{position:absolute;inset:0;z-index:100;pointer-events:none}
.psp-burst>div{position:absolute;left:50%;top:50%}
.psp-env{position:relative;z-index:10}
.psp-env.away{animation:psp-envelope-away .8s ease-in forwards}
.psp-env-in{position:relative;width:min(310px,90vw)}
@media(min-width:640px){.psp-env-in{width:min(340px,92vw)}}
@media(min-width:768px){.psp-env-in{width:520px}}
@media(min-width:1024px){.psp-env-in{width:600px}}
.psp-seal{position:absolute;left:50%;top:50px;z-index:30;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle at 30% 30%,var(--psp-ink),var(--psp-ink-deep));--shadow-color:rgba(143,90,92,.5);box-shadow:0 4px 20px rgba(143,90,92,.5),inset 0 2px 4px rgba(255,255,255,.3);animation:psp-seal-pulse 2s ease-in-out infinite}
.psp-seal.break{animation:psp-seal-break .5s cubic-bezier(.4,0,.2,1) forwards}
.psp-seal svg{width:28px;height:28px;fill:#fff7f3}
.psp-seal-ring{position:absolute;left:50%;top:50px;z-index:29;width:56px;height:56px;border-radius:50%;border:3px solid var(--psp-ink);transform:translate(-50%,-50%);pointer-events:none;animation:psp-seal-ring .6s ease-out forwards}
.psp-card{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2),0 0 40px rgba(143,90,92,.15)}
.psp-card-bg{position:absolute;inset:0;overflow:hidden;border-radius:8px;background:rgba(255,252,250,.96);border:1px solid rgba(143,90,92,.15);clip-path:inset(0 round 8px)}
.psp-card-bg .glow{position:absolute;inset:0;background:radial-gradient(ellipse at center top,rgba(143,90,92,.2) 0%,transparent 70%);opacity:0;transition:opacity .3s}
.psp-card-bg.on .glow{opacity:1}
.psp-calla{position:absolute;display:block;pointer-events:none}
.psp-calla img{display:block;max-width:none;width:auto;height:144px;object-fit:contain;pointer-events:none}
.psp-calla.a{top:-5%;left:-10px;transform:translateX(-6%)}
.psp-calla.b{bottom:-5%;right:-10px;transform:translateX(6%)}
.psp-calla.a img{opacity:.8;rotate:25deg}
.psp-calla.b img{opacity:.8;rotate:-25deg;transform:scaleX(-1)}
.psp-calla.fly img{opacity:.7;animation:psp-decor-fly-forward 1.2s ease-in forwards}
@media(min-width:768px){.psp-calla img{height:280px}.psp-calla.a{top:-2%;transform:translateX(-11%)}.psp-calla.b{bottom:35%;transform:translateX(11%)}}
.psp-env-body{position:relative;z-index:10;padding:112px 24px 56px;text-align:center}
@media(min-width:768px){.psp-env-body{padding-top:96px;padding-bottom:32px}}
.psp-env-names{display:flex;flex-direction:column;align-items:center;margin-bottom:8px!important;font-family:var(--psp-script);font-size:30px;line-height:1.25;color:var(--psp-ink)}
@media(min-width:640px){.psp-env-names{font-size:36px}}
.psp-env-names span{display:block;width:100%;text-align:center;overflow-wrap:anywhere}
.psp-env-names .amp{margin:4px 0;font-size:16px;line-height:1}
@media(min-width:640px){.psp-env-names .amp{font-size:18px}}
.psp-env-div{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px}
.psp-env-div i{display:block;width:40px;height:1px}
.psp-env-div i:first-child{background:linear-gradient(to right,transparent,var(--psp-ink))}
.psp-env-div i:last-child{background:linear-gradient(to left,transparent,var(--psp-ink))}
.psp-env-div span{font-size:14px;opacity:.7}
.psp-env-date{display:flex;flex-direction:column;align-items:center;margin-bottom:20px;font-size:18px;font-family:var(--psp-edit);color:var(--psp-ink-deep)}
.psp-env-greet{max-width:300px;margin:0 auto 24px;color:var(--psp-ink-deep)}
@media(min-width:768px){.psp-env-greet{max-width:380px}}
@media(min-width:1024px){.psp-env-greet{max-width:440px}}
.psp-env-greet p{margin-bottom:8px!important;font-size:18px;font-weight:300}
.psp-env-greet h2{display:inline-block;max-width:100%;padding:10px 20px;border-radius:12px;background:rgba(168,110,110,.1);font-size:18px;font-weight:600;overflow-wrap:anywhere}
@media(min-width:640px){.psp-env-greet h2{font-size:20px;font-weight:500}}
.psp-open-btn{position:relative;display:flex;align-items:center;justify-content:center;width:fit-content;margin:0 auto!important;padding:10px 32px!important;overflow:hidden;border-radius:999px;background:var(--psp-ink)!important;color:#fff7f3!important;font-size:18px;font-weight:600;box-shadow:0 4px 14px rgba(143,90,92,.35);-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.psp-open-btn:disabled{cursor:not-allowed}
.psp-open-btn i{position:absolute;top:0;height:100%;width:32px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:psp-shine 3s ease-in-out infinite;pointer-events:none}

/* ===== NHẠC ===== */
.psp-music{position:fixed;right:16px;bottom:56px;z-index:40}
.psp-music button{position:relative;display:block;width:48px;height:48px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(168,110,110,.2),0 4px 12px rgba(0,0,0,.2);transition:transform .2s}
.psp-music button:hover{transform:scale(1.1)}
.psp-music button:active{transform:scale(.95)}
.psp-music .ico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.psp-music .eq{display:flex;align-items:flex-end;gap:2px;height:16px}
.psp-music .eq i{display:block;width:4px;border-radius:999px;background:var(--psp-ink)}
.psp-music .ping{position:absolute;inset:0;border-radius:50%;background:var(--psp-ink);opacity:.6;pointer-events:none}
.psp-music .tip{position:absolute;right:0;bottom:56px;white-space:nowrap;border-radius:8px;padding:8px 12px;background:var(--psp-ink);color:#fff;font-size:14px;font-weight:500;box-shadow:0 10px 15px -3px rgba(0,0,0,.25)}
.psp-music .tip:after{content:"";position:absolute;right:16px;bottom:-8px;border:6px solid transparent;border-top:8px solid var(--psp-ink);border-bottom:0}

/* ===== MỤC TRONG THIỆP ===== */
.psp-sec-title{font-family:var(--psp-script);text-align:center;line-height:1.6;font-size:${u(34)}}
.psp-sec-title.lg{font-size:42px}
.psp-event-row>span{position:absolute;top:0;display:flex;height:100%;align-items:center;justify-content:center;white-space:nowrap;text-transform:uppercase}
.psp-map-btn{display:inline-flex;align-items:center;gap:4px;margin-top:2px;padding:2px 14px;border:1px solid var(--psp-ink);border-radius:999px;font-size:${u(11)};text-transform:uppercase;letter-spacing:.04em;color:var(--psp-ink);transition:background-color .2s,color .2s}
.psp-map-btn:hover{background:var(--psp-ink);color:#fff}
.psp-car-btn{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;width:33px;height:33px}
.psp-car-btn svg{width:24px;height:24px;fill:#fff;filter:drop-shadow(0 1px 3px rgba(0,0,0,.5))}
.psp-thumbs{display:flex;height:100%;overflow-x:auto;scrollbar-width:none}
.psp-thumbs::-webkit-scrollbar{display:none}
.psp-thumbs button{height:100%;flex-shrink:0;background-size:cover;background-position:center;transition:filter .2s}
.psp-thumbs button:hover{filter:none!important}
.psp-wish{border:1px solid rgba(168,110,110,.25);border-radius:18px;background:rgba(255,255,255,.7);padding:12px 16px}
.psp-present{display:inline-block;padding:8px;border-radius:12px}
.psp-present img{width:220px}

/* ===== HỘP THOẠI + LIGHTBOX ===== */
.psp-mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}
.psp-dlg{position:relative;width:100%;max-width:420px;max-height:90svh;overflow:auto;border-radius:12px;background:#fff;color:#333;box-shadow:0 20px 60px rgba(0,0,0,.45)}
.psp-dlg-head{padding:14px 44px;background:var(--psp-ink);color:#fff;text-align:center;font-size:22px;line-height:1.3}
.psp-dlg-x{position:absolute;right:6px;top:6px;width:40px;height:40px;color:#fff;font:28px/1 Georgia,serif}
.psp-dlg-body{padding:20px}
.psp-dlg-body label{display:block;margin-top:14px;font-size:14px}
.psp-dlg-body label:first-child{margin-top:0}
.psp-dlg-body input[type=text],.psp-dlg-body select{display:block;width:100%;min-height:42px;margin-top:6px;padding:6px 12px;border:1px solid #dee2e6;border-radius:6px;background:#fff;color:#212529;font-size:16px}
.psp-dlg-body input:focus,.psp-dlg-body select:focus{border-color:var(--psp-ink);outline:0;box-shadow:0 0 0 3px rgba(168,110,110,.25)}
.psp-dlg-body .sub{margin-bottom:14px!important;font-size:14px;text-align:center;color:#666;line-height:1.6;white-space:pre-line}
.psp-dlg-body .acts{display:flex;justify-content:center;gap:12px;margin-top:20px}
.psp-dlg-body .go{min-width:160px;min-height:42px;padding:6px 14px;border-radius:999px;background:var(--psp-ink);color:#fff;font-size:14px;font-weight:600;text-transform:uppercase}
.psp-dlg-body .go:disabled{opacity:.65;cursor:not-allowed}
.psp-rd{display:flex;gap:10px;margin-top:14px}
.psp-rd label{flex:1;margin:0!important;padding:10px 4px;border:1px solid var(--psp-ink);border-radius:999px;text-align:center;cursor:pointer;color:var(--psp-ink)}
.psp-rd label.on{background:var(--psp-ink);color:#fff}
.psp-rd input{position:absolute;opacity:0;width:0;height:0}
.psp-seg{display:flex;gap:10px;margin-bottom:16px}
.psp-seg button{flex:1;min-height:42px;border:1px solid var(--psp-ink);border-radius:999px;color:var(--psp-ink)}
.psp-seg button.on{background:var(--psp-ink);color:#fff}
.psp-qr{display:flex;align-items:center;justify-content:center;width:200px;height:200px;margin:0 auto 16px;padding:10px;border:1px dashed var(--psp-ink);border-radius:8px;font-size:13px;color:#888;text-align:center}
.psp-qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.psp-bank{text-align:center;line-height:1.7}
.psp-bank b{display:block;font-size:17px;color:var(--psp-ink)}
.psp-bank .no{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:600;letter-spacing:.04em}
.psp-bank .no button{border:1px solid var(--psp-ink);border-radius:999px;padding:2px 12px;color:var(--psp-ink);font-size:12px}
.psp-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:4px;padding:12px;background:rgba(0,0,0,.92)}
.psp-lb img{max-width:min(88vw,720px);max-height:86svh;object-fit:contain}
.psp-lb button{padding:8px;color:#fff;font-size:38px;line-height:1}
.psp-lb .x{position:absolute;right:12px;top:8px}
.psp-lb .cnt{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#ddd;font-size:14px}
`;

const hexRaw = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "168, 110, 110";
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
const z2 = (n: number | string) => String(n).padStart(2, "0");
const dotted = (p: { y: number; m: number; day: number }) => `${z2(p.day)} . ${z2(p.m)} . ${p.y}`; // 12 . 12 . 2026
const lastWord = (s: string) => s.trim().split(/\s+/).pop() ?? "";
const paren = (s: string) => {
  const t = s.trim();
  return t ? (/^\([\s\S]*\)$/.test(t) ? t : `(${t})`) : "";
};
const fmtAt = (at: unknown) => {
  if (!at) return "";
  const d = new Date(at as string);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
};

// Âm "ting" khi mở thiệp (WebAudio, không cần file mp3) — giống mẫu gốc
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    const tone = (hz: number, st: number, peak: number, dur: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine";
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, st + dur);
      o.start(st); o.stop(st + dur);
    };
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => tone(hz, t0 + 0.1 * i, 0.035 - 0.005 * i, 1.8));
    [1567.98, 2093].forEach((hz, i) => tone(hz, t0 + 0.35 + 0.1 * i, 0.015, 1.2));
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.connect(f); f.connect(g); g.connect(ctx.destination);
    o.type = "sine"; o.frequency.setValueAtTime(261.63, t0);
    f.type = "lowpass"; f.frequency.value = 400;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.025, t0 + 0.4);
    g.gain.setValueAtTime(0.02, t0 + 1);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.5);
    o.start(t0); o.stop(t0 + 2.5);
    window.setTimeout(() => {
      [783.99, 987.77, 1174.66, 1567.98].forEach((hz, i) => tone(hz, ctx.currentTime + 0.06 * i, 0.025, 0.6));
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

// Hiệu ứng xuất hiện khi cuộn tới (psp-reveal)
function useReveal(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    const pending = () => root.querySelectorAll<HTMLElement>(".psp-reveal:not([data-psp-shown])");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const mark = () => pending().forEach((el) => { el.dataset.pspShown = ""; });
      mark();
      const mo = new MutationObserver(mark);
      mo.observe(root, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const io = new IntersectionObserver((list) => {
      for (const it of list) if (it.isIntersecting) { io.unobserve(it.target); (it.target as HTMLElement).dataset.pspShown = ""; }
    }, { rootMargin: "0px 0px -8% 0px" });
    const seen = new WeakSet<Element>();
    const scan = () => pending().forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [ref, enabled]);
}

type Ev = ReturnType<typeof toLuaPastelHong>["events"][number];

// Khung ảnh bo góc, bấm để xem lớn (nếu có onClick)
function Photo({ src, className = "", focus, alt = "", onClick, style }: { src: string; className?: string; focus?: string; alt?: string; onClick?: () => void; style?: React.CSSProperties }) {
  const img = <img src={src} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: focus }} />;
  return onClick
    ? <button type="button" className={`psp-photo ${className}`} style={style} onClick={(e) => { e.stopPropagation(); onClick(); }} aria-label="Xem lớn">{img}</button>
    : <div className={`psp-photo ${className}`} style={style}>{img}</div>;
}

// Sợi dọc có chấm tròn ngăn cách các mục
function VLine({ style }: { style?: React.CSSProperties }) {
  return (
    <div aria-hidden style={{ position: "relative", margin: "0 auto", width: u(6), height: u(111), ...style }}>
      <span style={{ position: "absolute", top: 0, left: "50%", width: 1, height: u(108), backgroundColor: "var(--psp-ink)" }} />
      <span style={{ position: "absolute", left: 0, top: u(105), width: u(6), height: u(6), borderRadius: "50%", backgroundColor: "var(--psp-ink)" }} />
    </div>
  );
}

function EventBlock({ ev, first, showMap, mapFallback }: { ev: Ev; first: boolean; showMap: boolean; mapFallback: string }) {
  const p = parts(ev.at);
  if (!p) return null;
  const href = ev.mapUrl || (ev.address || ev.place ? mapFallback : "");
  return (
    <div className="psp-reveal" style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: u(first ? 21.3 : 40) }}>
      {ev.label && <p style={{ fontSize: u(14), marginBottom: u(8), textTransform: "uppercase", whiteSpace: "pre-line" }}>{ev.label}</p>}
      <div className="psp-event-row" style={{ position: "relative", width: u(263), height: u(31.6), borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, fontSize: u(14) }}>
        <span style={{ left: u(-2.7), width: u(83) }}>{p.weekday}</span>
        <span aria-hidden style={{ position: "absolute", top: 0, bottom: 0, width: 1, left: u(84.1), backgroundColor: LINE }} />
        <span style={{ left: u(87.3), width: u(102) }}>{dotted(p)}</span>
        <span aria-hidden style={{ position: "absolute", top: 0, bottom: 0, width: 1, left: u(194), backgroundColor: LINE }} />
        <span style={{ left: u(190.3), width: u(83), fontVariantNumeric: "tabular-nums" }}>{ev.time}</span>
      </div>
      {ev.lunar && <p style={{ marginTop: u(6.1), fontSize: u(11), lineHeight: 1.4, fontStyle: "italic" }}>{paren(ev.lunar)}</p>}
      {ev.place && <p style={{ marginTop: u(19.6), fontSize: u(18), textTransform: "uppercase" }}>{ev.place}</p>}
      {ev.address && <p style={{ fontSize: u(11), whiteSpace: "pre-line" }}>{ev.address}</p>}
      {showMap && href && (
        <div style={{ marginTop: u(6) }}>
          <a className="psp-map-btn" href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6" /></svg>
            {T.directions}
          </a>
        </div>
      )}
    </div>
  );
}

/* Timeline ziczac: các đoạn cong nối giữa mốc giờ, icon xen kẽ trái / phải (toạ độ lấy từ mẫu gốc) */
const TL = { top: 84, row: 119.1, start: 119, end: 302, radius: 59.55, stroke: 1.5, firstDot: 114.3, lastDot: 303.8, dot: 10, iconRight: 310, iconLeft: 107, textRightEdge: 263.5, textLeft: 155.7, textWidth: 198 };
const tlY = (i: number) => TL.top + i * TL.row;

function Timeline({ items }: { items: { t: string; n: string }[] }) {
  const dot = (x: number, y: number, key: string) => (
    <span key={key} aria-hidden style={{ position: "absolute", left: u(x - TL.dot / 2), top: u(y - TL.dot / 2), width: u(TL.dot), height: u(TL.dot), borderRadius: "50%", backgroundColor: "var(--psp-ink)" }} />
  );
  const lastX = (items.length - 1) % 2 === 0 ? TL.firstDot : TL.lastDot;
  return (
    <ol style={{ display: "contents" }}>
      {dot(TL.firstDot, TL.top, "first")}
      {items.map((it, p) => {
        const right = p % 2 === 0;
        const b = tlY(p);
        const r = right ? (p === 0 ? TL.firstDot : TL.start) : TL.start - TL.radius;
        const c = right ? TL.end + TL.radius - r : TL.end - r;
        const icon = IMG.tl[p % IMG.tl.length];
        return (
          <li key={`${it.t}-${p}`} className="psp-reveal">
            <span aria-hidden style={{
              position: "absolute", pointerEvents: "none", boxSizing: "border-box", left: u(r), top: u(b - TL.stroke / 2), width: u(c), height: u(TL.row + TL.stroke),
              borderStyle: "solid", borderColor: ARC,
              borderWidth: right ? `${u(TL.stroke)} ${u(TL.stroke)} ${u(TL.stroke)} 0` : `${u(TL.stroke)} 0 ${u(TL.stroke)} ${u(TL.stroke)}`,
              borderRadius: right ? `0 ${u(TL.radius)} ${u(TL.radius)} 0` : `${u(TL.radius)} 0 0 ${u(TL.radius)}`,
            }} />
            {dot(right ? TL.end + TL.radius : TL.start - TL.radius, b + TL.row / 2, "turn")}
            <Asset src={icon} style={{ position: "absolute", left: u((right ? TL.iconRight : TL.iconLeft) - 40), top: u(b + TL.row / 2 - 34), width: u(80), height: u(68), objectFit: "contain", maxWidth: "none" }} />
            <div style={{ position: "absolute", display: "flex", flexDirection: "column", justifyContent: "center", textTransform: "uppercase", textAlign: right ? "right" : "left", left: u(right ? TL.textRightEdge - TL.textWidth : TL.textLeft), top: u(b), width: u(TL.textWidth), height: u(TL.row) }}>
              <p style={{ fontSize: u(20), lineHeight: u(32), fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{it.t}</p>
              <p style={{ fontSize: u(14), lineHeight: u(22.4), marginTop: u(-2), whiteSpace: "pre-line" }}>{it.n}</p>
            </div>
          </li>
        );
      })}
      {dot(lastX, tlY(items.length), "last")}
    </ol>
  );
}

function Countdown({ cd }: { cd: number[] }) {
  const labelsLeft = [32.9, 131.1, 226.8, 330.6];
  return (
    <>
      {cd.map((_, i) => <span key={`b${i}`} aria-hidden style={{ position: "absolute", left: u(19.48 + i * 96.968), top: u(172.8), width: u(90.13), height: u(86), borderRadius: u(10), backgroundColor: "#fffffe" }} />)}
      {cd.map((n, i) => (
        <span key={`n${i}`} suppressHydrationWarning style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", left: u(28.35 + i * 96.23), top: u(183.7), width: u(76.2), height: u(65), fontFamily: "var(--psp-num)", fontSize: u(46), lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{z2(n)}</span>
      ))}
      <span aria-hidden style={{ position: "absolute", left: u(19.48), top: u(214.8), width: u(381.03), height: u(3), backgroundColor: "#f6f3f2" }} />
      {T.cd.map((l, i) => <span key={l} style={{ position: "absolute", textAlign: "center", left: u(labelsLeft[i]), top: u(263.9), width: u(62), fontSize: u(14), lineHeight: 1.1 }}>{l}</span>)}
    </>
  );
}

/* Carousel ảnh: vuốt / bấm mũi tên, dải ảnh nhỏ bên dưới, bấm ảnh để xem lớn */
function Carousel({ photos, onOpen }: { photos: { src: string; position: string }[]; onOpen: (i: number) => void }) {
  const [idx, setIdx] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const downX = useRef<number | null>(null);
  const [edge, setEdge] = useState({ atStart: true, atEnd: false });
  const n = photos.length;
  const cur = Math.min(idx, n - 1);
  const go = (i: number) => setIdx((i + n) % n);

  useEffect(() => {
    const el = strip.current;
    const child = el?.children[cur] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({ left: Math.max(0, child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2), behavior: "smooth" });
  }, [cur]);
  const measure = () => {
    const el = strip.current;
    if (el) setEdge({ atStart: el.scrollLeft <= 1, atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  };
  useEffect(measure, [n]);
  const scrollBy = (d: number) => { const el = strip.current; el?.scrollBy({ left: d * el.clientWidth * 0.8, behavior: "smooth" }); };

  if (n === 0) return null;
  const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden><path fillRule="evenodd" clipRule="evenodd" d="M7.00015 0.585938L18.4144 12.0002L7.00015 23.4144L5.58594 22.0002L15.5859 12.0002L5.58594 2.00015L7.00015 0.585938Z" /></svg>;
  return (
    <div style={{ position: "relative", width: "100%", height: u(700), userSelect: "none" }} onClick={(e) => e.stopPropagation()}>
      <div
        style={{ position: "relative", width: "100%", height: u(610), overflow: "hidden", cursor: "pointer", touchAction: "pan-y" }}
        onPointerDown={(e) => { downX.current = e.clientX; }}
        onPointerUp={(e) => {
          const s = downX.current; downX.current = null;
          if (s === null) return;
          const dx = e.clientX - s;
          if (Math.abs(dx) >= 40) go(cur + (dx < 0 ? 1 : -1)); else onOpen(cur);
        }}
        onPointerCancel={() => { downX.current = null; }}
      >
        <div style={{ display: "flex", height: "100%", transform: `translate3d(${-cur * 100}%,0,0)`, transition: "transform 300ms ease-in-out" }}>
          {photos.map((p, i) => <img key={`${p.src}-${i}`} src={p.src} alt="" draggable={false} loading="lazy" decoding="async" style={{ height: "100%", width: "100%", flexShrink: 0, objectFit: "cover", objectPosition: p.position, maxWidth: "none" }} />)}
        </div>
        {n > 1 && (
          <>
            <button type="button" className="psp-car-btn" aria-label="Ảnh trước" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(cur - 1)} style={{ left: 5, top: "calc(50% - 16.5px)", transform: "rotateY(180deg)" }}><Arrow /></button>
            <button type="button" className="psp-car-btn" aria-label="Ảnh sau" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(cur + 1)} style={{ right: 5, top: "calc(50% - 16.5px)" }}><Arrow /></button>
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: u(620), height: u(80) }}>
        <div ref={strip} onScroll={measure} className="psp-thumbs" style={{ gap: u(10) }}>
          {photos.map((p, i) => (
            <button key={`${p.src}-${i}`} type="button" aria-label={`Ảnh ${i + 1}`} aria-current={i === cur ? "true" : undefined} onClick={() => setIdx(i)}
              style={{ width: u(80), backgroundImage: `url("${p.src}")`, backgroundPosition: p.position, filter: i === cur ? "none" : "invert(15%)" }} />
          ))}
        </div>
        {!edge.atStart && <button type="button" className="psp-car-btn" aria-label="Cuộn về trước" onClick={() => scrollBy(-1)} style={{ left: 0, top: "calc(50% - 16.5px)", transform: "rotateY(180deg) scale(0.6)" }}><Arrow /></button>}
        {!edge.atEnd && <button type="button" className="psp-car-btn" aria-label="Cuộn tiếp" onClick={() => scrollBy(1)} style={{ right: 0, top: "calc(50% - 16.5px)", transform: "scale(0.6)" }}><Arrow /></button>}
      </div>
    </div>
  );
}

export default function LuaPastelHongTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toLuaPastelHong(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "center");
  const COVER = data.media.cover_url;
  const MAIN = data.media.hero_url ?? COVER ?? PHOTOS[0] ?? "";
  const MUSIC = data.media.music_url ?? "";
  // Mẫu gốc dùng nhiều ảnh riêng cho từng khung; ít ảnh thì xoay vòng để khung nào cũng có ảnh
  const pick = (i: number) => (PHOTOS.length ? PHOTOS[i % PHOTOS.length] : "");
  const HEAD = COVER ?? MAIN;
  const SECOND = pick(1); // vòng tròn nhỏ trong thẻ trắng ở ảnh bìa
  const PARTY = pick(2); // ảnh nghiêng trong phong bì
  const STRIP = [pick(3), pick(4), pick(5)]; // 3 ảnh dải nghiêng
  const SCHEDULE_PHOTO = pick(6);
  // 2 ảnh đầu dùng cho khối chú rể / cô dâu; album lấy phần còn lại nếu đủ nhiều ảnh
  const hasCouple = PHOTOS.length >= 2;
  const galStart = PHOTOS.length >= 6 ? 2 : 0;
  const GAL = PHOTOS.slice(galStart);
  const GPOS = POS.slice(galStart);
  const couple = [
    { p: W.groom, label: "Chú rể", photo: PHOTOS[0] },
    { p: W.bride, label: "Cô dâu", photo: PHOTOS[1] },
  ];
  const fams = [W.groom, W.bride].filter((f) => f.parents.some((x) => x.trim()));
  const ranks = [W.groom.rank, W.bride.rank].filter((x) => x && x.trim());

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
  useReveal(root, open);

  const main = useMemo(() => parts(W.date), [W.date]);
  const party = W.events[1];
  const place = [party.place, party.address].filter(Boolean).join(", ");
  const mapFallback = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const showMap = on("map");
  const events = W.events.filter((e) => e.at && (e.place || e.address || e.time));

  const handleInvitationClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!open || preview || hasAutoScrolled.current) return;
    // Không cuộn khi click nút, link hoặc thành phần tương tác
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select, form")) return;
    hasAutoScrolled.current = true;
    smoothScrollTo(document.documentElement.scrollHeight, { duration: 30000 });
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
    "--psp-ink": th.primary, "--psp-ink-deep": th.deep, "--psp-ink-raw": hexRaw(th.primary),
  } as React.CSSProperties;
  const busy = phase !== "idle";
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const visibleWishes = wishes.slice(0, shown);
  const carPhotos = GAL.slice(4).map((src, i) => ({ src, position: GPOS[i + 4] === "center" ? "50% 50%" : GPOS[i + 4] }));
  const hasInvite = (fams.length > 0 || events.length > 0);

  return (
    <div className={`psp ${body.variable} ${script.variable} ${edit.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      {/* PHONG BÌ */}
      {!open && (
        <div className={`psp-intro psp-silk${busy ? " opening" : ""}`} aria-hidden={open}>
          {phase === "idle" && (
            <div className="psp-fall" aria-hidden>
              {FALL.map((x, i) => (
                <div key={i} style={{ left: `${x.left}%`, color: x.color, fontSize: x.size, ["--sway" as string]: `${x.sway}px`, animation: `psp-ambient-fall ${x.dur}s ease-in-out ${x.delay}s infinite` }}>
                  <Heart />
                </div>
              ))}
            </div>
          )}
          {burst.length > 0 && (
            <div className="psp-burst" aria-hidden>
              {burst.map((b) => (
                <div key={b.id} style={{ color: b.color, fontSize: b.size, textShadow: `0 0 10px ${b.color}`, ["--dx" as string]: `${b.dx}px`, ["--dy" as string]: `${b.dy}px`, ["--rot-start" as string]: `${b.rs}deg`, ["--rot-end" as string]: `${b.re}deg`, animation: `psp-particle-burst 1.4s cubic-bezier(.25,.46,.45,.94) ${b.delay}s forwards` }}>
                  <Heart />
                </div>
              ))}
            </div>
          )}
          <div className={`psp-env${phase === "away" ? " away" : ""}`}>
            <div className="psp-env-in">
              <div className={`psp-seal${busy ? " break" : ""}`} aria-hidden><svg viewBox="0 0 24 24"><path d={HEART} /></svg></div>
              {busy && <div className="psp-seal-ring" aria-hidden />}
              <div className="psp-card">
                <div className={`psp-card-bg${busy ? " on" : ""}`}>
                  <span className="psp-calla a" aria-hidden><Asset src={IMG.calla} /></span>
                  <span className="psp-calla b" aria-hidden><Asset src={IMG.calla} /></span>
                  <div className="glow" />
                </div>
                <div className="psp-env-body">
                  <h1 className="psp-env-names">
                    <span>{W.groom.short}</span>
                    <span className="amp" aria-label="và"><Heart /></span>
                    <span>{W.bride.short}</span>
                  </h1>
                  <div className="psp-env-div" aria-hidden><i /><span>❦</span><i /></div>
                  {main && <div className="psp-env-date">{main.day} tháng {main.m}, {main.y}</div>}
                  <div className="psp-env-greet">
                    <p>{T.salutation}</p>
                    <h2>{T.guest}</h2>
                  </div>
                  <button type="button" className="psp-open-btn" onClick={openCard} disabled={busy} aria-busy={busy}>
                    <span>{T.open}</span><i aria-hidden />
                  </button>
                </div>
              </div>
              {busy && (
                <>
                  <span className="psp-calla a fly" aria-hidden><Asset src={IMG.calla} style={{ ["--fly-scale-x" as string]: 1 }} /></span>
                  <span className="psp-calla b fly" aria-hidden><Asset src={IMG.calla} style={{ ["--fly-scale-x" as string]: -1 }} /></span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {MUSIC && open && (
        <div className="psp-music">
          {hint && !playing && <div className="tip psp-music-bounce">{T.hint}</div>}
          {!playing && hint && <span className="ping psp-music-ping" />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? T.pause : T.play}>
            <span className="ico">
              {playing ? (
                <span className="eq" aria-hidden>
                  {["60%", "100%", "40%", "80%"].map((h, i) => <i key={i} className="psp-music-dance" style={{ height: h, animationDelay: `${i * 0.1}s` }} />)}
                </span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--psp-ink)" aria-hidden><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
              )}
            </span>
          </button>
        </div>
      )}

      <main style={{ minHeight: "100vh", width: "100%", cursor: open ? "pointer" : undefined }}>
        <div ref={root} className="psp-root" style={vars} onClick={handleInvitationClick}>
          {/* ẢNH BÌA */}
          <header className="psp-silk" style={{ position: "relative", aspectRatio: "420 / 745", width: "100%", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: "3.81%", top: "8.05%", height: "63.49%", width: "37.86%", borderRadius: "36px 0 100px 100px", background: "#fff" }}>
              <div style={{ position: "absolute", left: "4%", right: "4%", top: "42%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", fontFamily: "var(--psp-edit)", fontSize: u(20), lineHeight: 1.4, letterSpacing: u(6), textTransform: "uppercase" }}>
                <span style={{ overflowWrap: "anywhere" }}>{lastWord(W.groom.short)}</span>
                <span aria-hidden style={{ fontSize: "0.55em", letterSpacing: 0 }}>♥</span>
                <span style={{ overflowWrap: "anywhere" }}>{lastWord(W.bride.short)}</span>
              </div>
              {SECOND && <Photo src={SECOND} focus="50% 0%" style={{ position: "absolute", left: "3.77%", top: "67.86%", width: "92.45%", aspectRatio: "1", borderRadius: "50%" }} />}
            </div>
            <div style={{ position: "absolute", left: "43.81%", top: "20.13%", height: "67.52%", width: "52.38%", overflow: "hidden", borderRadius: "0 70px" }}>
              {HEAD && <img src={HEAD} alt={`${W.groom.short} & ${W.bride.short}`} decoding="async" style={{ position: "absolute", inset: 0, height: "100%", width: "100%", objectFit: "cover" }} />}
            </div>
            <Asset src={IMG.weddingOf} style={{ position: "absolute", left: "0.24%", top: "12.21%", width: "53.1%", maxWidth: "none", pointerEvents: "none" }} />
            {main && <p style={{ position: "absolute", left: 0, right: 0, bottom: "4.2%", textAlign: "center", color: "#fff", fontFamily: "var(--psp-edit)", fontSize: u(15.71), letterSpacing: u(6) }}>{dotted(main)}</p>}
          </header>

          {/* PHONG BÌ + ẢNH NGHIÊNG + THẺ NGÀY */}
          {main && (
            <section className="psp-paper" style={{ position: "relative", overflow: "hidden", height: u(775.6) }}>
              <Asset src={IMG.calla} className="psp-sway" style={{ position: "absolute", maxWidth: "none", objectFit: "contain", pointerEvents: "none", left: u(-11.5), top: u(23.45), width: u(174.24), height: u(326.88), transform: "rotate(9deg)" }} />
              <Asset src={IMG.envBack} className="psp-reveal" style={{ position: "absolute", maxWidth: "none", pointerEvents: "none", left: u(107), top: u(132.05), width: u(286.58), height: u(349.63), transform: "rotate(10deg)" }} />
              {PARTY && (
                <div className="psp-reveal" style={{ position: "absolute", left: u(122.14), top: u(182.09), width: u(238), height: u(259.56) }}>
                  <div style={{ position: "absolute", boxSizing: "border-box", overflow: "hidden", border: `${u(4)} solid #fff`, left: u(18.3), top: 0, width: u(219.7), height: u(259.56), transform: "rotate(8deg)" }}>
                    <img src={PARTY} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 12%" }} />
                  </div>
                  <p style={{ position: "absolute", pointerEvents: "none", textAlign: "center", color: "#fff", left: 0, top: u(122.25), width: u(238), fontFamily: "var(--psp-script)", fontSize: u(33.18), lineHeight: 1.4, transform: "rotate(8deg)" }}>{T.forever}</p>
                </div>
              )}
              <Asset src={IMG.envFront} className="psp-reveal" style={{ position: "absolute", maxWidth: "none", pointerEvents: "none", left: u(94.6), top: u(274.83), width: u(286.8), height: u(204.86), transform: "rotate(10deg)" }} />
              <div className="psp-swing" style={{ position: "absolute", left: u(202.4), top: u(389.25), width: u(157.75), height: u(313.6), transform: "rotate(-1deg)" }}>
                <Asset src={IMG.tag} style={{ display: "block", width: "100%", height: "100%" }} />
                <p style={{ position: "absolute", textAlign: "center", textTransform: "uppercase", left: u(8.87), top: u(27.12), width: u(136), fontSize: u(37), lineHeight: 1.4 }}>
                  <span style={{ display: "block" }}>{z2(main.day)}</span>
                  <span style={{ display: "block" }}>{MONTHS[main.m - 1]}</span>
                  <span style={{ display: "block" }}>{String(main.y).slice(-2)}</span>
                </p>
              </div>
              {STRIP.some(Boolean) && (
                <div className="psp-reveal" style={{ position: "absolute", left: u(48.8), top: u(321.83), width: u(125.94), height: u(283.1) }}>
                  <span aria-hidden style={{ position: "absolute", background: "#fff", left: u(21.25), top: 0, width: u(89.05), height: u(283.1), transform: "rotate(-17deg)", boxShadow: `rgb(88,57,48) ${u(13)} ${u(15)} ${u(16)} ${u(-17)}` }} />
                  {STRIP.map((src, i) => src ? (
                    <div key={i} style={{ position: "absolute", overflow: "hidden", left: u([0, 24.68, 49.75][i]), top: u([11.11, 92.55, 173.55][i]), width: u(76.2), height: u(78.44), transform: "rotate(-17deg)" }}>
                      <img src={src} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} />
                    </div>
                  ) : null)}
                </div>
              )}
            </section>
          )}

          {/* THIỆP MỜI: HAI HỌ + TÊN + SỰ KIỆN */}
          {hasInvite && (
            <section className="psp-silk" style={{ position: "relative", overflow: "hidden", paddingTop: u(51), paddingBottom: u(113), lineHeight: 1.6 }}>
              <div style={{ position: "relative", margin: "0 auto", width: u(390) }}>
                <div className="psp-invite-card psp-reveal" style={{ position: "relative", textAlign: "center", padding: `${u(52)} ${u(44)} ${u(60)}` }}>
                  <Asset src={IMG.callaTassel} className="psp-sway" style={{ position: "absolute", zIndex: 0, maxWidth: "none", pointerEvents: "none", right: u(-15), bottom: u(-70), width: u(150) }} />
                  <div style={{ position: "relative", zIndex: 1 }}>
                    {fams.length > 0 && (
                      <div style={{ position: "relative", display: "grid", fontSize: u(14), gridTemplateColumns: fams.length > 1 ? "1fr 1fr" : undefined, columnGap: u(28), paddingBottom: u(10), marginBottom: u(28), marginInline: u(-16), textAlign: fams.length > 1 ? undefined : "center" }}>
                        {fams.map((f, i) => (
                          <div key={f.title} style={{ textAlign: fams.length > 1 && i === 0 ? "right" : fams.length > 1 ? "left" : "center" }}>
                            <p style={{ textTransform: "uppercase" }}>{f.title}</p>
                            {f.parents.map((x, k) => x.trim() ? <p key={k} style={{ fontSize: u(12), overflowWrap: "anywhere" }}>{k === 0 ? T.mr : T.mrs}{x}</p> : null)}
                            {f.addr && f.addr.trim() && <p style={{ fontSize: u(11), whiteSpace: "pre-line" }}>{f.addr}</p>}
                          </div>
                        ))}
                        {fams.length > 1 && (
                          <>
                            <span aria-hidden style={{ position: "absolute", top: 0, bottom: u(3), left: "50%", width: 1, transform: "translateX(-50%)", backgroundColor: "var(--psp-ink)" }} />
                            <span aria-hidden style={{ position: "absolute", bottom: 0, left: "50%", width: u(6), height: u(6), transform: "translateX(-50%)", borderRadius: "50%", backgroundColor: "var(--psp-ink)" }} />
                          </>
                        )}
                      </div>
                    )}
                    <div style={{ whiteSpace: "pre-line", textTransform: "uppercase", fontSize: u(11) }}>{T.intro}</div>
                    <div style={{ marginTop: u(30.8), fontFamily: "var(--psp-script)", fontSize: u(25.73) }}>
                      <p>{W.groom.full.trim() || W.groom.short}</p>
                      <p style={{ marginTop: u(6.8) }}>{W.bride.full.trim() || W.bride.short}</p>
                    </div>
                    <Asset src={IMG.castle} style={{ display: "block", margin: `${u(21.8)} auto 0`, width: u(200), height: u(66), objectFit: "contain" }} />
                    {events.map((ev, i) => <EventBlock key={ev.key} ev={ev} first={i === 0} showMap={showMap} mapFallback={mapFallback} />)}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ẢNH LỊCH TRÌNH + TIMELINE */}
          {on("schedule") && W.schedule.length > 0 && (
            <>
              {SCHEDULE_PHOTO && <Photo src={SCHEDULE_PHOTO} focus="50% 30%" className="" style={{ aspectRatio: "420 / 630", width: "100%" }} />}
              <section className="psp-paper" style={{ position: "relative", paddingTop: u(82), paddingBottom: u(65.5), lineHeight: 1.6 }}>
                <div style={{ position: "relative", height: u(tlY(W.schedule.length)) }}>
                  <h2 className="psp-reveal" style={{ position: "absolute", whiteSpace: "nowrap", left: u(89.6), top: u(-3), fontFamily: "var(--psp-script)", fontSize: u(34) }}>{T.timeline}</h2>
                  <p className="psp-reveal" style={{ position: "absolute", textTransform: "uppercase", left: u(176.4), right: 0, top: u(45.9), fontSize: u(14) }}>{T.scheduleTitle}</p>
                  <Timeline items={W.schedule} />
                </div>
              </section>
            </>
          )}

          {/* ẢNH CHÚ RỂ / CÔ DÂU */}
          {hasCouple && (
            <section className="psp-cocoa" style={{ position: "relative", overflow: "hidden", padding: "48px 3.33% 56px" }}>
              <div style={{ position: "relative", margin: "0 auto", maxWidth: 420, display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: "1.5%" }}>
                {couple.map((c, i) => {
                  const cap = (
                    <div style={{ textAlign: i === 0 ? "left" : "right" }}>
                      <p style={{ fontSize: u(26), textTransform: "uppercase", lineHeight: 1.3, overflowWrap: "anywhere", color: i === 0 ? "#fff" : undefined }}>{c.p.short}</p>
                      <p style={{ fontSize: u(26), lineHeight: 1.6, fontFamily: "var(--psp-script)", color: i === 0 ? "#fff" : undefined }}>{c.label}</p>
                    </div>
                  );
                  return (
                    <div key={c.label} className="psp-reveal" style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, paddingTop: i === 1 ? "44.5%" : undefined }}>
                      {i === 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>{cap}</div>}
                      <Photo src={c.photo} alt={c.p.short} focus="50% 20%" style={{ aspectRatio: "193 / 290", width: "100%", borderRadius: i === 0 ? "50px 0" : "0 50px" }} />
                      {i === 0 && cap}
                    </div>
                  );
                })}
                <Asset src={IMG.callaPair} className="psp-sway" style={{ position: "absolute", bottom: "-6%", left: "50%", width: "36%", maxWidth: "none", transform: "translateX(-50%)", pointerEvents: "none" }} />
              </div>
              {ranks.length > 0 && (
                <div className="psp-reveal" style={{ margin: "48px auto 0", maxWidth: 400, padding: "0 4%", color: "#fff", fontSize: u(12), lineHeight: 1.6, textAlign: "justify", textIndent: "2em", whiteSpace: "pre-line" }}>
                  {ranks.join("\n\n")}
                </div>
              )}
            </section>
          )}

          {/* ĐẾM NGƯỢC */}
          {on("countdown") && main && (
            <section className="psp-paper" style={{ position: "relative", overflow: "hidden", height: u(346.94) }}>
              <Asset src={IMG.clock} style={{ position: "absolute", maxWidth: "none", pointerEvents: "none", left: u(163.74), top: u(4.05), width: u(219.08), height: u(218.2), opacity: 0.8 }} />
              <p className="psp-reveal" style={{ position: "absolute", textAlign: "center", left: 0, top: u(81.8), width: u(334), fontFamily: "var(--psp-script)", fontSize: u(54.66), lineHeight: 1.6, textShadow: `#fff ${u(2)} ${u(2)} 0` }}>{T.countdown}</p>
              <div className="psp-reveal" style={{ position: "absolute", inset: 0 }}><Countdown cd={cd} /></div>
            </section>
          )}

          {/* ALBUM */}
          {on("album") && GAL.length > 0 && (
            <section className="psp-paper" style={{ position: "relative", paddingBottom: 48 }}>
              <div style={{ position: "relative", height: u(337.1) }}>
                <Photo src={GAL[0]} focus="50% 40%" onClick={() => setLb(0)} style={{ position: "absolute", left: 0, right: 0, top: 0, width: "100%", aspectRatio: "420 / 242.2" }} />
                <span aria-hidden style={{ position: "absolute", pointerEvents: "none", whiteSpace: "nowrap", left: u(151), top: u(155.06), fontFamily: "var(--psp-script)", fontSize: u(63.14), lineHeight: 1.6, color: "#f1f3f4" }}>{T.the}</span>
                <h2 className="psp-reveal" style={{ position: "absolute", whiteSpace: "nowrap", left: u(115), top: u(236.06), fontFamily: "var(--psp-script)", fontSize: u(63.14), lineHeight: 1.6 }}>{T.album}</h2>
              </div>

              {GAL.length >= 4 ? (
                <>
                  <VLine style={{ marginTop: u(19.9) }} />
                  <div className="psp-reveal" style={{ margin: `${u(39.8)} auto 0`, display: "grid", gridTemplateColumns: "155fr 222fr", columnGap: u(6.5), padding: `0 ${u(18)} 0 ${u(18.5)}` }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: u(7) }}>
                      <Photo src={GAL[1]} focus="50% 25%" onClick={() => setLb(1)} style={{ width: "100%", aspectRatio: "155 / 262", borderRadius: "4px 0 0" }} />
                      <Photo src={GAL[2]} focus="50% 25%" onClick={() => setLb(2)} style={{ width: "100%", aspectRatio: "155 / 302", borderRadius: "0 0 100px 100px" }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <Photo src={GAL[3]} focus="50% 25%" onClick={() => setLb(3)} style={{ width: "100%", aspectRatio: "222 / 413", borderRadius: "0 70px 0 0" }} />
                      <p style={{ marginTop: 4, textAlign: "right", fontFamily: "'Times New Roman',Times,serif", fontSize: u(41), textTransform: "uppercase", lineHeight: 1.2, letterSpacing: u(3) }}>{T.whispers}</p>
                      <div style={{ marginTop: 4, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "center", aspectRatio: "222 / 99", padding: "0 8%", textAlign: "right", color: "#fff", backgroundColor: "var(--psp-ink)", borderRadius: "0 0 0 40px" }}>
                        <p style={{ fontSize: u(28), textTransform: "uppercase", lineHeight: 1.2, letterSpacing: u(3) }}>{T.affection}</p>
                        <p style={{ marginTop: 4, fontSize: u(14), textTransform: "uppercase", lineHeight: 1.2 }}>{T.twoHearts}<br />{T.oneLove}</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : GAL.length > 1 ? (
                <div className="psp-reveal" style={{ marginTop: u(30), padding: `0 ${u(18)}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: u(7) }}>
                  {GAL.slice(1).map((src, i) => <Photo key={src + i} src={src} focus={GPOS[i + 1] === "center" ? "50% 25%" : GPOS[i + 1]} onClick={() => setLb(i + 1)} style={{ aspectRatio: "3 / 4", width: "100%", borderRadius: i % 2 === 0 ? "40px 0" : "0 40px" }} />)}
                </div>
              ) : null}

              {carPhotos.length > 0 && (
                <>
                  <VLine style={{ marginTop: 40 }} />
                  <div className="psp-reveal" style={{ marginTop: 40 }}><Carousel photos={carPhotos} onOpen={(i) => setLb(i + 4)} /></div>
                </>
              )}
            </section>
          )}

          {/* XÁC NHẬN THAM DỰ */}
          {on("rsvp") && (
            <section className="psp-paper" style={{ position: "relative", padding: "40px 24px 24px", textAlign: "center" }}>
              <p className="psp-reveal" style={{ whiteSpace: "pre-line", fontSize: u(14), lineHeight: 1.6 }}>{T.rsvpText}</p>
              <button type="button" className="psp-reveal psp-btn" style={{ marginTop: 24, width: "100%", maxWidth: 360 }} onClick={(e) => { e.stopPropagation(); setRsvpDone(false); setDlg("rsvp"); }}>{T.rsvpOpen}</button>
            </section>
          )}

          {/* SỔ LƯU BÚT */}
          {on("guestbook") && (
            <section className="psp-paper" style={{ position: "relative", padding: "48px 24px 24px" }}>
              <h2 className="psp-reveal psp-sec-title lg">{T.guestbook}</h2>
              <form className="psp-reveal" style={{ margin: "24px auto 0", maxWidth: 360, display: "flex", flexDirection: "column", gap: 12 }} onSubmit={sendWish} onClick={(e) => e.stopPropagation()}>
                <input aria-label={T.wishName} className="psp-input" placeholder={T.wishName} required type="text" maxLength={500} value={wish.name} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                <textarea aria-label={T.wishText} className="psp-input" style={{ minHeight: 98, resize: "none" }} placeholder={T.wishText} required rows={3} maxLength={10000} value={wish.text} disabled={sending} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                {wishError && <p style={{ textAlign: "center", fontSize: 14, color: "#b3261e" }} role="alert">{wishError}</p>}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button type="button" onClick={suggest} disabled={sending} title={T.wishAi} aria-label={T.wishAi} style={{ width: 42, height: 42, flexShrink: 0, borderRadius: "50%", border: "1px solid var(--psp-ink)", fontSize: 16 }}>🪄</button>
                  <button type="submit" className="psp-btn" style={{ flex: 1 }} disabled={sending}>{sending ? T.wishSending : T.wishSend}</button>
                </div>
                {saved > 0 && <p key={saved} role="status" aria-live="polite" style={{ textAlign: "center", fontSize: 14 }}>{T.wishSaved}</p>}
              </form>
              <div className="psp-comments" style={{ margin: "32px auto 0", maxWidth: 360, maxHeight: 460, overflowY: "auto", paddingRight: 4, display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite" onClick={(e) => e.stopPropagation()}>
                {wishes.length === 0 ? (
                  <p style={{ padding: "24px 0", textAlign: "center", fontSize: 14 }}>{T.wishEmpty}</p>
                ) : (
                  <>
                    {visibleWishes.map((x, i) => (
                      <div className="psp-wish" key={`${x.at}-${i}`}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                          <span style={{ fontSize: 16, fontWeight: 600, overflowWrap: "anywhere" }}>{x.name}</span>
                          {fmtAt(x.at) && <span style={{ flexShrink: 0, fontSize: 12, opacity: 0.8 }}>{fmtAt(x.at)}</span>}
                        </div>
                        <p style={{ marginTop: 4, fontSize: 15, lineHeight: 1.7, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{x.text}</p>
                      </div>
                    ))}
                    {wishes.length > shown && (
                      <div style={{ paddingTop: 8, textAlign: "center" }}>
                        <button type="button" style={{ fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }} onClick={() => setShown((n) => n + PAGE)}>{T.more}</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          )}

          {/* HỘP MỪNG CƯỚI */}
          {on("gifts") && W.gifts.length > 0 && (
            <section className="psp-paper" style={{ position: "relative", padding: "48px 16px 16px", textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
              <h2 className="psp-reveal" style={{ fontSize: u(18), textTransform: "uppercase", lineHeight: 1.6, letterSpacing: "0.04em", fontWeight: 400 }}>{T.gifts}</h2>
              <div className="psp-reveal" style={{ marginTop: 8 }}>
                <button type="button" className="psp-present" onClick={() => { setGiftIdx(0); setDlg("gift"); }} aria-label={T.giftDialog}>
                  <Asset src={IMG.gift} className="psp-pulse" />
                </button>
              </div>
            </section>
          )}

          {/* CẢM ƠN */}
          <section className="psp-paper" style={{ position: "relative", textAlign: "center", paddingTop: u(44), paddingBottom: u(10) }}>
            {W.closing && <div className="psp-reveal" style={{ margin: `0 auto ${u(28)}`, maxWidth: u(390), padding: "0 24px", whiteSpace: "pre-line", fontSize: u(14), lineHeight: 1.6 }}>{W.closing}</div>}
            <Asset src={IMG.castle} className="psp-reveal" style={{ display: "block", width: "100%", height: u(137.6), objectFit: "fill" }} />
            <p className="psp-reveal" style={{ textAlign: "left", marginTop: u(-5.6), marginLeft: u(72.5), fontFamily: "var(--psp-script)", fontSize: u(43), lineHeight: 1.6 }}>{T.thanks}</p>
          </section>
          <footer className="psp-paper" style={{ height: 24 }} />
        </div>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && GAL.length > 0 && (
        <div className="psp-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + GAL.length - 1) % GAL.length); }} aria-label="Ảnh trước">‹</button>
          <img src={GAL[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % GAL.length); }} aria-label="Ảnh sau">›</button>
          <div className="cnt">{lb + 1} / {GAL.length}</div>
        </div>
      )}

      {/* HỘP THOẠI */}
      {dlg !== null && (
        <div className="psp-mo" onClick={() => setDlg(null)}>
          <div className="psp-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="psp-dlg-x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "rsvp" && (
              <>
                <div className="psp-dlg-head">{rsvpDone ? "Cảm ơn bạn" : T.rsvpOpen}</div>
                <div className="psp-dlg-body">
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
                      <div className="psp-rd">
                        {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                          <label key={v} className={rsvp.attend === v ? "on" : ""}>
                            <input type="radio" name="psp-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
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
                <div className="psp-dlg-head">{T.giftDialog}</div>
                <div className="psp-dlg-body">
                  {W.gifts.length > 1 && (
                    <div className="psp-seg">
                      {W.gifts.map((g, i) => <button key={i} type="button" className={giftIdx === i ? "on" : ""} onClick={() => setGiftIdx(i)}>{g.who}</button>)}
                    </div>
                  )}
                  <div className="psp-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR" /> : T.noQr}</div>
                  <div className="psp-bank">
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
