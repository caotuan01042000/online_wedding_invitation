"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cormorant_Garamond, Lora, Ms_Madi, The_Nautigal, Viaoda_Libre } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toMinimalismDoDam } from "./adapter";
import { useWishes } from "../../shared/useWishes";

const viaoda = Viaoda_Libre({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-mdd-viaoda" });
const nautigal = The_Nautigal({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-mdd-nautigal" });
const lora = Lora({ subsets: ["latin", "vietnamese"], variable: "--f-mdd-lora" });
const corm = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["600"], variable: "--f-mdd-corm" });
const madi = Ms_Madi({ subsets: ["latin"], weight: "400", variable: "--f-mdd-madi" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH TRANG TRÍ (đặt trong frontend/public/minimalism-do-dam/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   paper.webp          : giấy kem (nền trang + vân giấy trên các khối đỏ)
   castle.webp         : toà nhà phác thảo mờ (nền trang trí)
   flower.webp         : cụm hoa mẫu đơn (bay lơ lửng + parallax)
   envelope-back.webp  : phong bì mở (mặt sau) ở hero
   envelope-front.webp : nắp phong bì có dấu sáp (đè lên ảnh ở hero)
   papernote.webp      : tờ giấy ghi chú của sổ lưu bút
   camera.webp, cake.webp, cook.webp : icon trong lịch trình
   gift-envelope.webp  : bao lì xì ở khối quà mừng
   Ảnh bìa: kind "cover". Ảnh chính: "hero". Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/minimalismdodam/";
const IMG = {
  paper: `${B}paper.webp`,
  castle: `${B}castle.webp`, 
  flower: `${B}flower.webp`,
  envBack: `${B}envelope-back.webp`, 
  envFront: `${B}envelope-front.webp`, 
  note: `${B}papernote.webp`,
  camera: `${B}camera.webp`, 
  cake: `${B}cake.webp`, 
  cook: `${B}cook.webp`, 
  gift: `${B}gift-envelope.webp`,
};
const SCHEDULE_ICONS = [IMG.camera, IMG.cake, IMG.cook];

// Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#511419", eyebrow: "#590310", light: "#ece4d8", page: "#fff7eb", cream: "#f3e8de", gold: "#b58b2f" };

const T = {
  saveDate: "Save The Date", salutation: "Thân Mời", guest: "Quý khách", open: "Mở thiệp",
  info: "Thông tin lễ cưới", intro: "TRÂN TRỌNG BÁO TIN\nLỄ THÀNH HÔN CỦA CON CHÚNG TÔI",
  ceremonyAt: "LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI", atTime: "VÀO LÚC",
  album: "Album ảnh", reception: "Thông tin tiệc cưới", receptionAt: "Tiệc cưới sẽ diễn ra vào lúc:",
  guestArrival: "Đón khách", start: "Khai tiệc", countdown: "Cùng đếm ngược", addCal: "Thêm vào lịch",
  rsvpBtn: "Xác nhận tham dự", venueTitle: "Tiệc cưới sẽ tổ chức tại", directions: "Chỉ đường",
  dress: "Dress code", dressDefault: "Trang phục dự tiệc", schedule: "Lịch trình ngày cưới",
  guestbook: "Sổ lưu bút", namePh: "Tên của bạn", wishPh: "Lời chúc của bạn", wishSend: "GỬI LỜI CHÚC", sending: "ĐANG GỬI...",
  wishSaved: "Cảm ơn bạn! Lời chúc đã được lưu.", noWish: "Chưa có lời chúc nào. Hãy là người đầu tiên!",
  gifts: "Hộp quà mừng", tapOpen: "Nhấn để mở", saveQr: "Lưu QR", noQr: "QR",
  rsvpTitle: "Xác nhận tham dự", rsvpSend: "Gửi xác nhận", thanks: "Cảm ơn bạn",
  thankYou: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
  close: "Đóng", tapMusic: "Chạm để phát nhạc",
};

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];
const DEFAULT_DRESS = ["#511419", "#8C3A3F", "#C9A24A", "#ECE4D8"];

const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const HEART_CAL = "M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z";
const BURST_TONES = ["#7a1f26", "#a8323b", "#c9a24a", "#ece4d8"];
// Trái tim rơi ở màn hình bìa: vị trí cố định (không random) để tránh lệch SSR
const FALL = [
  { left: 82.23, tone: 1, size: 14.95, sway: 28.05, dur: 9.16, delay: 2.18 }, { left: 94.32, tone: 0, size: 22.38, sway: 0.51, dur: 12.47, delay: 1 },
  { left: 92.03, tone: 2, size: 19.22, sway: -28.06, dur: 10.68, delay: 0.81 }, { left: 29.11, tone: 1, size: 15.74, sway: 29.65, dur: 12.63, delay: 2.44 },
  { left: 90.14, tone: 0, size: 17.33, sway: -12.89, dur: 12.7, delay: 1.31 }, { left: 83.46, tone: 3, size: 18.35, sway: -25.83, dur: 12.48, delay: 0.01 },
  { left: 62.02, tone: 0, size: 15.91, sway: 4.73, dur: 10.87, delay: 0.03 }, { left: 36.17, tone: 2, size: 20.11, sway: 23.72, dur: 9.05, delay: 0.9 },
  { left: 48.42, tone: 0, size: 21.23, sway: 25.64, dur: 12.4, delay: 2.36 }, { left: 5.17, tone: 2, size: 12.32, sway: -15.57, dur: 11.91, delay: 0.09 },
  { left: 78.92, tone: 0, size: 13.41, sway: 5.17, dur: 10.78, delay: 2.36 }, { left: 28.24, tone: 3, size: 20.33, sway: -11.36, dur: 8.92, delay: 0.05 },
];

const CSS = `
.mdd{--p:#511419;--eb:#590310;--lt:#ece4d8;--pg:#fff7eb;--cr:#f3e8de;--gd:#b58b2f;
  --soft:color-mix(in srgb,var(--lt) 70%,transparent);--div:color-mix(in srgb,var(--lt) 40%,transparent);
  min-height:100vh;background:var(--pg);color:var(--p);font-family:"Baskerville","Times New Roman",serif;-webkit-font-smoothing:antialiased}
.mdd *{box-sizing:border-box}
.mdd :where(h1,h2,h3,h4,p,ol){margin:0;font-weight:400}
.mdd ol{list-style:none;padding:0}
.mdd img{max-width:none}
.mdd :focus-visible{outline:2px solid var(--gd);outline-offset:3px}
.f-times{font-family:"Times New Roman",serif}
.f-via{font-family:var(--f-mdd-viaoda,"Viaoda Libre"),"The Nautigal",cursive}
.f-nau{font-family:var(--f-mdd-nautigal,"The Nautigal"),cursive}
.f-lora{font-family:var(--f-mdd-lora,"Lora"),"Times New Roman",serif}
.f-corm{font-family:var(--f-mdd-corm,"Cormorant Garamond"),"Times New Roman",serif}
.f-madi{font-family:var(--f-mdd-madi,"Ms Madi"),cursive}

/* ===== keyframes ===== */
@keyframes drFloat{0%,to{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes mdd-spin{to{transform:rotate(360deg)}}
@keyframes mdd-dance{0%,to{height:20%}50%{height:100%}}
@keyframes mdd-bounce{0%,to{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes mdd-ping{0%{transform:scale(1);opacity:.6}75%,to{transform:scale(1.8);opacity:0}}
@keyframes mdd-fall{0%{transform:translateY(-8vh) translate(0) rotate(0);opacity:0}10%{opacity:.5}50%{transform:translateY(48vh) translate(var(--sway,20px)) rotate(180deg);opacity:.6}92%{opacity:.45}to{transform:translateY(105vh) translate(0) rotate(360deg);opacity:0}}
@keyframes mdd-pulse{0%,to{transform:translate(-50%,-50%) scale(1);box-shadow:0 4px 20px var(--sh)}50%{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 6px 35px var(--sh)}}
@keyframes mdd-shine{0%{left:-100%}50%,to{left:100%}}
@keyframes mdd-seal-break{0%{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1;filter:brightness(1)}30%{transform:translate(-50%,-50%) scale(1.15) rotate(5deg);opacity:.9;filter:brightness(1.3)}60%{transform:translate(-50%,-50%) scale(1.05) rotate(-3deg);opacity:.5;filter:brightness(1.5)}to{transform:translate(-50%,-50%) scale(0) rotate(15deg);opacity:0;filter:brightness(2)}}
@keyframes mdd-seal-ring{0%{transform:translate(-50%,-50%) scale(.8);opacity:.8}to{transform:translate(-50%,-50%) scale(2.5);opacity:0}}
@keyframes mdd-burst{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(var(--rs,15deg))}to{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6) rotate(var(--re,180deg))}}
@keyframes mdd-away{0%{transform:translateY(0) rotate(0);opacity:1}15%{transform:translateY(10px) rotate(.5deg);opacity:1}to{transform:translateY(-120vh) rotate(-2deg);opacity:0}}
@keyframes mdd-fly{0%{transform:scaleX(var(--fx,1));filter:blur(0);opacity:.7}40%{transform:scale(calc(var(--fx,1) * 1.6),1.6);filter:blur(2px);opacity:.5}to{transform:scale(calc(var(--fx,1) * 3),3);filter:blur(10px);opacity:0}}
@keyframes mdd-bob{0%,to{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(1.2deg)}}
@keyframes mdd-hint{0%,to{transform:translate(-50%)}50%{transform:translate(-50%,4px)}}
@keyframes mdd-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

/* ===== BÌA (phong bì) ===== */
.mdd-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;
  background:linear-gradient(to bottom right,#6e1a20,#511419,#380a0e)}
.mdd-intro.opening{pointer-events:none}
.mdd-fall{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
.mdd-fall>div{position:absolute;top:-30px;animation:mdd-fall var(--d) ease-in-out var(--dl) infinite}
.mdd-fall svg,.mdd-pt svg{display:block}
.mdd-burst{position:absolute;inset:0;z-index:100;pointer-events:none}
.mdd-pt{position:absolute;left:50%;top:50%}
.mdd-envwrap{position:relative;z-index:10}
.mdd-envwrap.away{animation:mdd-away .8s ease-in forwards}
.mdd-env{position:relative;width:310px}
@media(min-width:640px){.mdd-env{width:340px}}
@media(min-width:768px){.mdd-env{width:520px}}
@media(min-width:1024px){.mdd-env{width:600px}}
.mdd-seal{--sh:rgba(81,20,25,.5);position:absolute;left:50%;top:50px;z-index:30;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;
  transform:translate(-50%,-50%);background:radial-gradient(circle at 30% 30%,#511419,rgb(51,0,0));
  box-shadow:0 4px 20px rgba(81,20,25,.5),inset 0 2px 4px rgba(255,255,255,.3);animation:mdd-pulse 2s ease-in-out infinite}
.mdd-seal.go{animation:mdd-seal-break .5s cubic-bezier(.4,0,.2,1) forwards}
.mdd-seal svg{width:28px;height:28px;fill:#f3e8de}
.mdd-ring{position:absolute;left:50%;top:50px;z-index:29;width:56px;height:56px;border-radius:50%;border:3px solid var(--p);pointer-events:none;animation:mdd-seal-ring .6s ease-out forwards}
.mdd-card{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2),0 0 40px rgba(81,20,25,.15)}
.mdd-cardbg{position:absolute;inset:0;overflow:hidden;border-radius:8px;background:rgba(255,250,243,.96);border:1px solid rgba(81,20,25,.15);clip-path:inset(0 round 8px)}
.mdd-cardbg .glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center top,rgba(81,20,25,.2) 0%,transparent 70%)}
.mdd-dec{position:absolute;pointer-events:none;display:block}
.mdd-dec img{display:block;height:144px;width:auto;object-fit:contain;pointer-events:none}
@media(min-width:768px){.mdd-dec img{height:280px}}
.mdd-dec.a{top:-5%;left:-10px;transform:translateX(-6%)}
.mdd-dec.b{bottom:-5%;right:-10px;transform:translateX(6%)}
.mdd-dec.a img{opacity:.8;transform:rotate(25deg)}
.mdd-dec.b img{opacity:.8;transform:rotate(-25deg) scaleX(-1)}
@media(min-width:768px){.mdd-dec.a{top:-2%;transform:translateX(-11%)}.mdd-dec.b{bottom:35%;transform:translateX(11%)}}
.mdd-fly{position:absolute;pointer-events:none}
.mdd-fly img{display:block;height:144px;width:auto;animation:mdd-fly 1.2s ease-in forwards}
@media(min-width:768px){.mdd-fly img{height:280px}}
.mdd-fly.a{top:-5%;left:-10px;transform:translateX(-6%)}
.mdd-fly.b{bottom:-5%;right:-10px;transform:translateX(6%)}
.mdd-fly.a img{opacity:.8;transform:rotate(25deg)}
.mdd-fly.b img{transform:rotate(-25deg)}
@media(min-width:768px){.mdd-fly.a{top:-2%;transform:translateX(-11%)}.mdd-fly.b{bottom:35%;transform:translateX(11%)}}
.mdd-in{position:relative;z-index:10;padding:112px 24px 56px;text-align:center}
@media(min-width:768px){.mdd-in{padding:96px 24px 32px}}
.mdd-in h1{display:flex;flex-direction:column;align-items:center;margin-bottom:8px;font-size:30px;line-height:1.15;color:var(--p)}
.mdd-in h1 b{font-size:18px;line-height:1;font-weight:400;font-family:"Baskerville","Times New Roman",serif}
@media(min-width:640px){.mdd-in h1{font-size:36px}.mdd-in h1 b{font-size:20px}}
.mdd-orn{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px}
.mdd-orn i{display:block;height:1px;width:40px}
.mdd-orn i:first-child{background:linear-gradient(to right,transparent,#511419)}
.mdd-orn i:last-child{background:linear-gradient(to left,transparent,#511419)}
.mdd-orn span{font-size:14px;opacity:.7}
.mdd-idate{margin-bottom:20px;font-size:18px;color:rgba(81,20,25,.72)}
.mdd-greet{max-width:300px;margin:0 auto 24px;color:rgba(81,20,25,.72)}
@media(min-width:768px){.mdd-greet{max-width:380px}}
.mdd-greet p{margin-bottom:8px;font-size:18px;font-weight:300}
.mdd-greet h2{display:inline-block;max-width:100%;padding:10px 20px;border-radius:12px;background:rgba(81,20,25,.1);font-size:18px;font-weight:600;overflow-wrap:anywhere}
.mdd-open{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;width:fit-content;margin:0 auto;padding:10px 32px;border:0;border-radius:999px;
  background:var(--p);color:#f3e8de;font-size:18px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(81,20,25,.35);-webkit-user-select:none;user-select:none}
.mdd-open:disabled{cursor:not-allowed}
.mdd-open i{position:absolute;top:0;height:100%;width:32px;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:mdd-shine 3s ease-in-out infinite}

/* ===== TRANG ===== */
.mdd-sheet{position:relative;width:100%;max-width:480px;margin:0 auto;overflow:hidden;isolation:isolate;background:var(--pg);color:var(--p)}
@media(min-width:768px){.mdd-sheet{max-width:900px;border:1px solid rgba(81,20,25,.13)}}
.mdd-paper{position:absolute;inset:0;z-index:0;pointer-events:none;background:url(${IMG.paper}) top center/100% auto;mix-blend-mode:multiply;opacity:.5}
.mdd-z{position:relative;z-index:10}
.mdd-clip{overflow-x:clip}
.mdd-ghost{position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;object-fit:contain;opacity:.1}
.mdd-fl{position:absolute;display:block;pointer-events:none}
.mdd-fl>span{display:block;animation:drFloat var(--fd,5s) ease-in-out var(--fdl,0s) infinite;will-change:transform}
.mdd-fl img{display:block;width:100%;object-fit:contain;filter:drop-shadow(3px 4px 3px rgba(0,0,0,.3))}

.mdd-head{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;overflow-x:clip;padding:60px 36px 56px;text-align:center}
.mdd-eyebrow{position:relative;z-index:10;white-space:pre-line;font-size:15px;text-transform:uppercase;color:var(--eb);letter-spacing:.16em;font-weight:600}
.mdd-hero{position:relative;z-index:10;width:82%;max-width:330px;margin-top:96px}
.mdd-hero>div{position:relative;aspect-ratio:333/384}
.mdd-hero .bk,.mdd-hero .fr{position:absolute;left:0;width:100%;pointer-events:none}
.mdd-hero .bk{top:0;z-index:10}
.mdd-hero .fr{bottom:0;z-index:30}
.mdd-polaroid{position:absolute;left:33%;top:-2%;z-index:20;width:64%;animation:drFloat 6.5s ease-in-out .4s infinite;will-change:transform}
.mdd-polaroid>div{aspect-ratio:221/309;transform:rotate(12deg);border:7px solid #fff;background:#fff;box-shadow:2px 2px 4px rgba(0,0,0,.25)}
.mdd-polaroid img{display:block;width:100%;height:100%;object-fit:cover}
.mdd-names{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;gap:22px;margin-top:64px}
.mdd-names p{font-size:clamp(38px,11vw,46px);line-height:1;color:var(--p)}
.mdd-names span{position:absolute;top:37%;transform:translateY(-50%);font-size:92px;line-height:1;color:rgba(81,20,25,.15);pointer-events:none}
@media(min-width:768px){
  .mdd-eyebrow{font-size:18px}.mdd-hero{margin-top:112px;max-width:420px}.mdd-names{margin-top:80px}
  .mdd-names p{font-size:58px}.mdd-names span{font-size:120px}
}

.mdd-sec{position:relative;z-index:10;margin:0 auto;width:88%;max-width:420px}
@media(min-width:768px){.mdd-sec{max-width:560px}}
.mdd-panel{position:relative;overflow:hidden;border-radius:13px;padding:36px 20px 40px;text-align:center;box-shadow:4px 4px 10px rgba(0,0,0,.25)}
.mdd-panel.sm{border-radius:10px;padding:36px 20px}
.mdd-panel.sch{border-radius:10px;padding:36px 24px}
.mdd-pbg{position:absolute;inset:0;border-radius:inherit;background:var(--p)}
.mdd-ptx{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;mix-blend-mode:multiply;opacity:.4;pointer-events:none}
.mdd-pin{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;gap:24px}
.mdd-h2{position:relative;z-index:10;text-align:center;text-transform:uppercase;font-family:"Times New Roman",serif;font-weight:700;font-size:20px;letter-spacing:.03em;color:var(--lt)}
.mdd-h2.dark{color:var(--p)}
@media(min-width:768px){.mdd-h2.big{font-size:26px}}

.mdd-fam{position:relative;display:grid;grid-template-columns:1fr auto 1fr;gap:3px 32px;color:var(--lt)}
.mdd-fam>div{display:flex;flex-direction:column;align-items:center;min-width:0;text-align:center}
.mdd-fam .t{font-size:12px;color:var(--soft)}
.mdd-fam .n{font-size:13px;font-weight:600;overflow-wrap:anywhere}
.mdd-fam .a{margin-top:4px;font-size:10px;line-height:1.2;white-space:pre-line;color:var(--soft)}
.mdd-fam .v{align-self:center;width:1px;height:50px;background:var(--div)}
.mdd-intro-txt{white-space:pre-line;font-size:16px;line-height:1.5;color:var(--lt)}
.mdd-pair{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;min-width:0;text-align:center}
.mdd-pair h3{display:flex;align-items:center;justify-content:center;width:80%;min-height:80px;white-space:nowrap;line-height:52px;color:var(--lt)}
.mdd-pair .rk{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:var(--soft);font-family:"Baskerville","Times New Roman",serif}
.mdd-pair .amp{font-size:35px;line-height:1.2;color:var(--lt)}
.mdd-cer{display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.mdd-cer .lb{white-space:pre-line;font-size:16px;color:var(--soft)}
.mdd-row{display:flex;align-items:center;justify-content:space-between;width:100%;max-width:180px;font-size:13px;text-transform:uppercase;color:var(--soft)}
.mdd-row.w{max-width:130px;min-width:max-content;gap:12px;white-space:nowrap}
.mdd-date{display:flex;align-items:center;justify-content:center;gap:16px;color:var(--lt);font-family:"Times New Roman",serif}
.mdd-date b{font-weight:400;font-size:40px;line-height:1}
.mdd-date i{display:block;width:1px;height:46px;background:color-mix(in srgb,var(--lt) 45%,transparent)}
.mdd-date div{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left}
.mdd-date .m{font-size:14px;text-transform:uppercase}
.mdd-date .y{font-size:14px;text-transform:uppercase}
.mdd-date.rc .m{font-size:12px}.mdd-date.rc .y{font-size:18px;text-transform:none}
.mdd-lunar{font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:var(--soft)}
@media(min-width:768px){
  .mdd-fam .n{font-size:14px}.mdd-intro-txt{font-size:20px}.mdd-pair h3{line-height:60px}
  .mdd-cer{gap:20px}.mdd-cer .lb{font-size:18px}.mdd-row{max-width:210px;font-size:15px}
  .mdd-date b{font-size:46px}.mdd-date .m,.mdd-date .y{font-size:18px}.mdd-date.rc .m{font-size:16px}.mdd-date.rc .y{font-size:24px}.mdd-lunar{font-size:14px}
}
.mdd-rc h3.q{font-size:16px;text-transform:uppercase;color:var(--lt)}
.mdd-times{display:flex;align-items:center;justify-content:center;gap:32px;margin-top:16px}
.mdd-times div{display:flex;flex-direction:column;align-items:center}
.mdd-times span{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--soft)}
.mdd-times b{margin-top:4px;font-size:18px;font-weight:500;color:var(--lt)}
.mdd-cd{display:flex;flex-direction:column;align-items:center;margin-top:16px}
.mdd-cd h2{font-size:16px;color:var(--soft)}
.mdd-cd div{margin-top:8px;font-size:14px;color:var(--lt);text-align:center}
@media(min-width:768px){.mdd-rc h3.q{font-size:20px}.mdd-times b{font-size:20px}.mdd-cd div{font-size:18px}}
.mdd-cta{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;padding:8px 24px;background:var(--lt);color:var(--p);font:inherit;font-size:14px;letter-spacing:.025em;cursor:pointer;transition:transform .2s}
.mdd-cta:hover{transform:scale(1.03)}
.mdd-ul{display:inline-flex;align-items:center;justify-content:center;margin-top:12px;border:0;background:none;color:var(--lt);font-size:14px;text-decoration:underline;text-underline-offset:4px;font-family:"Times New Roman",serif}

/* lịch */
.mdd-cal{width:fit-content;max-width:100%;margin:12px auto 0;overflow:hidden;border-radius:10px;padding:8px 16px 16px;background:#ece4d8}
.mdd-cal>div{width:280px;margin:0 auto;overflow:hidden;border-radius:8px;color:var(--p)}
@media(min-width:768px){.mdd-cal>div{width:330px}}
.mdd-cal .ttl{padding:10px 0;text-align:center;font-size:25px;border-bottom:1px solid color-mix(in srgb,var(--p) 27%,transparent)}
.mdd-cal .wk,.mdd-cal .ds{display:grid;grid-template-columns:repeat(7,1fr)}
.mdd-cal .wk{border-bottom:2px solid var(--p)}
.mdd-cal .wk div{padding:6px 0;text-align:center;font-size:10px;font-weight:500;opacity:.6}
.mdd-cal .ds{row-gap:2px;padding:8px 4px}
.mdd-cal .ds>div{display:flex;align-items:center;justify-content:center;height:30px;font-size:12px}
.mdd-cal .hl{position:relative;display:flex;align-items:center;justify-content:center;width:26px;height:24px}
.mdd-cal .hl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mdd-cal .hl span{position:relative;z-index:1;font-size:11px;font-weight:700}
@media(min-width:768px){.mdd-cal .wk div{font-size:11px}.mdd-cal .ds>div{height:34px;font-size:13px}.mdd-cal .hl{width:30px;height:28px}.mdd-cal .hl span{font-size:12px}}

/* album 3D */
.mdd-gal{position:relative;z-index:10;overflow-x:clip}
.mdd-galin{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;padding:40px 24px 40px}
.mdd-cf{position:relative;z-index:10;width:100%;max-width:380px;margin-top:20px}
@media(min-width:768px){.mdd-cf{max-width:600px}}
.mdd-cf .stage{position:relative;height:340px;touch-action:pan-y}
@media(min-width:768px){.mdd-cf .stage{height:520px}}
.mdd-cf .persp{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;perspective:1000px}
.mdd-cf .it{position:absolute;height:92%;overflow:hidden;border-radius:16px;cursor:pointer;background:#e9dfd3;box-shadow:0 20px 25px -5px rgba(0,0,0,.2),0 8px 10px -6px rgba(0,0,0,.2);
  transition:transform 1100ms ease-in-out,opacity 1100ms ease-in-out;will-change:transform;backface-visibility:hidden}
.mdd-cf .it.c{box-shadow:0 0 0 2px rgba(81,20,25,.35),0 20px 25px -5px rgba(0,0,0,.2)}
.mdd-cf .it img{display:block;width:100%;height:100%;object-fit:cover}
.mdd-cf .ar{display:none;position:absolute;top:50%;z-index:200;width:32px;height:32px;transform:translateY(-50%);align-items:center;justify-content:center;border:0;border-radius:50%;background:rgba(81,20,25,.18);color:var(--p);cursor:pointer}
.mdd-cf .ar:hover{background:rgba(81,20,25,.3)}
.mdd-cf .ar.l{left:0}.mdd-cf .ar.r{right:0}
@media(min-width:768px){.mdd-cf .ar{display:flex}}
.mdd-cf .dots{display:flex;justify-content:center;gap:6px;margin-top:12px}
.mdd-cf .dots button{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:var(--p);opacity:.25;cursor:pointer;transition:all .3s}
.mdd-cf .dots button.on{width:24px;opacity:.7}
.mdd-cf .cnt{margin-top:12px;text-align:center;font-size:14px;opacity:.6;font-variant-numeric:tabular-nums}
.mdd-lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px;background:rgba(20,4,6,.93);animation:mdd-in .25s ease}
.mdd-lb img{max-width:min(86vw,900px);max-height:84vh;border-radius:8px;object-fit:contain;box-shadow:0 0 0 2px rgba(236,228,216,.4)}
.mdd-lb button{border:0;background:none;color:#fff;font-size:34px;line-height:1;cursor:pointer;padding:8px}
.mdd-lb .x{position:absolute;top:10px;right:14px}
.mdd-lb .n{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#ece4d8;font-size:14px}

/* bản đồ + dress code */
.mdd-venue{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;padding:32px 24px 32px}
.mdd-venue h3{text-transform:uppercase;font-family:"Times New Roman",serif;font-weight:700;font-size:20px;letter-spacing:.03em}
.mdd-venue .ad{max-width:260px;margin:8px auto 0;white-space:pre-line;text-align:center;font-size:12px;line-height:1.6;color:rgba(81,20,25,.8)}
.mdd-venue iframe{display:block;width:100%;max-width:338px;height:268px;margin-top:12px;border:1px solid var(--p);border-radius:15px;overflow:hidden}
.mdd-dir{display:inline-flex;align-items:center;gap:8px;margin-top:16px;padding:8px 20px;border-radius:999px;background:var(--p);color:#f3e8de;text-decoration:none;font-size:14px;font-weight:600;transition:transform .2s}
.mdd-dir:hover{transform:scale(1.03)}
.mdd-dir svg{width:16px;height:16px}
@media(min-width:768px){.mdd-venue .ad{max-width:440px;font-size:14px}.mdd-venue iframe{max-width:560px;height:380px}.mdd-dir{font-size:16px}}
.mdd-dress{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;gap:20px;padding:40px 24px}
.mdd-dress h2{text-align:center;text-transform:uppercase;font-family:"Times New Roman",serif;font-weight:700;font-size:20px;letter-spacing:.03em}
.mdd-dress p{white-space:pre-line;text-align:center;font-size:14px;color:rgba(81,20,25,.8);font-family:"Times New Roman",serif}
.mdd-dots{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}
.mdd-dots i{display:block;width:40px;height:40px;border-radius:50%;box-shadow:0 4px 6px -1px rgba(0,0,0,.2),0 2px 4px -2px rgba(0,0,0,.2)}
@media(min-width:768px){.mdd-dress{padding:48px 40px}.mdd-dress h2{font-size:26px}.mdd-dress p{font-size:16px}.mdd-dots{gap:24px}.mdd-dots i{width:48px;height:48px}}

/* lịch trình */
.mdd-tl{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);align-items:center;gap:32px 24px;width:100%;max-width:460px;margin:0 auto;font-family:"Times New Roman",serif}
.mdd-tl li{display:contents}
.mdd-tl .t{padding-top:2px;text-align:right;font-size:16px;line-height:1.35;letter-spacing:.025em;font-variant-numeric:tabular-nums;color:var(--lt)}
.mdd-tl .t em{position:relative;display:inline-block;font-style:normal}
.mdd-tl .t em img{position:absolute;top:50%;right:100%;margin-right:30px;width:40px;height:40px;transform:translateY(-50%);object-fit:contain}
.mdd-tl .m{position:relative;display:flex;align-items:center;justify-content:center;align-self:stretch}
.mdd-tl .m u{position:absolute;left:50%;width:1px;transform:translateX(-50%);top:-32px;bottom:-32px;background:var(--div)}
.mdd-tl .m u.f{top:50%}.mdd-tl .m u.l{bottom:50%}
.mdd-tl .m b{position:relative;display:block;width:10px;height:10px;border-radius:50%;background:var(--lt);box-shadow:color-mix(in srgb,var(--lt) 13%,transparent) 0 0 0 2px}
.mdd-tl .n{font-size:13px;color:var(--soft)}
@media(min-width:768px){.mdd-tl{gap:40px 32px}.mdd-tl .t{font-size:17px}.mdd-tl .n{font-size:15px}.mdd-tl .m u{top:-40px;bottom:-40px}.mdd-tl .m u.f{top:50%}.mdd-tl .m u.l{bottom:50%}}

/* sổ lưu bút */
.mdd-gb{container-type:inline-size;position:relative;z-index:10;overflow-x:clip}
.mdd-note{position:absolute;left:50%;top:-15px;width:120%;max-width:650px;transform:translateX(-50%);object-fit:contain;opacity:.95;pointer-events:none;filter:drop-shadow(4px 4px 4px rgba(0,0,0,.25))}
@media(min-width:768px){.mdd-note{top:-30px}}
.mdd-gbs{position:relative;z-index:10;padding:74px 24px 32px;font-family:"Times New Roman",serif}
@media(min-width:768px){.mdd-gbs{padding-top:120px}}
.mdd-gbs h2{position:relative;transform:translateY(16px);text-align:center;text-transform:uppercase;font-weight:700;font-size:20px;letter-spacing:.03em}
@media(min-width:768px){.mdd-gbs h2{font-size:24px}}
.mdd-form{margin:24px auto 0;width:100%;max-width:280px}
@media(min-width:768px){.mdd-form{max-width:380px}}
.mdd-form>div{padding:16px}
.mdd-form input,.mdd-form textarea{display:block;width:100%;border:1px solid var(--p);border-radius:8px;padding:12px 16px;background:transparent;color:var(--p);font:inherit;font-size:14px}
.mdd-form input{margin-bottom:16px}
.mdd-form textarea{height:56px;resize:none}
.mdd-form input::placeholder,.mdd-form textarea::placeholder{color:var(--p);opacity:.55}
@media(max-width:767px){.mdd-form input,.mdd-form textarea{font-size:16px}}
@media(min-width:768px){.mdd-form textarea{height:110px}}
.mdd-form .bar{display:flex;align-items:center;justify-content:space-between;margin-top:5px}
.mdd-form .wand{border:0;border-radius:8px;padding:8px;background:rgba(81,20,25,.1);color:var(--p);font-size:16px;line-height:1;cursor:pointer;transition:transform .2s}
.mdd-form .wand:hover{transform:scale(1.1)}
.mdd-form .go{border:0;border-radius:999px;padding:8px 24px;background:var(--p);color:#ded9d7;font:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:transform .2s}
.mdd-form .go:hover{transform:scale(1.05)}
.mdd-form button:disabled{opacity:.6;cursor:not-allowed}
.mdd-notice{margin:24px auto 0;max-width:280px;border:1px solid rgba(81,20,25,.6);border-radius:8px;padding:12px 16px;background:#f3e8de;text-align:center;font-size:14px;box-shadow:0 1px 3px rgba(0,0,0,.2)}
@media(min-width:768px){.mdd-notice{max-width:380px}}
.mdd-wl{margin:32px auto 0;max-height:500px;width:100%;max-width:100%;overflow-y:auto;padding-right:8px;display:flex;flex-direction:column;gap:12px}
@media(min-width:768px){.mdd-wl{max-width:600px}}
.mdd-wl.has{margin-top:max(60px,calc(109.3cqw - 333px))}
@media(min-width:768px){.mdd-wl.has{margin-top:110px}}
@media(max-width:424px){.mdd-wl.none{margin-top:60px}}
.mdd-wl .no{text-align:center;font-size:14px;opacity:.7}
.mdd-wl article{border:1px solid rgba(81,20,25,.33);border-radius:8px;padding:16px;background:rgba(255,255,255,.55);font-size:14px;animation:mdd-in .5s ease both}
.mdd-wl article header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.mdd-wl article b{font-weight:600}
.mdd-wl article time{font-size:12px;opacity:.7;white-space:nowrap}
.mdd-wl article p{margin-top:8px;line-height:1.6;overflow-wrap:anywhere}

/* quà mừng + chân trang */
.mdd-giftwrap{position:relative;z-index:10;overflow-x:clip}
.mdd-gift{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px 24px 40px}
.mdd-pkt{position:relative;display:block;margin-top:20px;border:0;background:none;padding:0;cursor:pointer}
.mdd-pkt img{display:block;width:150px;height:auto;filter:drop-shadow(4px 8px 6px rgba(0,0,0,.3));animation:mdd-bob 4s ease-in-out infinite}
.mdd-pkt .sp{position:absolute;color:var(--gd);animation:drFloat 2.4s ease-in-out infinite;pointer-events:none}
.mdd-pkt .hint{position:absolute;left:50%;bottom:-22px;white-space:nowrap;font-size:12px;letter-spacing:.06em;animation:mdd-hint 1.6s ease-in-out infinite;color:var(--p)}
.mdd-foot{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;padding:0 24px 40px;text-align:center}
.mdd-foot span{display:block;white-space:pre-line;font-size:12px;font-family:"Times New Roman",serif}
@media(min-width:768px){.mdd-foot span{max-width:560px;font-size:13px}.mdd-pkt img{width:180px}}

/* dialog */
.mdd-mo{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(40,8,12,.6);backdrop-filter:blur(2px);animation:mdd-in .2s ease}
.mdd-dlg{position:relative;width:100%;max-width:440px;max-height:88svh;overflow:auto;padding:28px 24px 24px;border-radius:14px;background:var(--pg);color:var(--p);box-shadow:0 20px 70px rgba(0,0,0,.45);font-family:"Times New Roman",serif}
.mdd-dlg .x{position:absolute;right:8px;top:6px;width:40px;height:40px;border:0;background:none;color:var(--p);font:30px/1 Georgia,serif;cursor:pointer}
.mdd-dlg h2{text-align:center;text-transform:uppercase;font-weight:700;font-size:20px;letter-spacing:.03em}
.mdd-dlg .sub{text-align:center;margin-top:8px;font-size:15px;opacity:.8}
.mdd-dlg label{display:block;margin-top:16px;font-size:15px}
.mdd-dlg input[type=text],.mdd-dlg select{display:block;width:100%;margin-top:6px;min-height:44px;padding:8px 12px;border:1px solid var(--p);border-radius:8px;background:transparent;color:var(--p);font:inherit;font-size:16px}
.mdd-rd{display:flex;gap:10px;margin-top:16px}
.mdd-rd label{flex:1;margin:0;text-align:center;border:1px solid var(--p);border-radius:8px;padding:10px 4px;cursor:pointer;font-size:14px}
.mdd-rd label.on{background:var(--p);color:#f3e8de}
.mdd-rd input{position:absolute;opacity:0;width:0;height:0}
.mdd-dlg .acts{display:flex;justify-content:center;margin-top:20px}
.mdd-dlg .btn{min-height:44px;border:0;border-radius:999px;padding:0 28px;background:var(--p);color:#f3e8de;font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.mdd-cards{display:flex;justify-content:center;gap:16px;margin-top:18px}
.mdd-cards>div{display:flex;flex:1;max-width:180px;flex-direction:column;align-items:center;text-align:center}
.mdd-cards h3{min-height:2rem;margin-bottom:8px;font-size:13px;font-weight:600}
.mdd-cards .qr{display:flex;align-items:center;justify-content:center;width:128px;height:128px;padding:8px;border:2px solid rgba(81,20,25,.125);border-radius:12px;background:#fff;box-shadow:0 4px 6px -1px rgba(0,0,0,.15);font-size:11px}
@media(min-width:480px){.mdd-cards .qr{width:150px;height:150px}}
.mdd-cards .qr img{width:100%;height:100%;object-fit:contain}
.mdd-cards p{margin-top:4px;font-size:12px}
.mdd-cards p.no{font-family:ui-monospace,Menlo,monospace}
.mdd-cards a{margin-top:8px;display:inline-block;border-radius:999px;padding:4px 12px;background:rgba(81,20,25,.08);color:var(--p);font-size:12px;font-weight:500;text-decoration:none}

/* nhạc */
.mdd-mus{position:fixed;right:16px;bottom:56px;z-index:40}
.mdd-mus .tip{position:absolute;right:0;bottom:56px;animation:mdd-bounce 2s ease-in-out infinite}
.mdd-mus .tip div{position:relative;white-space:nowrap;border-radius:8px;padding:8px 12px;background:var(--p);color:#fff;font-size:14px;font-weight:500;box-shadow:0 10px 15px -3px rgba(0,0,0,.25)}
.mdd-mus .tip div:after{content:"";position:absolute;bottom:-8px;right:16px;border:6px solid transparent;border-bottom:0;border-top:8px solid var(--p)}
.mdd-mus .ping{position:absolute;inset:0;border-radius:50%;background:var(--p);opacity:.6;animation:mdd-ping 1.5s cubic-bezier(0,0,.2,1) infinite}
.mdd-mus button{position:relative;width:48px;height:48px;border:0;padding:0;border-radius:50%;cursor:pointer;box-shadow:0 10px 15px -3px rgba(0,0,0,.3);transition:transform .2s}
.mdd-mus button:hover{transform:scale(1.1)}.mdd-mus button:active{transform:scale(.95)}
.mdd-mus .disc{position:absolute;inset:0;border-radius:50%;background:linear-gradient(to right bottom,#511419cc,#511419,#511419dd)}
.mdd-mus .disc.spin{animation:mdd-spin 3s linear infinite}
.mdd-mus .disc:before{content:"";position:absolute;inset:4px;border-radius:50%;border:1px solid rgba(255,255,255,.2)}
.mdd-mus .disc:after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(to top right,rgba(255,255,255,.3),transparent 50%)}
.mdd-mus .ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.mdd-mus .eq{display:flex;align-items:flex-end;gap:2px;height:16px}
.mdd-mus .eq i{display:block;width:4px;border-radius:999px;background:#fff;animation:mdd-dance .4s ease-in-out infinite}
.mdd-mus .eq i:nth-child(2){animation-delay:.1s}.mdd-mus .eq i:nth-child(3){animation-delay:.2s}.mdd-mus .eq i:nth-child(4){animation-delay:.3s}
.mdd-mus svg{width:20px;height:20px;fill:#fff}

@media (prefers-reduced-motion:reduce){
  .mdd-fall>div,.mdd-seal,.mdd-open i,.mdd-polaroid,.mdd-fl>span,.mdd-pkt img,.mdd-pkt .sp,.mdd-pkt .hint,.mdd-mus .tip,.mdd-mus .ping,.mdd-mus .disc.spin,.mdd-mus .eq i{animation:none}
  .mdd-cf .it{transition:none}
}
`;

/* ============================ helpers ============================ */
const num = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
const pad = (n: number) => String(n).padStart(2, "0");

function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    d,
    y: num(d, { year: "numeric" }),
    m: num(d, { month: "numeric" }),
    day: num(d, { day: "numeric" }),
    weekday: new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d),
  };
}

const isLight = (hex: string) => {
  const h = hex.replace("#", "");
  if (h.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (299 * r + 587 * g + 114 * b) / 1000 > 200;
};

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tiếng "ting" nhỏ khi mở thiệp (không cần file âm thanh)
function chime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    const tone = (freq: number, at: number, peak: number, len: number, type: OscillatorType = "sine") => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.connect(g); g.connect(ctx.destination);
      o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, at + len);
      o.start(at); o.stop(at + len);
    };
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t0 + 0.1 * i, 0.035 - 0.005 * i, 1.8));
    [1567.98, 2093].forEach((f, i) => tone(f, t0 + 0.35 + 0.1 * i, 0.015, 1.2));
    window.setTimeout(() => ctx.close().catch(() => {}), 3500);
  } catch { /* trình duyệt không hỗ trợ: bỏ qua */ }
}

