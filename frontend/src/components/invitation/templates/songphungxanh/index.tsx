"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Playfair_Display, Lora, EB_Garamond, Pattaya } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toSongPhungXanhW } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const display = Playfair_Display({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--f-display" });
const serif = Lora({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-serif" });
const garamond = EB_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500"], variable: "--f-eb" });
const hand = Pattaya({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-hand" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH TRANG TRÍ (frontend/public/songphungxanh/) ============
   phuong.webp / phuong-2.webp : phượng vàng line art (nền trong suốt)
   phuong-line.webp, hoa.webp  : họa tiết mờ phía sau nội dung
   chu-hy.webp                 : chữ Hỷ giữa dải xanh
   happiness.webp              : chữ 囍 dùng làm mask cho con dấu ở bìa
   nengiay.jpg                 : nền giấy
   double-phoenix.webp         : phong bì quà mừng
   Ảnh bìa: kind "cover". Ảnh cô dâu chú rể: kind "groom" / "bride". Album: kind "photo".
================================================================== */
const IMG = {
  phuong: "/songphungxanh/phuong.webp",
  phuong2: "/songphungxanh/phuong-2.webp",
  line: "/songphungxanh/phuong-line.webp",
  hoa: "/songphungxanh/hoa.webp",
  hy: "/songphungxanh/chu-hy.webp",
  seal: "/songphungxanh/happiness.webp",
  paper: "/songphungxanh/nengiay.jpg",
  gift: "/songphungxanh/double-phoenix.webp",
};
const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display = "none"; };

// Thời gian hiệu ứng phượng ở bìa (ms). Thiệp bắt đầu mở ngay trước khi hiệu ứng kết thúc để chuyển cảnh liền mạch.
const OPEN_MS = 1600;
const OPEN_AT = 1450;

// Mặc định theo mẫu tham khảo. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = {
  page: "#F3EBE2", ink: "#19472D", paper: "#FFF0E7", mid: "#122F1E", deep: "#0C2216",
  leaf: "#2D6A4F", mint: "#52B788", gold: "#D4AF37", card: "#FFFFFF",
};
const DEFAULT_DRESS = ["#19472D", "#52B788", "#FFF0E7"];

const T = {
  invites: "Thân Mời", inviteSub: "Đến dự tiệc cùng gia đình", open: "Mở thiệp",
  ceremonyInfo: "Thông tin lễ cưới", parents: "Ông bà", gallery: "Album ảnh cưới",
  announce: ["Trân trọng báo tin", "lễ thành hôn của con chúng tôi"], at: "Vào lúc",
  receptionInfo: "Thông tin tiệc cưới", receptionAt: "Tiệc cưới sẽ diễn ra vào lúc:",
  guestReception: "Đón khách", reception: "Khai tiệc", countdown: "Cùng đếm ngược",
  addCal: "Thêm vào lịch",
  rsvp: "Xác nhận tham dự",
  venue: "Địa điểm tổ chức tiệc", directions: "Chỉ đường",
  dress: "Dress code", schedule: "Lịch trình ngày cưới", guestbook: "Sổ lưu bút", gifts: "Hộp quà mừng",
  tap: "Nhấn để mở", closing: "Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!",
};

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];

// 囍 bay lên ở màn hình bìa: vị trí cố định (không random) để tránh lệch SSR
const RISE = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 8) % 94,
  size: 11 + ((i * 7) % 14),
  dur: 18 + (i % 6) * 1.2,
  delay: -((i * 3) % 20),
  sway: ((i * 13) % 50) - 25,
  tone: ["leaf", "ink", "mint", "paper"][i % 4],
}));