// Hoa bay theo cuộn trang: dịch tối đa `max` px, tốc độ `f` * scrollY
function useParallax() {
  const items = useRef(new Map<HTMLElement, { f: number; max: number }>());
  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const y = window.scrollY;
      items.current.forEach((c, el) => { el.style.transform = `translateY(${Math.min(y * c.f, c.max)}px)`; });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", onScroll, { passive: true });
    const map = items.current;
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); map.clear(); };
  }, []);
  return useCallback((f: number, max = 40) => (el: HTMLElement | null) => { if (el) items.current.set(el, { f, max }); }, []);
}

// Co chữ cho vừa một dòng (tên đầy đủ dài thì nhỏ lại, tối thiểu `min`)
function useFit(text: string, max: number, min: number) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [size, setSize] = useState(max);
  useEffect(() => {
    const el = ref.current;
    if (!el || !text) return;
    let dead = false;
    const ctx = document.createElement("canvas").getContext("2d");
    const run = () => {
      if (dead || !ctx) return;
      const w = el.clientWidth;
      if (!w) return;
      ctx.font = `100px ${getComputedStyle(el).fontFamily}`;
      const tw = ctx.measureText(text).width;
      if (!tw) return;
      setSize(Math.max(min, Math.min(max, Math.floor((w * 0.95 * 100) / tw))));
    };
    document.fonts?.ready.then(() => requestAnimationFrame(run));
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(run) : null;
    ro?.observe(el);
    return () => { dead = true; ro?.disconnect(); };
  }, [text, max, min]);
  return [ref, size] as const;
}

// Ảnh trang trí: thiếu file thì ẩn, không để lại icon ảnh vỡ.
function Asset({ src, className, style, eager }: { src: string; className?: string; style?: React.CSSProperties; eager?: boolean }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading={eager ? undefined : "lazy"} decoding="async" onError={() => setBad(true)} />;
}

const Heart = ({ size }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden><path d={HEART} /></svg>
);

function Countdown({ target }: { target: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (left === 0) return null;
  const s = left === null ? null : Math.floor(left / 1000);
  const text = s === null ? "…" : `${Math.floor(s / 86400)} ngày ${Math.floor((s % 86400) / 3600)} giờ ${Math.floor((s % 3600) / 60)} phút ${s % 60} giây`;
  return (
    <div className="mdd-cd">
      <h2>{T.countdown}</h2>
      <div suppressHydrationWarning>{text}</div>
    </div>
  );
}

function CalendarGrid({ y, m, hl, outline }: { y: number; m: number; hl: number; outline?: number }) {
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // tuần bắt đầu từ thứ Hai
  const cell = (n: number, mode: "fill" | "line") => (
    <div className="hl">
      <svg viewBox="0 0 24 22" style={mode === "fill" ? { fill: "var(--p)" } : { fill: "none", stroke: "var(--p)", strokeWidth: 1.5 }} aria-hidden><path d={HEART_CAL} /></svg>
      <span style={{ color: mode === "fill" ? "#fff" : "var(--p)" }}>{n}</span>
    </div>
  );
  return (
    <div className="mdd-cal">
      <div>
        <div className="ttl f-nau">Tháng {m} / {y}</div>
        <div className="wk">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => <div key={w}>{w}</div>)}</div>
        <div className="ds">
          {Array.from({ length: lead }, (_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: days }, (_, i) => i + 1).map((n) => (
            <div key={n}>{n === hl ? cell(n, "fill") : n === outline ? cell(n, "line") : <span>{n}</span>}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Album 3D xoay vòng (tự chạy, vuốt trái/phải, bấm ảnh giữa để phóng to) */
function Coverflow({ photos, pos, onOpen }: { photos: string[]; pos: string[]; onOpen: (i: number) => void }) {
  const n = photos.length;
  const [cur, setCur] = useState(0);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const [ratio, setRatio] = useState<Record<number, number>>({});
  const wrap = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const pause = useRef<ReturnType<typeof setTimeout> | null>(null);

  const next = useCallback(() => setCur((c) => (c + 1) % n), [n]);
  const prev = useCallback(() => setCur((c) => (c - 1 + n) % n), [n]);
  const hold = useCallback(() => {
    setHover(true);
    if (pause.current) clearTimeout(pause.current);
    pause.current = setTimeout(() => setHover(false), 6000);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (n <= 1 || !inView || hover || reduced()) return;
    const id = setInterval(next, 1400);
    return () => clearInterval(id);
  }, [n, inView, hover, next]);
  useEffect(() => () => { if (pause.current) clearTimeout(pause.current); }, []);

  const pick = (i: number, centre: boolean) => { if (centre) onOpen(i); else { setCur(i); hold(); } };
  const off = (i: number) => { const d = i - cur; return d > n / 2 ? d - n : d < -n / 2 ? d + n : d; };

  return (
    <div ref={wrap} className="mdd-cf" onMouseEnter={() => { if (pause.current) clearTimeout(pause.current); setHover(true); }} onMouseLeave={() => setHover(false)}>
      <div className="stage"
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          const t = touch.current; if (!t) return; touch.current = null;
          const dx = e.changedTouches[0].clientX - t.x, dy = Math.abs(e.changedTouches[0].clientY - t.y);
          if (Math.abs(dx) > 50 && Math.abs(dx) > dy) { if (dx < 0) next(); else prev(); hold(); }
        }}>
        {n > 1 && <button type="button" className="ar l" aria-label="Ảnh trước" onClick={() => { prev(); hold(); }}>‹</button>}
        {n > 1 && <button type="button" className="ar r" aria-label="Ảnh sau" onClick={() => { next(); hold(); }}>›</button>}
        <div className="persp">
          {photos.map((src, i) => {
            const f = off(i), a = Math.abs(f), c = f === 0;
            return (
              <div key={i} className={`it${c ? " c" : ""}`} role="button" tabIndex={0} aria-label={`Ảnh ${i + 1}`}
                style={{
                  aspectRatio: Math.min(1.2, Math.max(0.5, ratio[i] ?? 2 / 3)),
                  transform: `translateX(${60 * f}%) translateZ(${-150 * a}px) rotateY(${45 * f}deg) scale(${Math.max(0.7, 1 - 0.15 * a)})`,
                  opacity: Math.max(0.3, 1 - 0.25 * a), zIndex: 100 - a,
                }}
                onClick={() => pick(i, c)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i, c); } }}>
                <img src={src} alt="" loading="lazy" decoding="async" style={{ objectPosition: pos[i] }}
                  onLoad={(e) => { const im = e.currentTarget; if (im.naturalWidth) setRatio((r) => (r[i] ? r : { ...r, [i]: im.naturalWidth / im.naturalHeight })); }} />
              </div>
            );
          })}
        </div>
      </div>
      {n > 1 && (n <= 7
        ? <div className="dots">{photos.map((_, i) => <button key={i} type="button" aria-label={`Đến ảnh ${i + 1}`} className={i === cur ? "on" : ""} onClick={() => { setCur(i); hold(); }} />)}</div>
        : <div className="cnt">{cur + 1} / {n}</div>)}
    </div>
  );
}