/*
  Co giãn: --u là "1 đơn vị thiết kế" (thiết kế gốc rộng 390). Cột rộng bao nhiêu thì --u co theo
  (cqw = % chiều rộng cột), tối đa 1.5px để màn hình lớn không bị phóng quá to.
*/
const CSS = `
.sx{min-height:100vh;background:var(--page);color:var(--ink);font-family:var(--f-serif),Georgia,serif}
.sx *{box-sizing:border-box}
.sx h1,.sx h2,.sx h3,.sx p{margin:0;font-weight:400}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.col{
  --u:min(calc(100cqw / 390),1.5px);
  width:100%;max-width:600px;margin:0 auto;container-type:inline-size;position:relative;overflow:hidden;
  background:var(--paper);box-shadow:0 0 60px rgba(25,71,45,.18)
}
.bgp{position:absolute;inset:0;z-index:0;pointer-events:none;background:url(${IMG.paper}) top center/100% auto repeat-y;opacity:.3}
.deco{position:absolute;pointer-events:none;opacity:.1;z-index:5;max-width:none;width:auto}

/* ===== BÌA ===== */
.cover{position:fixed;inset:0;z-index:50;display:flex;justify-content:center;overflow-y:auto;overflow-x:hidden;padding:24px;
  background:linear-gradient(to bottom right,var(--ink),var(--mid),var(--deep));transition:opacity .9s,visibility .9s}
.cover.off{opacity:0;visibility:hidden}
.rise{position:absolute;bottom:-30px;pointer-events:none;font-family:"Noto Serif TC","SimSun","MS Mincho",serif;
  animation:rise var(--d) ease-in-out var(--dl) infinite}
@keyframes rise{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:.85}90%{opacity:.85}100%{transform:translate(var(--sw),-115vh) rotate(25deg);opacity:0}}
.cwrap{position:relative;z-index:10;margin:auto 0;width:min(86vw,520px)}
.seal{position:absolute;left:50%;top:50px;width:56px;height:56px;transform:translate(-50%,-50%);z-index:30;border-radius:50%;
  display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 30%,var(--ink),#00290F);
  box-shadow:0 4px 20px rgba(25,71,45,.5),inset 0 2px 4px rgba(255,255,255,.3);animation:pulse 2s ease-in-out infinite}
.seal i{display:block;width:32px;height:32px;background:var(--paper);opacity:.9;-webkit-mask:url(${IMG.seal}) center/contain no-repeat;mask:url(${IMG.seal}) center/contain no-repeat}
@keyframes pulse{50%{transform:translate(-50%,-50%) scale(1.07)}}
.card0{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2)}
.c-bg{position:absolute;inset:0;border-radius:8px;overflow:hidden;background:rgba(255,240,231,.95);border:1px solid rgba(25,71,45,.15)}
.c-bg img{position:absolute;pointer-events:none;height:auto}
.c-bg .a1{width:120px;top:-20px;left:-20px;opacity:.9;transform:rotate(10deg)}
.c-bg .a2{width:140px;bottom:-120px;right:-40px;opacity:.9;transform:scaleX(-1) rotate(5deg)}
.c-bg .a3{width:120px;bottom:-20px;left:-20px;opacity:.6}
.c-bg .a4{width:100px;top:-15px;right:-15px;opacity:.6;transform:rotate(180deg)}
.c-in{position:relative;z-index:10;text-align:center;padding:112px 24px 56px}
.c-in h1{display:flex;flex-direction:column;align-items:center;line-height:1.15;font-family:var(--f-display),serif;font-size:clamp(30px,8.5vw,40px);color:var(--ink)}
.c-in h1 span:nth-child(2){font-size:20px;line-height:1;margin:2px 0}
.orn{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 10px;color:var(--ink)}
.orn i{display:block;width:56px;height:1px}
.orn i:first-child{background:linear-gradient(to right,transparent,var(--ink))}
.orn i:last-child{background:linear-gradient(to left,transparent,var(--ink))}
.c-date{font-size:16px;opacity:.85}
.c-inv{margin-top:22px}
.c-inv small{display:block;font-size:13px;opacity:.8;letter-spacing:.04em}
.c-inv h2{display:inline-block;margin:8px 0;padding:6px 18px;border-radius:8px;background:rgba(25,71,45,.1);font-size:18px;font-weight:600}
.c-inv p{font-size:13px;opacity:.8}
.open{display:inline-block;position:relative;overflow:hidden;margin-top:24px;border:0;cursor:pointer;border-radius:999px;background:var(--ink);color:var(--paper);
  padding:13px 38px;font:inherit;font-size:16px;font-weight:500;box-shadow:0 4px 14px rgba(25,71,45,.35)}
.open:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);transform:translateX(-120%);animation:shine 3s ease-in-out infinite}
@keyframes shine{60%,100%{transform:translateX(120%)}}

/* ===== HIỆU ỨNG MỞ THIỆP: phượng to ra rồi mờ dần (giữ nguyên góc, không xoay) ===== */
.cover.opening .c-bg{overflow:visible}
.cover.opening .c-bg .a1{transform-origin:30% 40%;animation:sx-ph1 ${OPEN_MS}ms cubic-bezier(.25,.1,.25,1) forwards}
.cover.opening .c-bg .a2{transform-origin:60% 30%;animation:sx-ph2 ${OPEN_MS}ms cubic-bezier(.25,.1,.25,1) forwards}
.cover.opening .c-bg .a3,
.cover.opening .c-bg .a4,
.cover.opening .c-in,
.cover.opening .seal{animation:sx-out .5s ease forwards}
.cover.opening .c-bg{transition:background .9s ease .5s,border-color .9s ease .5s;background:rgba(255,240,231,0);border-color:transparent}
.cover.opening .card0{transition:box-shadow .9s ease .5s;box-shadow:none}
@keyframes sx-ph1{
  0%{transform:rotate(10deg) scale(1);opacity:.9}
  55%{transform:rotate(10deg) scale(2.3);opacity:1}
  100%{transform:rotate(10deg) scale(2.7);opacity:0}
}
@keyframes sx-ph2{
  0%{transform:scaleX(-1) rotate(5deg) scale(1);opacity:.9}
  55%{transform:scaleX(-1) rotate(5deg) scale(2.3);opacity:1}
  100%{transform:scaleX(-1) rotate(5deg) scale(2.7);opacity:0}
}
@keyframes sx-out{to{opacity:0}}

/* ===== TIÊU ĐỀ + DẢI XANH ===== */
.top{position:relative;z-index:10;padding:calc(var(--u)*48) 0 calc(var(--u)*200);text-align:center}
.nmh{text-align:left;padding-left:calc(var(--u)*24);margin-bottom:calc(var(--u)*24);text-transform:uppercase;font-family:var(--f-display),serif;
  font-size:calc(var(--u)*36);line-height:1.11;color:var(--ink)}
.nmh div:first-child{margin-left:calc(var(--u)*15)}
.nmh div:last-child{margin-left:calc(var(--u)*50);margin-top:calc(var(--u)*10)}
.band{position:relative;width:100%;height:calc(var(--u)*260);display:flex;align-items:center;justify-content:center;margin-bottom:calc(var(--u)*16)}
.band .strip{position:absolute;left:0;right:0;top:50%;height:calc(var(--u)*110);background:var(--ink);z-index:0}
.band .pl{position:absolute;left:calc(var(--u)*-90);top:0;width:calc(var(--u)*230);height:calc(var(--u)*480);z-index:10}
.band .pr2{position:absolute;left:calc(50% + var(--u)*77.5);top:calc(var(--u)*-120);width:calc(var(--u)*155);height:calc(var(--u)*320);z-index:10;transform:scaleX(-1)}
.band .pl img,.band .pr2 img{width:100%;height:100%;object-fit:contain;display:block}
.band .pl img{object-position:left center;transform-origin:30% 35%}
.band .pr2 img{object-position:right center;transform-origin:70% 45%}
.band .hy{position:relative;z-index:20;width:calc(var(--u)*155);height:calc(var(--u)*155)}
.band .hy img{width:100%;height:100%;object-fit:contain}

/* Phượng trong thiệp: to ra khi thiệp vừa mở, sau đó lắc lư nhẹ như đang bay */
.col.on .band .pl img{animation:sx-grow 1.2s cubic-bezier(.2,.8,.3,1) .2s both,sx-fly 5s ease-in-out 1.4s infinite}
.col.on .band .pr2 img{animation:sx-grow 1.2s cubic-bezier(.2,.8,.3,1) .4s both,sx-fly 5.6s ease-in-out 1.6s infinite}
.col:not(.on) .band .pl img,.col:not(.on) .band .pr2 img{opacity:0}
@keyframes sx-grow{from{transform:scale(.6);opacity:0}to{transform:scale(1.08);opacity:1}}
@keyframes sx-fly{
  0%,100%{transform:scale(1.08) translate(0,0) rotate(0)}
  25%{transform:scale(1.1) translate(calc(var(--u)*3),calc(var(--u)*-7)) rotate(1.4deg)}
  50%{transform:scale(1.08) translate(0,calc(var(--u)*-3)) rotate(0)}
  75%{transform:scale(1.06) translate(calc(var(--u)*-3),calc(var(--u)*4)) rotate(-1.4deg)}
}

.hero-img{position:relative;z-index:30;width:calc(var(--u)*200);aspect-ratio:3/4;margin:calc(var(--u)*24) auto 0;border-radius:999px 999px 10px 10px;background-size:cover;background-position:center;
  box-shadow:0 20px 40px -20px rgba(12,34,22,.7);border:3px solid var(--paper)}

/* ===== KHỐI NỘI DUNG ===== */
.sec{position:relative;z-index:10;padding:calc(var(--u)*40) calc(var(--u)*24);text-align:center}
.sec .flw{position:absolute;right:0;top:calc(var(--u)*-220);width:calc(var(--u)*192);height:auto;pointer-events:none;z-index:5;transform:scaleX(-1)}
.ttl{font-family:"Times New Roman",Times,serif;font-weight:700;font-size:max(18px,calc(var(--u)*20));letter-spacing:.05em;text-transform:uppercase;color:var(--ink);position:relative;z-index:10}
.pr{display:grid;grid-template-columns:1fr auto 1fr;gap:calc(var(--u)*12);align-items:start;margin:calc(var(--u)*24) 0}
.pr>div{min-width:0;max-width:calc(var(--u)*160);justify-self:center}
.pr .m{font-size:max(13px,calc(var(--u)*14));margin-bottom:4px}
.pr b{display:block;font-weight:600;font-size:max(14px,calc(var(--u)*15));line-height:1.7;overflow-wrap:anywhere}
.pr small{display:block;font-size:max(11.5px,calc(var(--u)*12));line-height:1.35;margin-top:4px;white-space:pre-line}
.pr i{display:block;width:1px;height:calc(var(--u)*60);align-self:center;background:var(--ink)}
.ann{font-size:max(14px,calc(var(--u)*16));line-height:1.7;text-transform:uppercase;margin-bottom:calc(var(--u)*24)}
.pt{width:calc(var(--u)*140);height:calc(var(--u)*140);border-radius:50%;object-fit:cover;border:3px solid var(--ink);display:block;margin:calc(var(--u)*8) auto 12px}
.nm{font-family:var(--f-eb),Georgia,serif;font-size:max(32px,calc(var(--u)*40));line-height:1.15;color:var(--ink)}
.rk{font-size:max(11px,calc(var(--u)*12));letter-spacing:.2em;text-transform:uppercase;margin-top:6px}
.amp{font-family:var(--f-eb),Georgia,serif;font-size:max(30px,calc(var(--u)*35));margin:10px 0 6px}
.cer{font-size:max(14px,calc(var(--u)*16));white-space:pre-line;margin-top:calc(var(--u)*34)}
.atl{font-size:max(13px,calc(var(--u)*14));text-transform:uppercase;margin:12px 0 4px}
.tm{font-size:max(20px,calc(var(--u)*24));font-weight:600}
.dr{display:flex;align-items:center;justify-content:center;margin:calc(var(--u)*12) 0 4px}
.dr span{width:calc(var(--u)*78);font-size:max(13px,calc(var(--u)*14));text-transform:uppercase}
.dr b{font-size:max(30px,calc(var(--u)*32));font-weight:600;line-height:1}
.dr u{text-decoration:none;opacity:.5;margin:0 calc(var(--u)*8);font-size:14px}
.yr{font-size:max(18px,calc(var(--u)*20))}
.lu{font-size:max(12px,calc(var(--u)*13));margin-top:6px}

/* ALBUM */
.gal{width:100%;max-width:calc(var(--u)*320);margin:calc(var(--u)*20) auto 0;display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*12);padding:calc(var(--u)*8)}
.gal button{position:relative;aspect-ratio:1;border:1px solid rgba(0,0,0,.07);border-radius:8px;padding:0;cursor:pointer;overflow:hidden;background-size:cover;background-position:center}
.gal .more{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff;font-size:22px;font-weight:600}
.lb{position:fixed;inset:0;z-index:80;background:rgba(12,34,22,.92);display:flex;align-items:center;justify-content:center;gap:10px;padding:14px}
.lb .big{width:min(360px,72vw);aspect-ratio:3/4;border-radius:12px;background-size:cover;background-position:center}
.lb button{background:none;border:0;color:#fff;font-size:34px;cursor:pointer}
.lb .x{position:absolute;top:10px;right:16px}

/* TIỆC */
.rcv{font-size:max(14px,calc(var(--u)*16));text-transform:uppercase;margin:calc(var(--u)*20) 0 8px}
.two{display:flex;gap:calc(var(--u)*44);justify-content:center;margin:calc(var(--u)*20) 0}
.two small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}
.two b{font-size:max(17px,calc(var(--u)*20));font-weight:600}
.cdt{font-size:max(15px,calc(var(--u)*18));text-transform:uppercase;margin-top:calc(var(--u)*24)}
.cd{font-size:max(15px,calc(var(--u)*18));font-weight:600;margin-top:6px}
.lnk{display:inline-block;margin-top:14px;font-size:14px;letter-spacing:.06em;color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.btn{display:inline-block;border:0;cursor:pointer;border-radius:10px;background:var(--ink);color:#fff;padding:9px 18px;font:inherit;font-size:15px;font-weight:600;letter-spacing:.05em;text-decoration:none;transition:transform .2s}
.btn:hover{transform:scale(1.03)}
.btn.ghost{background:none;color:var(--ink);border:1px solid var(--ink)}

/* ĐỊA ĐIỂM, DRESS, LỊCH TRÌNH */
.vn{font-weight:700;text-transform:uppercase;font-size:max(18px,calc(var(--u)*20));margin-top:calc(var(--u)*18)}
.ad{max-width:420px;margin:12px auto 0;padding-bottom:12px;border-bottom:1px solid rgba(25,71,45,.13);font-size:max(14px,calc(var(--u)*15));line-height:1.5;white-space:pre-line}
.mapbox{display:block;width:100%;max-width:calc(var(--u)*340);height:calc(var(--u)*260);border:0;border-radius:16px;margin:calc(var(--u)*20) auto 0;border:1px solid rgba(25,71,45,.2)}
.dc{display:flex;gap:calc(var(--u)*18);justify-content:center;margin-top:calc(var(--u)*16)}
.dc i{width:calc(var(--u)*44);height:calc(var(--u)*44);border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.tl{max-width:calc(var(--u)*340);margin:calc(var(--u)*20) auto 0;position:relative}
.tl:before{content:"";position:absolute;left:50%;top:12px;bottom:12px;width:1px;background:var(--ink);opacity:.7}
.tl div{display:grid;grid-template-columns:1fr 22px 1fr;align-items:center;padding:calc(var(--u)*13) 0;font-size:max(15px,calc(var(--u)*17))}
.tl div span:first-child{text-align:right;padding-right:14px;font-weight:600}
.tl div i{width:11px;height:11px;border-radius:50%;background:var(--ink);justify-self:center}
.tl div span:last-child{text-align:left;padding-left:14px;line-height:1.35}

/* LƯU BÚT */
.gbt{font-family:var(--f-hand),cursive;font-size:max(22px,calc(var(--u)*24));color:var(--ink)}
.fc{max-width:calc(var(--u)*320);margin:calc(var(--u)*18) auto 0;text-align:left;display:flex;flex-direction:column;gap:10px}
.fc input,.fc textarea{width:100%;border:1px solid var(--ink);border-radius:6px;padding:10px 14px;font:inherit;font-size:14px;color:var(--ink);background:#fff;resize:none}
.fc input::placeholder,.fc textarea::placeholder{color:rgba(25,71,45,.45)}
.fc .rw{display:flex;justify-content:space-between;align-items:center}
.wand{width:38px;height:32px;border:0;border-radius:6px;background:rgba(25,71,45,.1);cursor:pointer;font-size:15px}
.pill{border:0;cursor:pointer;border-radius:999px;background:var(--ink);color:#fff;padding:7px 18px;font:inherit;font-size:13px;font-weight:600;transition:transform .2s}
.pill:hover{transform:scale(1.05)}
.wl{max-width:calc(var(--u)*320);margin:calc(var(--u)*18) auto 0;display:grid;gap:10px;max-height:calc(var(--u)*360);overflow-y:auto;scrollbar-width:thin}
.wi{background:#fff;border:1px solid rgba(25,71,45,.2);border-radius:8px;padding:11px 14px;text-align:left;font-size:13px}
.wi .tp{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.wi b{font-weight:600}
.wi time{font-size:10.5px;opacity:.55;white-space:nowrap}
.wi p{margin-top:5px;line-height:1.5;overflow-wrap:anywhere}

/* QUÀ + FOOTER */
.gb{display:block;margin:calc(var(--u)*18) auto 0;background:none;border:0;cursor:pointer;color:inherit}
.gb img{display:block;width:calc(var(--u)*200);height:auto;margin:0 auto;animation:bob 3s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-6px)}}
.gb small{display:block;margin-top:6px;font-size:13px;opacity:.7}
.ft{position:relative;z-index:10;background:var(--ink);color:var(--paper);padding:26px 22px;text-align:center;font-size:max(13px,calc(var(--u)*15));line-height:1.6}
.ft2{position:relative;z-index:10;padding:14px 0;text-align:center;font-size:18px;color:var(--ink)}

/* MODAL + NHẠC */
.modal{position:fixed;inset:0;z-index:70;background:rgba(12,34,22,.65);display:flex;align-items:center;justify-content:center;padding:20px}
.box{width:100%;max-width:370px;max-height:92vh;overflow:auto;background:var(--paper);color:var(--ink);border-radius:16px;padding:24px;text-align:left}
.box h3{text-align:center;font-weight:700;text-transform:uppercase;letter-spacing:.05em;font-size:16px;margin-bottom:16px}
.box label{display:block;font-size:13px;margin-bottom:12px}
.box input,.box select{width:100%;margin-top:4px;padding:10px 12px;border:1px solid rgba(25,71,45,.4);border-radius:8px;font:inherit;background:#fff;color:var(--ink)}
.seg{display:flex;gap:10px;margin-bottom:12px}
.seg label{flex:1;margin:0;text-align:center;border:1px solid rgba(25,71,45,.4);border-radius:8px;padding:9px 4px;cursor:pointer;font-size:13px}
.seg label.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.seg input{position:absolute;opacity:0;width:0}
.qr{width:180px;height:180px;margin:12px auto;border:1px dashed var(--ink);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:12px;padding:12px;text-align:center}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.mus{position:fixed;right:16px;bottom:16px;z-index:60;width:46px;height:46px;border-radius:50%;border:2px solid var(--gold);background:var(--ink);color:var(--gold);font-size:18px;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35)}
.mus.on{animation:spin 6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

.rv{opacity:0;transform:translateY(16px);transition:opacity .8s ease,transform .8s ease}
.rv.rv-in{opacity:1;transform:none}
@media (min-width:640px){
  .c-in{padding:96px 24px 36px}
  .c-in h1{font-size:44px}
  .c-bg .a1{width:220px;top:-20px;left:-50px}
  .c-bg .a2{width:220px;bottom:-110px;right:-50px}
  .c-bg .a3{width:160px;bottom:-30px;left:-30px}
  .c-bg .a4{width:140px;top:-20px;right:-20px}
}
@media (prefers-reduced-motion:reduce){
  .rise,.seal,.open:after,.gb img,.mus.on{animation:none}
  .cover{transition:none}
  .cover.opening *{animation:none!important}
  .col .band .pl img,.col .band .pr2 img{animation:none!important;opacity:1!important}
  .rv{opacity:1;transform:none;transition:none}
}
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

export default function SongPhungXanhTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toSongPhungXanhW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const COVER = data.media.cover_url;
  const HERO = data.media.hero_url;
  const MUSIC = data.media.music_url ?? "";
  const GROOM_IMG = data.media.groom_url;
  const BRIDE_IMG = data.media.bride_url;
  const dress = W.dressColors.length > 0 ? W.dressColors : DEFAULT_DRESS;

  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const openTimer = useRef<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [lb, setLb] = useState<number | null>(null);
  const [modal, setModal] = useState<null | "rsvp" | number>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useScrollReveal(root, ".sec > *");

  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);
  const dd = String(day).padStart(2, "0"), mm = String(m).padStart(2, "0");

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

  useEffect(() => () => { if (openTimer.current) window.clearTimeout(openTimer.current); }, []);

  const openCard = () => {
    if (opening || open) return; // chặn bấm nhiều lần
    // Phát nhạc ngay lúc bấm: trình duyệt chỉ cho phát khi có thao tác của khách
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(true);
      return;
    }
    setOpening(true); // phượng to ra rồi mờ dần, xong mới mở thiệp
    openTimer.current = window.setTimeout(() => setOpen(true), OPEN_AT);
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
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${W.groom.short} & ${W.bride.short}`)}&dates=${fmt(d)}/${fmt(new Date(d.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(place)}`;
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;

  // Album: tối đa 4 ô, ô cuối hiện "+N" nếu còn ảnh. Chưa có ảnh thì dùng 4 ô màu giữ chỗ.
  const shown = PHOTOS.length ? PHOTOS.slice(0, 4) : [];
  const extra = PHOTOS.length - 4;
  const POS = data.media.photos.map((p) => p.pos ?? "50% 30%");

  const tileBg = (i: number): React.CSSProperties =>
    PHOTOS[i] ? { backgroundImage: `url(${PHOTOS[i]})`, backgroundPosition: POS[i], backgroundSize: "cover", backgroundRepeat: "no-repeat" } : { background: `linear-gradient(${150 + i * 30}deg,${th.mint},${th.ink})` };
  const N = PHOTOS.length;

  const DateRow = () => (
    <>
      <div className="dr"><span style={{ textAlign: "right" }}>{weekday}</span><u>|</u><b>{dd}</b><u>|</u><span style={{ textAlign: "left" }}>Tháng {mm}</span></div>
      <p className="yr">{y}</p>
      {W.lunar && <p className="lu">({W.lunar})</p>}
    </>
  );

  const sendWish = async () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) setWish({ name: "", text: "" });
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

  const vars = {
    "--page": th.page, "--ink": th.ink, "--paper": th.paper, "--mid": th.mid, "--deep": th.deep,
    "--leaf": th.leaf, "--mint": th.mint, "--gold": th.gold, "--card": th.card,
  } as React.CSSProperties;
  const tone = (k: string) => (k === "leaf" ? th.leaf : k === "ink" ? th.ink : k === "mint" ? th.mint : th.paper);

  return (
    <div ref={root} className={`sx ${display.variable} ${serif.variable} ${garamond.variable} ${hand.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop />}

      {/* BÌA */}
      <section className={`cover ${opening ? "opening" : ""} ${open ? "off" : ""}`} aria-hidden={open}
        style={COVER ? { background: `linear-gradient(rgba(12,34,22,.72),rgba(12,34,22,.82)),url(${COVER}) center/cover` } : undefined}>
        {RISE.map((x, i) => (
          <div key={i} className="rise" aria-hidden
            style={{ left: `${x.left}%`, fontSize: x.size, color: tone(x.tone), ["--d" as string]: `${x.dur}s`, ["--dl" as string]: `${x.delay}s`, ["--sw" as string]: `${x.sway}px` }}>囍</div>
        ))}
        <div className="cwrap">
          <div className="seal" aria-hidden><i /></div>
          <div className="card0">
            <div className="c-bg" aria-hidden>
              <img className="a1" src={IMG.phuong} alt="" onError={hide} />
              <img className="a2" src={IMG.phuong} alt="" onError={hide} />
              <img className="a3" src={IMG.hoa} alt="" onError={hide} />
              <img className="a4" src={IMG.hoa} alt="" onError={hide} />
            </div>
            <div className="c-in">
              <h1><span>{W.groom.short}</span><span>&amp;</span><span>{W.bride.short}</span></h1>
              <div className="orn" aria-hidden><i /><span style={{ opacity: 0.7 }}>❦</span><i /></div>
              <p className="c-date">{day} tháng {mm}, {y}</p>
              <div className="c-inv">
                <small>{T.invites}</small>
                <h2>{T.inviteSub}</h2>
              </div>
              <div><button className="open" onClick={openCard} disabled={opening}>{T.open}</button></div>
            </div>
          </div>
        </div>
      </section>

      <main className={`col ${open ? "on" : ""}`}>
        <div className="bgp" aria-hidden />
        {/* họa tiết mờ phía sau */}
        <img className="deco" src={IMG.line} alt="" aria-hidden onError={hide} style={{ right: "50%", top: "calc(var(--u)*800)", height: "calc(var(--u)*850)" }} />
        <img className="deco" src={IMG.line} alt="" aria-hidden onError={hide} style={{ left: "50%", top: "calc(var(--u)*2000)", height: "calc(var(--u)*850)", transform: "scaleX(-1)" }} />
        <img className="deco" src={IMG.hoa} alt="" aria-hidden onError={hide} style={{ left: "50%", top: "calc(var(--u)*1050)", height: "calc(var(--u)*390)", transform: "scaleX(-1)" }} />
        <img className="deco" src={IMG.hoa} alt="" aria-hidden onError={hide} style={{ right: "50%", top: "calc(var(--u)*1750)", height: "calc(var(--u)*600)" }} />

        {/* TÊN + DẢI XANH */}
        <header className="top">
          <div className="nmh"><div>{W.groom.short}</div><div>{W.bride.short}</div></div>
          <div className="band">
            <div className="strip" />
            <div className="pl"><img src={IMG.phuong2} alt="" onError={hide} /></div>
            <div className="hy"><img src={IMG.hy} alt="囍" onError={hide} /></div>
            <div className="pr2"><img src={IMG.phuong} alt="" onError={hide} /></div>
          </div>
          {HERO && <div className="hero-img" role="img" aria-label={`${W.groom.short} & ${W.bride.short}`} style={{ backgroundImage: `url(${HERO})` }} />}
        </header>

        {/* THÔNG TIN LỄ CƯỚI */}
        <section className="sec">
          <img className="flw" src={IMG.hoa} alt="" aria-hidden onError={hide} />
          <h2 className="ttl">{T.ceremonyInfo}</h2>
          <div className="pr">
            {[W.groom, W.bride].flatMap((p, i) => {
              const block = (
                <div key={`p${i}`}>
                  <p className="m">{T.parents}</p>
                  {p.parents.map((x) => <b key={x}>{x}</b>)}
                  {p.addr && <small>{p.addr}</small>}
                </div>
              );
              return i === 0 ? [block, <i key="sep" />] : [block];
            })}
          </div>
          <p className="ann">{T.announce[0]}<br />{T.announce[1]}</p>

          {GROOM_IMG && <img className="pt" src={GROOM_IMG} alt={W.groom.full} />}
          <h3 className="nm">{W.groom.full}</h3>
          {W.groom.rank && <p className="rk">{W.groom.rank}</p>}
          <p className="amp">&amp;</p>
          {BRIDE_IMG && <img className="pt" src={BRIDE_IMG} alt={W.bride.full} />}
          <h3 className="nm">{W.bride.full}</h3>
          {W.bride.rank && <p className="rk">{W.bride.rank}</p>}

          <p className="cer">{W.ceremonyPlace || "Lễ thành hôn được cử hành tại tư gia"}</p>
          <p className="atl">{T.at} <span className="tm">{W.ceremonyTime}</span></p>
          <DateRow />
        </section>

        {/* ALBUM */}
        {on("album") && (
          <section className="sec">
            <h2 className="ttl">{T.gallery}</h2>
            <div className="gal">
              {(shown.length ? shown : [0, 1, 2, 3]).map((_, i) => (
                <button key={i} style={tileBg(i)} onClick={() => N && setLb(i)} aria-label={`Xem ảnh ${i + 1}`}>
                  {i === 3 && extra > 0 && <span className="more">+{extra}</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* THÔNG TIN TIỆC CƯỚI */}
        <section className="sec">
          <h2 className="ttl">{T.receptionInfo}</h2>
          <p className="rcv">{T.receptionAt}</p>
          <p className="tm">{W.partyTime}</p>
          <DateRow />
          <div className="two">
            <div><small>{T.guestReception}</small><b>{W.guestTime}</b></div>
            <div><small>{T.reception}</small><b>{W.partyTime}</b></div>
          </div>
          {on("countdown") && (
            <>
              <p className="cdt">{T.countdown}</p>
              <p className="cd">{countdown}</p>
            </>
          )}
          <div><a className="lnk" href={calUrl} target="_blank" rel="noreferrer">{T.addCal}</a></div>
          <div style={{ marginTop: 22 }}>
            <button className="btn" onClick={() => setModal("rsvp")}>{T.rsvp}</button>
          </div>
        </section>

        {/* ĐỊA ĐIỂM */}
        {on("map") && (
          <section className="sec">
            <h2 className="ttl">{T.venue}</h2>
            <p className="vn">{W.venue}</p>
            <p className="ad">{W.address}</p>
            <iframe className="mapbox" title="Bản đồ" src={mapEmbed} loading="lazy" />
            <div style={{ marginTop: 18 }}><a className="btn ghost" href={mapUrl} target="_blank" rel="noreferrer">{T.directions}</a></div>
          </section>
        )}

        {/* DRESS CODE */}
        {on("dresscode") && (
          <section className="sec">
            <h2 className="ttl">{T.dress}</h2>
            {W.dress && <p style={{ marginTop: 10, fontSize: 15 }}>{W.dress}</p>}
            <div className="dc">{dress.map((c) => <i key={c} style={{ background: c }} />)}</div>
          </section>
        )}

        {/* LỊCH TRÌNH */}
        {on("schedule") && W.schedule.length > 0 && (
          <section className="sec">
            <h2 className="ttl">{T.schedule}</h2>
            <div className="tl">{W.schedule.map((x, i) => <div key={i}><span>{x.t}</span><i /><span>{x.n}</span></div>)}</div>
          </section>
        )}

        {/* SỔ LƯU BÚT */}
        {on("guestbook") && (
          <section className="sec">
            <h2 className="gbt">{T.guestbook}</h2>
            <div className="fc">
              <input placeholder="Nhập tên của bạn*" value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} maxLength={150} />
              <textarea rows={4} placeholder="Nhập lời chúc của bạn*" value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} maxLength={1000} />
              <div className="rw">
                <button className="wand" onClick={suggest} aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">🪄</button>
                <button className="pill" onClick={sendWish} disabled={sending}>{sending ? "Đang gửi..." : "Gửi lời chúc"}</button>
              </div>
              {wishError && <p role="alert" style={{ color: "#c0392b", fontSize: 13 }}>{wishError}</p>}
            </div>
            {wishes.length > 0 && (
              <div className="wl">
                {wishes.map((x, i) => (
                  <div className="wi" key={i}>
                    <div className="tp"><b>{x.name}</b><time>{stamp(x.at)}</time></div>
                    <p>{x.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* HỘP QUÀ */}
        {on("gifts") && W.gifts.length > 0 && (
          <section className="sec" style={{ paddingBottom: 48 }}>
            <h2 className="ttl">{T.gifts}</h2>
            <button className="gb" onClick={() => setModal(0)} aria-label="Mở hộp quà mừng">
              <img src={IMG.gift} alt="" onError={hide} /><small>{T.tap}</small>
            </button>
          </section>
        )}

        <footer className="ft">{W.closing || T.closing}</footer>
        <div className="ft2" aria-hidden>❦</div>
      </main>

      {MUSIC && open && (
        <button className={`mus ${playing ? "on" : ""}`} onClick={toggleMusic} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>♪</button>
      )}

      {lb !== null && N > 0 && (
        <div className="lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button className="x" onClick={() => setLb(null)} aria-label="Đóng">✕</button>
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + N - 1) % N); }} aria-label="Ảnh trước">‹</button>
          <div className="big" style={{ backgroundImage: `url(${PHOTOS[lb]})`, backgroundPosition: POS[lb] }} onClick={(e) => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % N); }} aria-label="Ảnh sau">›</button>
        </div>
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
                <h3>{T.rsvp}</h3>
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
                <p style={{ fontWeight: 700 }}>{W.gifts[modal].bank}</p>
                <p>{W.gifts[modal].no}</p>
                <p style={{ fontSize: 14, opacity: 0.8 }}>{W.gifts[modal].name}</p>
                <div style={{ marginTop: 18 }}><button className="btn" onClick={() => setModal(null)}>Đóng</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}