type Px = ReturnType<typeof useParallax>;

function Panel({ cls = "", children }: { cls?: string; children: React.ReactNode }) {
  return (
    <div className={`mdd-panel ${cls}`}>
      <div className="mdd-pbg" aria-hidden />
      <Asset src={IMG.paper} className="mdd-ptx" />
      <div className="mdd-pin">{children}</div>
    </div>
  );
}

// Cụm hoa bay lơ lửng; `f` > 0 thì còn trượt nhẹ theo cuộn trang (parallax)
function Bloom({ px, f, pos, w, rot = "0deg", d, dl, z = 20, eager }: {
  px?: Px; f?: number; pos: React.CSSProperties; w: string; rot?: string; d: number; dl: number; z?: number; eager?: boolean;
}) {
  return (
    <span aria-hidden className="mdd-fl" ref={px && f ? px(f, 40) : undefined}
      style={{ ...pos, width: w, zIndex: z, ["--fd" as string]: `${d}s`, ["--fdl" as string]: `${dl}s` }}>
      <span><Asset src={IMG.flower} style={{ transform: `rotate(${rot})` }} eager={eager} /></span>
    </span>
  );
}

/* ============================ template ============================ */
export default function MinimalismDoDamTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toMinimalismDoDam(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "50% 22%");
  const COVER = data.media.cover_url;
  const MAIN = data.media.hero_url ?? COVER ?? PHOTOS[0] ?? null;
  const MUSIC = data.media.music_url ?? "";
  const dress = W.dressColors.length > 0 ? W.dressColors : DEFAULT_DRESS;
  const names = `${W.groom.short} & ${W.bride.short}`;

  const [phase, setPhase] = useState<"idle" | "opening" | "away" | "open">("idle");
  const [burst, setBurst] = useState<{ id: number; tone: string; size: number; dx: number; dy: number; rs: number; re: number; dl: number }[]>([]);
  const [playing, setPlaying] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "rsvp" | "gift">(null);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [saved, setSaved] = useState(false);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const px = useParallax();
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const open = phase === "open";
  const intro = phase !== "open";

  const cer = useMemo(() => dateParts(W.date), [W.date]);
  const par = useMemo(() => dateParts(W.partyAt), [W.partyAt]);
  const partyMs = par.d.getTime();
  const sameMonth = cer.y === par.y && cer.m === par.m;

  const [nameRef1, size1] = useFit(W.groom.full, 46, 24);
  const [nameRef2, size2] = useFit(W.bride.full, 46, 24);
  const nameSize = Math.min(size1, size2);

  // khoá cuộn khi còn bìa hoặc đang mở hộp thoại / ảnh lớn
  useEffect(() => {
    const lock = intro || dlg !== null || lb !== null;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [intro, dlg, lb]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setDlg(null); setLb(null); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);

  const startMusic = () => {
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
  };
  const openCard = () => {
    if (phase !== "idle") return; // chặn bấm đúp
    startMusic();
    if (reduced()) { setPhase("open"); return; }
    chime();
    setPhase("opening");
    timers.current.push(
      setTimeout(() => {
        setBurst(Array.from({ length: 32 }, (_, i) => {
          const a = (2 * Math.PI * i) / 32 + (Math.random() - 0.5) * 0.4, r = 25 + 60 * Math.random();
          return { id: i, tone: BURST_TONES[Math.floor(Math.random() * 4)], size: 10 + 16 * Math.random(), dx: Math.cos(a) * r * 5, dy: Math.sin(a) * r * 5, rs: (Math.random() - 0.5) * 30, re: (Math.random() - 0.5) * 360, dl: 0.15 * Math.random() };
        }));
        setPhase("away");
      }, 500),
      setTimeout(() => setPhase("open"), 1300),
    );
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${names}`)}&dates=${fmt(par.d)}/${fmt(new Date(partyMs + 3 * 3600e3))}&ctz=${TZ}&details=${encodeURIComponent("Tiệc cưới")}&location=${encodeURIComponent(place)}`;
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;

  const sendWish = async () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) { setWish({ name: "", text: "" }); setSaved(true); }
  };
  const suggest = () => { setWish((w) => ({ ...w, text: SUGGEST[sug % SUGGEST.length] })); setSug(sug + 1); };
  const sendRsvp = () => {
    if (!rsvp.name.trim()) return;
    // TODO: gọi POST /api/public/invitations/{slug}/rsvp khi có API (bỏ qua nếu preview)
    setRsvpDone(true);
  };
  const wishTime = (at: unknown) => {
    const d = new Date(at as string | number | Date);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", day: "numeric", month: "numeric", year: "numeric" }).format(d);
  };

  const vars = { "--p": th.primary, "--eb": th.eyebrow, "--lt": th.light, "--pg": th.page, "--cr": th.cream, "--gd": th.gold } as React.CSSProperties;
  const showMap = on("map") && !!place;
  const showSchedule = on("schedule") && W.schedule.length > 0;
  const showGallery = on("album") && PHOTOS.length > 0;
  const showDress = on("dresscode") && (!!W.dress || dress.length > 0);
  const showFamily = W.groom.parents.length > 0 || W.bride.parents.length > 0;
  const iconStart = Math.floor((W.schedule.length - Math.min(3, W.schedule.length)) / 2);
  const iconOf = (i: number) => (i >= iconStart && i < iconStart + Math.min(3, W.schedule.length) ? SCHEDULE_ICONS[i - iconStart] : undefined);

  return (
    <div className={`mdd ${viaoda.variable} ${nautigal.variable} ${lora.variable} ${corm.variable} ${madi.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" />}

      {/* BÌA PHONG BÌ */}
      {intro && (
        <div className={`mdd-intro${phase !== "idle" ? " opening" : ""}`} data-intro>
          {phase === "idle" && (
            <div className="mdd-fall" aria-hidden>
              {FALL.map((x, i) => (
                <div key={i} style={{ left: `${x.left}%`, color: BURST_TONES[x.tone], fontSize: x.size, ["--sway" as string]: `${x.sway}px`, ["--d" as string]: `${x.dur}s`, ["--dl" as string]: `${x.delay}s` }}>
                  <Heart size={x.size} />
                </div>
              ))}
            </div>
          )}
          {burst.length > 0 && (
            <div className="mdd-burst" aria-hidden>
              {burst.map((x) => (
                <div key={x.id} className="mdd-pt" style={{ color: x.tone, textShadow: `0 0 10px ${x.tone}`, ["--dx" as string]: `${x.dx}px`, ["--dy" as string]: `${x.dy}px`, ["--rs" as string]: `${x.rs}deg`, ["--re" as string]: `${x.re}deg`, animation: `mdd-burst 1.4s cubic-bezier(.25,.46,.45,.94) ${x.dl}s forwards` }}>
                  <Heart size={x.size} />
                </div>
              ))}
            </div>
          )}
          <div className={`mdd-envwrap${phase === "away" ? " away" : ""}`}>
            <div className="mdd-env">
              <div className={`mdd-seal${phase !== "idle" ? " go" : ""}`} aria-hidden><Heart /></div>
              {phase !== "idle" && <div className="mdd-ring" aria-hidden />}
              <div className="mdd-card">
                <div className="mdd-cardbg">
                  <span className="mdd-dec a" aria-hidden><Asset src={IMG.flower} eager /></span>
                  <span className="mdd-dec b" aria-hidden><Asset src={IMG.flower} eager /></span>
                  {phase !== "idle" && <div className="glow" aria-hidden />}
                </div>
                <div className="mdd-in">
                  <h1 className="f-via">
                    <span>{W.groom.short}</span>
                    <b>&amp;</b>
                    <span>{W.bride.short}</span>
                  </h1>
                  <div className="mdd-orn" aria-hidden><i /><span>❦</span><i /></div>
                  <div className="mdd-idate f-lora">{par.day} tháng {par.m}, {par.y}</div>
                  <div className="mdd-greet f-lora">
                    <p>{T.salutation}</p>
                    <h2>{T.guest}</h2>
                  </div>
                  <button type="button" className="mdd-open f-lora" onClick={openCard} disabled={phase !== "idle"} aria-busy={phase !== "idle"}>
                    {T.open}<i aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </div>
          {phase === "away" && (
            <>
              <div className="mdd-fly a" aria-hidden><img src={IMG.flower} alt="" style={{ ["--fx" as string]: 1 }} /></div>
              <div className="mdd-fly b" aria-hidden><img src={IMG.flower} alt="" style={{ ["--fx" as string]: -1, transform: "rotate(-25deg) scaleX(-1)" }} /></div>
            </>
          )}
        </div>
      )}

      {/* NHẠC */}
      {MUSIC && (
        <div className="mdd-mus">
          {!playing && <div className="tip" aria-hidden><div>{T.tapMusic}</div></div>}
          {!playing && <div className="ping" aria-hidden />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}>
            <div className={`disc${playing ? " spin" : ""}`} />
            <div className="ic">
              {playing
                ? <div className="eq"><i style={{ height: "60%" }} /><i style={{ height: "100%" }} /><i style={{ height: "40%" }} /><i style={{ height: "80%" }} /></div>
                : <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>}
            </div>
          </button>
        </div>
      )}

      <main className="mdd-sheet">
        <div className="mdd-paper" aria-hidden />

        {/* HERO */}
        <header className="mdd-head">
          <Asset src={IMG.castle} className="mdd-ghost" style={{ top: "26%", width: "170%" }} />
          <p className="mdd-eyebrow f-corm">{T.saveDate}</p>
          <div className="mdd-hero">
            <div>
              <Asset src={IMG.envBack} className="bk" eager />
              <div className="mdd-polaroid" style={{ animationDelay: ".4s" }}>
                <div>{MAIN ? <img src={MAIN} alt={names} /> : <div style={{ width: "100%", height: "100%", background: "#e9dfd3" }} />}</div>
              </div>
              <Bloom pos={{ left: "-2%", top: "-12%" }} w="42%" rot="-17deg" d={5} dl={0} z={25} eager />
              <Asset src={IMG.envFront} className="fr" eager />
            </div>
          </div>
          <div className="mdd-names f-via">
            <p>{W.groom.short}</p>
            <span aria-hidden className="f-nau">&amp;</span>
            <p>{W.bride.short}</p>
          </div>
        </header>

        {/* THÔNG TIN LỄ CƯỚI */}
        <section className="mdd-sec" style={{ marginBottom: showGallery ? 0 : 40 }}>
          <Bloom px={px} f={0.14} pos={{ right: "-22%", bottom: "30%" }} w="40%" d={5.5} dl={0.6} />
          <Panel>
            <h2 className="mdd-h2">{T.info}</h2>
            {showFamily && (
              <div className="mdd-fam">
                <div>
                  <span className="t">{W.groom.title}</span>
                  {W.groom.parents.map((x) => <span className="n" key={x}>{x}</span>)}
                  {W.groom.addr && <span className="a">{W.groom.addr}</span>}
                </div>
                <div className="v" aria-hidden />
                <div>
                  <span className="t">{W.bride.title}</span>
                  {W.bride.parents.map((x) => <span className="n" key={x}>{x}</span>)}
                  {W.bride.addr && <span className="a">{W.bride.addr}</span>}
                </div>
              </div>
            )}
            <div className="mdd-intro-txt">{T.intro}</div>
            <div className="mdd-pair">
              <h3 ref={nameRef1} className="f-via" style={{ fontSize: nameSize }}>{W.groom.full}</h3>
              {W.groom.rank && <div className="rk">{W.groom.rank}</div>}
              <div className="amp f-madi" aria-hidden>&amp;</div>
              <h3 ref={nameRef2} className="f-via" style={{ fontSize: nameSize }}>{W.bride.full}</h3>
              {W.bride.rank && <div className="rk">{W.bride.rank}</div>}
            </div>
            <div className="mdd-cer">
              <div className="lb">{[T.ceremonyAt, W.ceremonyPlace].filter(Boolean).join("\n")}</div>
              <div className="mdd-row"><span>{T.atTime} {W.ceremonyTime}</span><span>{cer.weekday}</span></div>
              <div className="mdd-date">
                <b>{pad(cer.day)}</b><i />
                <div><span className="m">Tháng {pad(cer.m)}</span><span className="y">{cer.y}</span></div>
              </div>
              {W.lunar && <div className="mdd-lunar">{W.lunar}</div>}
            </div>
          </Panel>
        </section>

        {/* ALBUM */}
        {showGallery && (
          <div className="mdd-gal">
            <Asset src={IMG.castle} className="mdd-ghost" style={{ top: "-6%", width: "150%" }} />
            <div className="mdd-galin">
              <h2 className="mdd-h2 dark">{T.album}</h2>
              <Coverflow photos={PHOTOS} pos={POS} onOpen={setLb} />
            </div>
          </div>
        )}

        {/* THÔNG TIN TIỆC CƯỚI */}
        {(
          <section className="mdd-sec" style={{ marginBottom: 16, marginTop: showGallery ? 0 : 40 }}>
            <Bloom px={px} f={0.14} pos={{ left: "-18%", top: "10%" }} w="24%" d={6} dl={0.3} />
            <Panel cls="sm">
              <h2 className="mdd-h2">{T.reception}</h2>
              <div className="mdd-rc" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center", color: "var(--lt)" }}>
                <h3 className="q">{T.receptionAt}</h3>
                <div className="mdd-row w"><span>{W.partyTime}</span><span>{par.weekday}</span></div>
                <div className="mdd-date rc">
                  <b>{pad(par.day)}</b><i />
                  <div><span className="m">Tháng {pad(par.m)}</span><span className="y">{par.y}</span></div>
                </div>
                {W.lunar && <div className="mdd-lunar">{W.lunar}</div>}
                <div className="mdd-times">
                  <div><span>{T.guestArrival}</span><b>{W.guestTime}</b></div>
                  <div><span>{T.start}</span><b>{W.partyTime}</b></div>
                </div>
                {on("countdown") && <Countdown target={partyMs} />}
                {<CalendarGrid y={par.y} m={par.m} hl={par.day} outline={sameMonth && cer.day !== par.day ? cer.day : undefined} />}
                <a className="mdd-ul" href={calUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a>
              </div>
              <button type="button" className="mdd-cta" onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}>{T.rsvpBtn.toUpperCase()}</button>
            </Panel>
          </section>
        )}

        {/* ĐỊA ĐIỂM + BẢN ĐỒ */}
        {showMap && (
          <div className="mdd-z mdd-clip">
            <Asset src={IMG.castle} className="mdd-ghost" style={{ top: "6%", width: "155%" }} />
            <section className="mdd-venue">
              <h3>{T.venueTitle}</h3>
              {(W.venue || W.address) && <p className="ad">{[W.venue, W.address].filter(Boolean).join("\n")}</p>}
              <iframe title="Bản đồ địa điểm tiệc cưới" src={mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
              <a className="mdd-dir" href={mapUrl} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>
                <span>{T.directions}</span>
              </a>
            </section>
          </div>
        )}

        {/* DRESS CODE */}
        {showDress && (
          <div className="mdd-dress">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <h2 className="f-times">{T.dress}</h2>
              <p>{W.dress || T.dressDefault}</p>
            </div>
            <div className="mdd-dots">
              {dress.map((c, i) => <i key={`${c}-${i}`} style={{ background: c, border: isLight(c) ? "1.5px solid color-mix(in srgb,var(--p) 19%,transparent)" : "none" }} />)}
            </div>
          </div>
        )}

        {/* LỊCH TRÌNH */}
        {showSchedule && (
          <section className="mdd-sec" style={{ margin: "16px auto" }}>
            <Bloom px={px} f={0.12} pos={{ right: "-16%", top: "-12%" }} w="30%" d={5.2} dl={0.9} />
            <Panel cls="sch">
              <h2 className="mdd-h2" style={{ marginBottom: 4 }}>{T.schedule}</h2>
              <ol className="mdd-tl">
                {W.schedule.map((x, i) => {
                  const ic = iconOf(i);
                  const last = W.schedule.length - 1;
                  return (
                    <li key={`${x.t}-${i}`}>
                      <span className="t">{ic ? <em><img src={ic} alt="" aria-hidden />{x.t}</em> : x.t}</span>
                      <span className="m" aria-hidden><u className={i === 0 ? "f" : i === last ? "l" : ""} /><b /></span>
                      <span className="n">{x.n}</span>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          </section>
        )}

        {/* SỔ LƯU BÚT */}
        {on("guestbook") && (
          <div className="mdd-gb">
            <Asset src={IMG.note} className="mdd-note" />
            <section className="mdd-gbs">
              <h2>{T.guestbook}</h2>
              <form className="mdd-form" onSubmit={(e) => { e.preventDefault(); void sendWish(); }}>
                <div>
                  <input type="text" placeholder={T.namePh} maxLength={150} required disabled={sending} value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                  <textarea placeholder={T.wishPh} maxLength={1000} required disabled={sending} value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                  <div className="bar">
                    <button type="button" className="wand" onClick={suggest} disabled={sending} title="Gợi ý lời chúc" aria-label="Gợi ý lời chúc">🪄</button>
                    <button type="submit" className="go" disabled={sending}>{sending ? T.sending : T.wishSend}</button>
                  </div>
                </div>
              </form>
              {saved && <div className="mdd-notice" role="status" aria-live="polite">{T.wishSaved}</div>}
              {wishError && <div className="mdd-notice" role="alert">{wishError}</div>}
              <div className={`mdd-wl ${wishes.length > 0 ? "has" : "none"}`} aria-live="polite">
                {wishes.length === 0
                  ? <p className="no">{T.noWish}</p>
                  : wishes.map((x, i) => (
                    <article key={`${x.at}-${i}`}>
                      <header><b>{x.name}</b><time>{wishTime(x.at)}</time></header>
                      <p>{x.text}</p>
                    </article>
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* QUÀ MỪNG */}
        {on("gifts") && W.gifts.length > 0 && (
          <div className="mdd-giftwrap">
            <Asset src={IMG.castle} className="mdd-ghost" style={{ top: "6%", width: "155%" }} />
            <section className="mdd-gift">
              <h2 className="mdd-h2 dark">{T.gifts}</h2>
              <button type="button" className="mdd-pkt" onClick={() => setDlg("gift")} aria-label={T.gifts}>
                <Asset src={IMG.gift} />
                <span className="sp" style={{ top: "8%", left: "-10%", fontSize: 18 }} aria-hidden>✦</span>
                <span className="sp" style={{ top: "30%", right: "-12%", fontSize: 14, animationDelay: ".5s" }} aria-hidden>✦</span>
                <span className="hint f-lora">{T.tapOpen}</span>
              </button>
            </section>
          </div>
        )}

        <footer className="mdd-foot" style={{ paddingTop: on("gifts") && W.gifts.length > 0 ? 24 : 0 }}>
          <span>{W.closing || T.thankYou}</span>
        </footer>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="mdd-lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}
          onTouchStart={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX); }}
          onTouchEnd={(e) => {
            const x0 = Number((e.currentTarget as HTMLElement).dataset.x), dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 50) setLb((lb + (dx < 0 ? 1 : PHOTOS.length - 1)) % PHOTOS.length);
          }}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <img src={PHOTOS[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
          <div className="n">{lb + 1} / {PHOTOS.length}</div>
        </div>
      )}

      {/* DIALOG */}
      {dlg !== null && (
        <div className="mdd-mo" onClick={() => setDlg(null)}>
          <div className="mdd-dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "rsvp" && (rsvpDone ? (
              <>
                <h2>{T.thanks}</h2>
                <p className="sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                <div className="acts"><button type="button" className="btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            ) : (
              <>
                <h2>{T.rsvpTitle}</h2>
                <p className="sub">Xin xác nhận để chúng tôi chuẩn bị chu đáo nhất.</p>
                <label>Họ và tên<input type="text" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} /></label>
                <div className="mdd-rd">
                  {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                    <label key={v} className={rsvp.attend === v ? "on" : ""}>
                      <input type="radio" name="mdd-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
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

            {dlg === "gift" && (
              <>
                <h2>{T.gifts}</h2>
                <div className="mdd-cards">
                  {W.gifts.map((g, i) => (
                    <div key={i}>
                      <h3>{g.who}</h3>
                      <div className="qr">{g.qr ? <img src={g.qr} alt={`QR - ${g.name}`} /> : T.noQr}</div>
                      <p>{g.bank}</p>
                      <p className="no">{g.no}</p>
                      <p style={{ fontWeight: 600 }}>{g.name}</p>
                      {g.qr && <a href={g.qr} download target="_blank" rel="noopener noreferrer">{T.saveQr}</a>}
                    </div>
                  ))}
                </div>
                <div className="acts"><button type="button" className="btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
