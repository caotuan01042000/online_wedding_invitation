"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Viaoda_Libre, Lora, Alex_Brush } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toGlassGardenW } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const display = Viaoda_Libre({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-display" });
const serif = Lora({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-serif" });
const script = Alex_Brush({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-script" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH CẦN BỔ SUNG (đặt trong frontend/public/glassgarden/) ============
   Thiếu file nào thì chỗ đó tự ẩn, trang không bị vỡ.
   - floral-background.webp : nền hoa lá nhạt, lặp lại (dùng cho trang và màn hình bìa)
   - leaf1-background.webp  : cành lá lớn mờ ở hai bên lề
   - leaf2-background.webp  : cành lá vừa (vừa làm nền lề, vừa làm trang trí nổi hai bên các mục)
   - leaf3-decoration.webp  : cành lá nhỏ chồng ở chân khung vòm đầu thiệp
   - leaf4-decoration.webp  : cành lá ở góc trên trái khung kính và ở góc thẻ bìa
   - leaf5-bottom.webp      : dải lá ở chân trang
   - calendar-heart.webp    : trái tim đánh dấu ngày cưới trên lịch
   - cake.webp, coming.webp, water.webp : ba icon xoay vòng trên lịch trình
================================================================================ */
const base = "/glassgarden/";
const IMG = {
  floral: `${base}floral-background.webp`,
  leaf1: `${base}leaf1-background.webp`,
  leaf2: `${base}leaf2-background.webp`,
  leaf3: `${base}leaf3-decoration.webp`,
  leaf4: `${base}leaf4-decoration.webp`,
  leaf5: `${base}leaf5-bottom.webp`,
  heart: `${base}calendar-heart.webp`,
  icons: [`${base}cake.webp`, `${base}coming.webp`, `${base}water.webp`],
};

// Màu mặc định (xanh olive nhạt). Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { page: "#FFFFFF", pri: "#7A8635", sec: "#333C00", card: "#FBFDF5" };

const T = {
  invites: "Thân Mời", open: "Mở thiệp", gallery: "Album ảnh cưới", ceremonyInfo: "Thông tin lễ cưới",
  announce: ["Trân trọng báo tin", "lễ thành hôn của con chúng tôi"], groom: "Chú rể", bride: "Cô dâu", at: "vào lúc",
  receptionInfo: "Thông tin tiệc cưới", receptionAt: "Tiệc cưới sẽ diễn ra vào lúc", guestReception: "Đón khách", reception: "Khai tiệc",
  countdown: "Cùng đếm ngược", units: ["Ngày", "Giờ", "Phút", "Giây"], addCal: "Thêm vào lịch", rsvp: "Xác nhận tham dự",
  venue: "Địa điểm tổ chức tiệc", directions: "Chỉ đường", dress: "Dress code", schedule: "Lịch trình ngày cưới",
  guestbook: "Sổ lưu bút", sendWish: "Gửi lời chúc", gifts: "Hộp quà mừng", tap: "Nhấn để mở",
  closing: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
};

// Cánh hoa rơi ở màn hình bìa: vị trí cố định (không random) để tránh lệch SSR
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 37 + 8) % 94,
  size: 10 + ((i * 7) % 14),
  delay: -((i * 3.1) % 19),
  dur: 18 + (i % 5) * 2,
  sway: ((i * 17) % 40) - 20,
  tone: i % 4,
}));

const CSS = `
.gg{min-height:100vh;background:var(--page);font-family:var(--f-serif),Georgia,serif;color:var(--sec)}
.gg *{box-sizing:border-box}
.gg h1,.gg h2,.gg h3,.gg p{margin:0;font-weight:400}
.gg :focus-visible{outline:2px solid var(--pri);outline-offset:3px}
.dsp{font-family:var(--f-display),"EB Garamond",cursive}
.scr{font-family:var(--f-script),cursive}
.pri{color:var(--pri)}
.sec{color:var(--sec)}
.up{text-transform:uppercase}

/* ===== BÌA: phong bì kính mờ + cánh hoa rơi ===== */
.cover{position:fixed;inset:0;z-index:50;display:flex;justify-content:center;overflow-y:auto;overflow-x:hidden;background:#fff center/200% auto repeat;transition:opacity .9s,visibility .9s}
.cover.off{opacity:0;visibility:hidden}
.cover .blur{position:absolute;inset:0;pointer-events:none;backdrop-filter:blur(7px) saturate(1.05);-webkit-backdrop-filter:blur(7px) saturate(1.05);background:rgba(255,255,255,.14)}
.cover .fall{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pt{position:absolute;top:-30px;animation:ambient-fall var(--d) ease-in-out var(--dl) infinite}
@keyframes ambient-fall{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:.9}90%{opacity:.9}100%{transform:translate(var(--sw),110vh) rotate(360deg);opacity:0}}
.cw{position:relative;z-index:10;margin:auto 0;width:310px;padding:30px 0}
.cwrap{position:relative}
.seal{position:absolute;left:50%;top:50px;z-index:5;width:56px;height:56px;transform:translate(-50%,-50%);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;background:radial-gradient(circle at 30% 30%,color-mix(in srgb,var(--pri) 85%,#fff),color-mix(in srgb,var(--pri) 70%,#000));box-shadow:0 4px 20px color-mix(in srgb,var(--pri) 50%,transparent)}
.cbox{position:relative;border-radius:8px;box-shadow:0 25px 60px -12px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.2),0 0 40px color-mix(in srgb,var(--pri) 15%,transparent)}
.cin{position:absolute;inset:0;border-radius:8px;overflow:hidden;background:rgba(255,255,255,.3);backdrop-filter:blur(6px) saturate(1.08);-webkit-backdrop-filter:blur(6px) saturate(1.08);border:1px solid color-mix(in srgb,var(--pri) 15%,transparent)}
.cin img{position:absolute;height:144px;width:auto;max-width:none;pointer-events:none}
.cin .a{top:-5%;left:-14px}
.cin .b{bottom:-5%;right:-14px;transform:scaleX(-1) rotate(85deg)}
.ctx{position:relative;z-index:10;text-align:center;padding:112px 24px 56px}
.ctx h1{display:flex;flex-direction:column;align-items:center;line-height:1.15;font-size:clamp(30px,9vw,36px);color:var(--pri);margin-bottom:8px}
.ctx h1 em{font-style:normal;font-size:20px;font-family:var(--f-script),cursive}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px;color:var(--pri)}
.orn i{width:40px;height:1px;background:linear-gradient(to right,transparent,var(--pri))}
.orn i:last-child{transform:scaleX(-1)}
.cd1{font-size:18px;margin-bottom:20px;color:color-mix(in srgb,var(--sec) 80%,transparent)}
.cd2{font-size:18px;font-weight:300;margin-bottom:22px;color:color-mix(in srgb,var(--sec) 80%,transparent)}
.btn{display:inline-block;border:1px solid var(--pri);background:none;color:var(--pri);padding:9px 28px;font:inherit;font-size:15px;border-radius:999px;cursor:pointer;text-decoration:none;transition:background .2s,color .2s,transform .2s}
.btn:hover{background:var(--pri);color:#fff}
.btn.solid{background:var(--pri);color:#fff;box-shadow:0 4px 14px color-mix(in srgb,var(--pri) 35%,transparent);position:relative;overflow:hidden}
.btn.solid:hover{transform:scale(1.03)}
.btn.lg{font-size:18px;padding:10px 34px;font-weight:600}
.btn.solid:after{content:"";position:absolute;top:0;bottom:0;width:32px;left:-40px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:shine 3s ease-in-out infinite}
@keyframes shine{0%{left:-40px}60%,100%{left:120%}}
.lnk{color:var(--sec);text-decoration:underline;text-underline-offset:4px;font-size:14px}

/* ===== TRANG ===== */
.col{max-width:760px;margin:0 auto;position:relative;overflow:hidden;container-type:inline-size;background-color:#fff;background-image:linear-gradient(rgba(255,255,255,.5),rgba(255,255,255,.5)),var(--floral);background-repeat:no-repeat,repeat;background-size:auto,200% auto;background-position:top left,top left;box-shadow:0 0 50px color-mix(in srgb,var(--sec) 14%,transparent)}
.asset{pointer-events:none;max-width:none;height:auto}

/* HERO */
.hero{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;padding:139px 0 180px}
.hw{position:relative;width:54%;max-width:239px}
.hw .l1,.hw .l2,.hw .l3{position:absolute;z-index:0;width:163.2%}
.hw .l1{left:-79.7%;top:-50.8%;transform:rotate(180deg);opacity:.9}
.hw .l2{left:19%;top:36.4%;opacity:.9}
.hw .l3{left:26.2%;top:83%;z-index:30;width:72%;transform:translate(-50%,-50%) rotate(-35.56deg);filter:drop-shadow(2px 3px 3px rgba(51,60,0,.16))}
.arch{position:relative;z-index:20;width:100%;aspect-ratio:239/368;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;padding:0 20px;text-align:center;border-radius:500px;color:var(--pri);background:color-mix(in srgb,var(--pri) 6%,transparent);backdrop-filter:blur(6px) saturate(1.06);-webkit-backdrop-filter:blur(6px) saturate(1.06);border:1px solid rgba(255,255,255,.6);box-shadow:inset 1.5px 1.5px 2px rgba(255,255,255,.5),inset -1.5px -1.5px 3px color-mix(in srgb,var(--pri) 12%,transparent),0 8px 26px -10px rgba(51,60,0,.16)}
.arch .nmh{width:100%;line-height:1;letter-spacing:.02em;font-size:clamp(22px,7.6vw,33px);overflow-wrap:anywhere}
.arch .amp{font-size:clamp(18px,5.4vw,24px);line-height:1;opacity:.9}

/* KHUNG KÍNH CHÍNH */
.wrap{position:relative;isolation:isolate;margin:0 6.12%;padding-bottom:22%}
.dl{position:absolute;z-index:0;height:auto;max-width:none;pointer-events:none;width:78%;transform:translateY(-50%) rotate(-25deg)}
.dl.w1{width:100%}
.dl.r{right:-41%}.dl.lf{left:-41%}
.dl.m{transform:translateY(-50%) rotate(-25deg) scale(-1,-1)}
.l4{position:absolute;z-index:20;left:-12.7%;top:-40px;width:57.6%;height:auto;max-width:none;pointer-events:none;filter:drop-shadow(3px 4px 3px rgba(51,60,0,.18))}
.gl{position:relative;z-index:10;border-radius:30px 30px 0 0;display:flex;flex-direction:column;align-items:center;gap:23px;padding:50px 0 42%;background:color-mix(in srgb,var(--pri) 9%,transparent);backdrop-filter:blur(6px) saturate(1.06);-webkit-backdrop-filter:blur(6px) saturate(1.06);border:1px solid rgba(255,255,255,.6);box-shadow:inset 1.5px 1.5px 2px rgba(255,255,255,.5),inset -1.5px -1.5px 3px color-mix(in srgb,var(--pri) 12%,transparent),0 8px 26px -10px rgba(51,60,0,.16)}
.s{position:relative;isolation:isolate;width:100%;padding:0 11px;text-align:center}
.s>.in{position:relative;z-index:10;display:flex;flex-direction:column;align-items:center}
.sl{position:absolute;z-index:20;height:auto;max-width:none;width:42%;pointer-events:none;filter:drop-shadow(3px 4px 3px rgba(51,60,0,.18))}
.sl.r{right:-14%}.sl.lf{left:-14%}
.h{font-family:var(--f-serif),serif;font-weight:700;font-size:20px;text-transform:uppercase;text-align:center;color:var(--pri);margin-bottom:20px}

/* THÔNG TIN */
.pr{width:100%;display:grid;grid-template-columns:1fr auto 1fr;gap:4px 12px;justify-content:center;color:var(--pri)}
.pr .sd{grid-row:span 4;display:grid;grid-template-rows:subgrid;justify-items:center;min-width:0;text-align:center;max-width:180px}
.pr .m{font-size:12px;color:var(--sec)}
.pr b{font-weight:600;font-size:15px;line-height:1.7;overflow-wrap:anywhere;color:var(--pri)}
.pr small{font-size:10px;line-height:1.4;margin-top:4px;color:var(--sec)}
.pr .dv{grid-row:span 4;width:1px;height:50px;align-self:center;background:var(--sec);opacity:.5}
.ann{margin-top:22px;font-size:16px;line-height:1.7;color:var(--pri)}
.pp{width:130px;height:170px;border-radius:999px 999px 12px 12px;object-fit:cover;display:block;margin:22px auto 0;border:2px solid rgba(255,255,255,.8)}
.nm{font-size:clamp(34px,11vw,43px);line-height:1.25;margin-top:18px;color:var(--pri)}
.rk{font-size:10px;letter-spacing:.12em;font-weight:700;color:var(--sec);margin-top:4px;text-transform:uppercase}
.amp2{font-size:30px;line-height:1;margin:6px 0 0;color:var(--pri)}
.cer{margin-top:26px;font-size:16px;line-height:1.7;text-transform:uppercase}
.tm{margin-top:10px;font-size:16px;letter-spacing:.04em;text-transform:uppercase;display:flex;justify-content:center;gap:6px}
.dt{display:flex;align-items:center;justify-content:center;gap:9px;margin:12px 0 6px;color:var(--pri)}
.dt b{font-size:30px;font-weight:400;line-height:1}
.dt i{width:1px;height:46px;background:var(--sec);opacity:.55}
.dt span{font-size:12px;text-transform:uppercase;line-height:1.5;text-align:left;display:flex;flex-direction:column}
.dt .wd{text-align:right}
.yr{font-size:18px;text-transform:uppercase;color:var(--pri)}
.lu{margin-top:6px;font-size:12px;text-transform:uppercase;font-weight:600}

/* ALBUM */
.gal{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:100%;max-width:432px;margin:6px auto 0;padding:0 8px}
.gal button{position:relative;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--pri) 20%,transparent);border-radius:12px;background-color:rgba(255,255,255,.27);background-size:cover;background-position:center;padding:0;cursor:pointer;overflow:hidden;transition:transform .3s}
.gal button:hover{transform:scale(1.02)}
.lb{position:fixed;inset:0;z-index:80;background:rgba(20,25,0,.85);display:flex;align-items:center;justify-content:center;gap:10px;padding:16px}
.lb .big{width:min(360px,72vw);aspect-ratio:3/4;border-radius:14px;background-size:cover;background-position:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.lb button{background:none;border:0;color:#fff;font-size:34px;cursor:pointer;padding:6px}
.lb .x{position:absolute;top:12px;right:16px}
.lb .cn{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font-size:13px;letter-spacing:.1em}

/* TIỆC */
.rc{font-size:16px;text-transform:uppercase;letter-spacing:.04em;font-weight:600;color:var(--pri);margin-bottom:6px}
.two{display:flex;gap:40px;justify-content:center;margin-top:20px}
.two small{display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px}
.two b{font-size:20px;font-weight:600;color:var(--pri)}
.cdt{margin:26px 0 10px;font-size:15px;text-transform:uppercase}
.cdn{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:340px}
.cdn div{padding:10px 0;border-radius:12px;background:rgba(255,255,255,.5);border:1px solid color-mix(in srgb,var(--pri) 25%,transparent)}
.cdn b{display:block;font-size:22px;font-weight:600;color:var(--pri)}
.cdn span{font-size:10px;letter-spacing:.08em;text-transform:uppercase}
.calbox{width:100%;max-width:325px;margin:30px auto 0;border:1px solid var(--sec);border-radius:28px;padding:20px}
.cal h3{text-align:center;font-weight:600;font-size:16px;margin-bottom:10px;color:var(--pri)}
.cal .g{display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px}
.cal .w{padding:6px 0;font-size:12px;color:var(--pri);border-bottom:2px solid var(--pri);margin-bottom:6px;font-weight:600}
.cal i{position:relative;font-style:normal;padding:9px 0;font-size:14px;color:var(--pri)}
.cal .on:before{content:"♥";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40px;color:var(--pri)}
.cal .on img{position:absolute;left:50%;top:50%;width:150%;transform:translate(-50%,-50%);z-index:1}
.cal u{position:relative;z-index:2;text-decoration:none}
.cal .on u{color:#fff;font-weight:600;font-size:13px}
.mt{margin-top:16px}

/* BẢN ĐỒ + DRESS + LỊCH TRÌNH */
.vn{font-size:20px;font-weight:700;text-transform:uppercase;color:var(--pri);max-width:340px}
.va{font-size:12px;margin:6px 0 4px;max-width:340px;line-height:1.6}
.map{display:block;width:100%;max-width:338px;height:267px;border:1px solid var(--pri);border-radius:15px;margin-top:8px}
.dc{display:flex;gap:22px;justify-content:center;margin-top:16px}
.dc i{width:46px;height:46px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.tl{position:relative;width:100%;max-width:340px;display:flex;flex-direction:column;gap:13px;padding:2px 16px}
.tl:before{content:"";position:absolute;left:50%;top:20px;bottom:20px;width:1px;background:var(--pri);opacity:.6}
.tl div{position:relative;display:grid;grid-template-columns:1fr 44px 1fr;align-items:center}
.tl .t{text-align:right;padding-right:10px;font-weight:700;color:var(--pri);font-size:16px}
.tl .n{text-align:left;padding-left:10px;font-size:15px}
.tl .ic{width:44px;height:44px;border-radius:50%;background:#fff;border:1px solid color-mix(in srgb,var(--pri) 30%,transparent);display:flex;align-items:center;justify-content:center;position:relative;z-index:1}
.tl .ic img{width:30px;height:30px;object-fit:contain}
.tl .ic i{width:10px;height:10px;border-radius:50%;background:var(--pri)}

/* LƯU BÚT */
.fc{width:100%;max-width:340px;padding:22px;text-align:left;border-radius:16px;border:1px solid color-mix(in srgb,var(--pri) 35%,transparent);background:rgba(255,255,255,.8)}
.fc input,.fc textarea{display:block;width:100%;border:1px solid color-mix(in srgb,var(--pri) 53%,transparent);border-radius:8px;padding:10px 12px;font:inherit;font-size:14px;color:var(--pri);background:#fff;resize:none}
.fc input{margin-bottom:10px}
.fc input::placeholder,.fc textarea::placeholder{color:#a9ae8d}
.fc .rw{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
.wand{width:42px;height:36px;border:1px solid color-mix(in srgb,var(--pri) 40%,transparent);border-radius:8px;background:#fff;font-size:17px;cursor:pointer}
.wl{width:100%;max-width:340px;margin-top:14px;display:grid;gap:10px;max-height:340px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--pri) 40%,transparent) transparent}
.wi{text-align:left;padding:14px 16px;font-size:14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--pri) 35%,transparent);background:rgba(255,255,255,.8)}
.wi .tp{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.wi b{font-weight:700;color:var(--pri)}
.wi time{font-size:11px;opacity:.6;white-space:nowrap}
.wi p{margin-top:6px;line-height:1.6;overflow-wrap:anywhere}

/* QUÀ */
.env{display:flex;justify-content:center;align-items:center;height:190px;background:none;border:0;cursor:pointer;margin:0 auto;color:inherit}
.env i{display:block;position:relative;width:86px;height:150px;border-radius:6px;background:linear-gradient(145deg,#fbfdf5,#dfe6c3);border:1px solid color-mix(in srgb,var(--pri) 35%,transparent);box-shadow:0 14px 26px -12px rgba(51,60,0,.45)}
.env i:before{content:"";position:absolute;left:0;right:0;top:0;height:50px;background:linear-gradient(145deg,#c9d6a8,var(--pri));clip-path:polygon(0 0,100% 0,50% 100%);opacity:.9}
.env i:nth-child(1){transform:rotate(-14deg) translateX(12px)}
.env i:nth-child(2){transform:rotate(12deg) translateX(-12px) scale(.92)}
.tap{font-size:13px;margin-top:2px}

/* CHÂN TRANG */
.ft{position:relative;z-index:20;display:flex;flex-direction:column;align-items:center;padding:0 24px;text-align:center}
.ft p{font-size:15px;color:var(--pri);line-height:1.6}
.ft svg{margin-top:22px;color:var(--pri)}
.l5{position:absolute;left:50%;bottom:0;z-index:5;width:150%;height:auto;max-width:none;transform:translate(-50%,50%);pointer-events:none;filter:drop-shadow(3px 4px 3px rgba(51,60,0,.15))}

/* MODAL + NHẠC */
.modal{position:fixed;inset:0;z-index:70;background:rgba(30,36,0,.55);display:flex;align-items:center;justify-content:center;padding:20px}
.box{width:100%;max-width:370px;max-height:92vh;overflow:auto;background:var(--card);color:var(--sec);border:1px solid color-mix(in srgb,var(--pri) 40%,transparent);border-radius:20px;padding:26px;text-align:left}
.box h3{text-align:center;font-weight:700;text-transform:uppercase;letter-spacing:.04em;font-size:17px;margin-bottom:18px;color:var(--pri)}
.box label{display:block;font-size:14px;margin-bottom:14px}
.box input,.box textarea,.box select{width:100%;margin-top:4px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--pri) 50%,transparent);border-radius:10px;font:inherit;background:#fff;color:var(--pri)}
.seg{display:flex;gap:10px;margin-bottom:14px}
.seg label{flex:1;margin:0;text-align:center;border:1px solid color-mix(in srgb,var(--pri) 50%,transparent);border-radius:10px;padding:9px 4px;cursor:pointer;font-size:14px}
.seg label.on{background:var(--pri);color:#fff}
.seg input{position:absolute;opacity:0;width:0}
.qr{width:190px;height:190px;margin:14px auto;border:1px dashed var(--pri);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:12px;padding:12px;text-align:center}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.mus{position:fixed;right:16px;bottom:16px;z-index:60;width:46px;height:46px;border-radius:50%;border:0;background:var(--pri);color:#fff;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;gap:3px;padding:14px 0;box-shadow:0 8px 24px rgba(51,60,0,.3)}
.mus b{display:block;width:4px;height:6px;border-radius:2px;background:#fff}
.mus.on b{animation:eq 1s ease-in-out infinite alternate}
.mus.on b:nth-child(2){animation-delay:-.4s}.mus.on b:nth-child(3){animation-delay:-.7s}
@keyframes eq{from{height:5px}to{height:16px}}

.rv{opacity:0;transform:translateY(16px);transition:opacity .8s ease,transform .8s ease}
.rv.rv-in{opacity:1;transform:none}

/* MÀN HÌNH RỘNG: cột rộng từ 600px trở lên thì phóng to chữ và khoảng cách */
@container (min-width:600px){
  .hero{padding:170px 0 215px}
  .hw{width:40%;max-width:none}
  .arch .nmh{font-size:42px}
  .arch{gap:16px}
  .l4{top:-86px}
  .gl{gap:30px;padding-top:64px}
  .s{padding:0 26px}
  .h{font-size:26px}
  .pr{gap:4px 32px}
  .pr .sd{max-width:280px}
  .pr .m{font-size:14px}.pr b{font-size:18px}.pr small{font-size:12px}
  .pr .dv{height:70px}
  .ann{font-size:20px}
  .nm{font-size:66px}
  .rk{font-size:12px}
  .cer,.tm{font-size:20px}
  .dt b{font-size:40px}.dt span{font-size:16px}.dt i{height:56px}
  .yr{font-size:24px}
  .gal{grid-template-columns:repeat(3,1fr);max-width:600px;gap:12px}
  .rc{font-size:20px}
  .two b{font-size:24px}
  .calbox{max-width:400px;padding:28px}
  .map{max-width:480px;height:320px}
  .tl{max-width:440px}
  .tl .t,.tl .n{font-size:18px}
  .fc,.wl{max-width:440px}
}
@media (min-width:640px){.cw{width:520px}.ctx{padding-top:96px;padding-bottom:32px}}
@media (min-width:900px){.cw{width:600px}}
@media (max-width:359px){.dsp.ctx,.ctx h1{font-size:28px}}
@media (prefers-reduced-motion:reduce){
  .cover,.pt,.mus.on b,.btn.solid:after,.gal button{transition:none;animation:none}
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

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];

// Ảnh trang trí: thiếu file thì ẩn, không để lại icon ảnh vỡ.
function Asset({ src, className, style, fallback = null }: { src: string; className?: string; style?: React.CSSProperties; fallback?: React.ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) return <>{fallback}</>;
  return <img src={src} alt="" aria-hidden className={`asset ${className ?? ""}`} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

function Petal({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} style={{ color }} aria-hidden>
      <g>
        {[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="12" cy="5" rx="2.2" ry="4.5" transform={`rotate(${r} 12 12)`} />)}
      </g>
      <circle cx="12" cy="12" r="1.8" fillOpacity=".45" />
    </svg>
  );
}
const PETAL_COLORS = ["#e3e9d2", "#c9d6a8", "#ffffff", "#eef1e2"];

// Cành lá lớn mờ ở hai bên lề khung kính (vị trí theo % chiều cao khung).
type Deco = { src: string; side: "r" | "lf"; top: number; mirrored?: boolean };
const DECOS: Deco[] = [
  { src: IMG.leaf2, side: "r", top: 6.5 },
  { src: IMG.leaf1, side: "lf", top: 16, mirrored: true },
  { src: IMG.leaf1, side: "r", top: 37.8 },
  { src: IMG.leaf2, side: "lf", top: 49, mirrored: true },
  { src: IMG.leaf2, side: "r", top: 71.4 },
  { src: IMG.leaf1, side: "lf", top: 86.9, mirrored: true },
];

export default function GlassGardenTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toGlassGardenW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "50% 30%");
  const COVER_BG = data.media.background_url; // ảnh nền hoa lá riêng (tuỳ chọn), mặc định dùng floral-background
  const MUSIC = data.media.music_url ?? "";
  const GROOM_IMG = data.media.groom_url;
  const BRIDE_IMG = data.media.bride_url;

  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [lb, setLb] = useState<number | null>(null);
  const [modal, setModal] = useState<null | "rsvp" | number>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useScrollReveal(root, ".gl .s > .in > *");

  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);
  const dd = String(day).padStart(2, "0");
  const mm = String(m).padStart(2, "0");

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

  const openCard = () => {
    setOpen(true);
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const cdv = [
    s === null ? "–" : Math.floor(s / 86400),
    s === null ? "–" : Math.floor((s % 86400) / 3600),
    s === null ? "–" : Math.floor((s % 3600) / 60),
    s === null ? "–" : s % 60,
  ];

  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // thứ Hai đầu tuần
  const cells = [...Array(offset).fill(0), ...Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => i + 1)];

  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${W.groom.short} & ${W.bride.short}`)}&dates=${fmt(d)}/${fmt(new Date(d.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(place)}`;
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;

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

  const floral = COVER_BG ?? IMG.floral;
  const vars = { "--page": th.page, "--pri": th.pri, "--sec": th.sec, "--card": th.card, "--floral": `url(${floral})` } as React.CSSProperties;

  const DateBlock = ({ lead }: { lead?: string }) => (
    <>
      {lead && <p className="tm">{lead}</p>}
      <div className="dt">
        <span className="wd">{weekday}</span><i /><b>{dd}</b><i /><span><span>Tháng {mm}</span></span>
      </div>
      <p className="yr">{y}</p>
      {W.lunar && <p className="lu">({W.lunar})</p>}
    </>
  );

  return (
    <div ref={root} className={`gg ${display.variable} ${serif.variable} ${script.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop />}

      {/* BÌA */}
      <section className={`cover ${open ? "off" : ""}`} aria-hidden={open} style={{ backgroundImage: `url(${floral})` }}>
        <div className="blur" />
        <div className="fall" aria-hidden>
          {PETALS.map((p, i) => (
            <div key={i} className="pt" style={{ left: `${p.left}%`, ["--d" as string]: `${p.dur}s`, ["--dl" as string]: `${p.delay}s`, ["--sw" as string]: `${p.sway}px` }}>
              <Petal size={p.size} color={PETAL_COLORS[p.tone]} />
            </div>
          ))}
        </div>
        <div className="cw">
          <div className="cwrap">
            <div className="seal" aria-hidden>♥</div>
            <div className="cbox">
              <div className="cin" aria-hidden>
                <Asset src={IMG.leaf4} className="a" />
                <Asset src={IMG.leaf4} className="b" />
              </div>
              <div className="ctx">
                <h1 className="dsp">
                  <span>{W.groom.short}</span>
                  <em>&amp;</em>
                  <span>{W.bride.short}</span>
                </h1>
                <div className="orn" aria-hidden><i />❦<i /></div>
                <p className="cd1">{day} tháng {m}, {y}</p>
                <p className="cd2">{T.invites}</p>
                <button className="btn solid lg" onClick={openCard}>{T.open}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="col">
        {/* HERO: khung vòm kính */}
        <section className="hero">
          <div className="hw">
            <Asset src={IMG.leaf1} className="l1" />
            <Asset src={IMG.leaf1} className="l2" />
            <div className="arch">
              <div className="nmh dsp">{W.groom.short}</div>
              <span className="amp scr">&amp;</span>
              <div className="nmh dsp">{W.bride.short}</div>
            </div>
            <Asset src={IMG.leaf3} className="l3" />
          </div>
        </section>

        <div className="wrap">
          {DECOS.map((c, i) => (
            <Asset key={i} src={c.src} className={`dl ${c.src === IMG.leaf1 ? "w1" : ""} ${c.side} ${c.mirrored ? "m" : ""}`} style={{ top: `${c.top}%` }} />
          ))}
          <Asset src={IMG.leaf4} className="l4" />

          <div className="gl">
            {/* THÔNG TIN LỄ CƯỚI */}
            <section className="s">
              <Asset src={IMG.leaf2} className="sl r" style={{ bottom: -40, transform: "translate(30%,0) rotate(-25.86deg)" }} />
              <div className="in">
                <h2 className="h">{T.ceremonyInfo}</h2>
                <div className="pr">
                  {[W.groom, W.bride].flatMap((p, i) => {
                    const block = (
                      <div className="sd" key={`p${i}`}>
                        <p className="m">Ông bà</p>
                        {p.parents.map((x) => <b key={x}>{x}</b>)}
                        {p.addr && <small>{p.addr}</small>}
                      </div>
                    );
                    return i === 0 ? [block, <div className="dv" key="sep" />] : [block];
                  })}
                </div>
                <p className="ann">{T.announce[0]}<br />{T.announce[1]}</p>

                {GROOM_IMG && <img className="pp" src={GROOM_IMG} alt={W.groom.full} />}
                <h3 className="nm dsp">{W.groom.full}</h3>
                <p className="rk">{W.groom.rank || T.groom}</p>
                <p className="amp2 scr">&amp;</p>
                {BRIDE_IMG && <img className="pp" src={BRIDE_IMG} alt={W.bride.full} />}
                <h3 className="nm dsp" style={{ marginTop: BRIDE_IMG ? 18 : 4 }}>{W.bride.full}</h3>
                <p className="rk">{W.bride.rank || T.bride}</p>

                <p className="cer pri">{W.ceremonyPlace || "Lễ thành hôn được cử hành tại tư gia"}</p>
                <DateBlock lead={`${T.at} ${W.ceremonyTime}`} />
              </div>
            </section>

            {/* ALBUM */}
            {on("album") && PHOTOS.length > 0 && (
              <section className="s">
                <div className="in">
                  <h2 className="h">{T.gallery}</h2>
                  <div className="gal">
                    {PHOTOS.map((u, i) => (
                      <button key={i} style={{ backgroundImage: `url(${u})`, backgroundPosition: POS[i] }} onClick={() => setLb(i)} aria-label={`Xem ảnh ${i + 1}`} />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* THÔNG TIN TIỆC CƯỚI */}
            <section className="s">
              <Asset src={IMG.leaf2} className="sl lf" style={{ top: 170, transform: "translate(-30%,0) rotate(32.55deg) scaleX(-1)" }} />
              <div className="in">
                <h2 className="h">{T.receptionInfo}</h2>
                <p className="rc">{T.receptionAt}</p>
                <DateBlock lead={W.partyTime} />
                <div className="two">
                  <div><small>{T.guestReception}</small><b>{W.guestTime}</b></div>
                  <div><small>{T.reception}</small><b>{W.partyTime}</b></div>
                </div>

                {on("countdown") && (
                  <>
                    <h3 className="cdt">{T.countdown}</h3>
                    <div className="cdn">{cdv.map((v, i) => <div key={i}><b>{String(v).padStart(2, "0")}</b><span>{T.units[i]}</span></div>)}</div>
                  </>
                )}

                <div className="calbox cal">
                  <h3>Tháng {m} / {y}</h3>
                  <div className="g">
                    {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <div key={x} className="w">{x}</div>)}
                    {cells.map((c, i) => (
                      <i key={i} className={c === day ? "on" : ""}>
                        {c === day && <Asset src={IMG.heart} />}
                        <u>{c || ""}</u>
                      </i>
                    ))}
                  </div>
                </div>
                <div className="mt"><a className="lnk" href={calUrl} target="_blank" rel="noreferrer">{T.addCal}</a></div>
                <div style={{ marginTop: 22 }}><button className="btn solid" onClick={() => setModal("rsvp")}>{T.rsvp}</button></div>
              </div>
            </section>

            {/* ĐỊA ĐIỂM */}
            {on("map") && (
              <section className="s">
                <div className="in">
                  <h2 className="h">{T.venue}</h2>
                  <p className="vn">{W.venue}</p>
                  <p className="va">{W.address}</p>
                  <iframe className="map" title="Bản đồ" src={mapEmbed} loading="lazy" />
                  <div style={{ marginTop: 18 }}><a className="btn" href={mapUrl} target="_blank" rel="noreferrer">{T.directions}</a></div>
                </div>
              </section>
            )}

            {/* DRESS CODE */}
            {on("dresscode") && (W.dress || W.dressColors.length > 0) && (
              <section className="s">
                <Asset src={IMG.leaf2} className="sl lf" style={{ top: -40, transform: "translate(-30%,0) rotate(30.18deg) scaleX(-1)" }} />
                <div className="in">
                  <h2 className="h" style={{ marginBottom: 8 }}>{T.dress}</h2>
                  {W.dress && <p style={{ fontSize: 14 }}>{W.dress}</p>}
                  {W.dressColors.length > 0 && <div className="dc">{W.dressColors.map((c) => <i key={c} style={{ background: c }} />)}</div>}
                </div>
              </section>
            )}

            {/* LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section className="s">
                <div className="in">
                  <h2 className="h">{T.schedule}</h2>
                  <div className="tl">
                    {W.schedule.map((x, i) => (
                      <div key={i}>
                        <span className="t">{x.t}</span>
                        <span className="ic"><Asset src={IMG.icons[i % IMG.icons.length]} fallback={<i />} /></span>
                        <span className="n">{x.n}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* SỔ LƯU BÚT */}
            {on("guestbook") && (
              <section className="s">
                <div className="in">
                  <h2 className="h">{T.guestbook}</h2>
                  <div className="fc">
                    <input placeholder="Nhập tên của bạn*" value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} maxLength={150} />
                    <textarea rows={4} placeholder="Nhập lời chúc của bạn*" value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} maxLength={1000} />
                    <div className="rw">
                      <button className="wand" onClick={suggest} aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">🪄</button>
                      <button className="btn pill" onClick={sendWish} disabled={sending}>{T.sendWish}</button>
                        {wishError && <p role="alert" style={{ color: "#c0392b", fontSize: 13 }}>{wishError}</p>}
                    </div>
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
                </div>
              </section>
            )}

            {/* HỘP QUÀ */}
            {on("gifts") && W.gifts.length > 0 && (
              <section className="s">
                <Asset src={IMG.leaf2} className="sl r" style={{ top: 120, transform: "translate(30%,0) rotate(-32.03deg)" }} />
                <div className="in">
                  <h2 className="h" style={{ marginBottom: 0 }}>{T.gifts}</h2>
                  <button className="env" onClick={() => setModal(0)} aria-label="Mở hộp quà mừng"><i /><i /></button>
                  <p className="tap">{T.tap}</p>
                </div>
              </section>
            )}

            <footer className="ft">
              <p>{W.closing || T.closing}</p>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 21s-7.5-4.6-9.6-9.3C1 8.3 2.9 5 6.2 5c2 0 3.2 1 3.8 2 .6-1 1.8-2 3.8-2 3.3 0 5.2 3.3 3.8 6.7C19.5 16.4 12 21 12 21z" /></svg>
            </footer>

            <Asset src={IMG.leaf5} className="l5" />
          </div>
        </div>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button className="x" onClick={() => setLb(null)} aria-label="Đóng">✕</button>
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <div className="big" style={{ backgroundImage: `url(${PHOTOS[lb]})`, backgroundPosition: POS[lb] }} onClick={(e) => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
          <p className="cn">{lb + 1} / {PHOTOS.length}</p>
        </div>
      )}

      {MUSIC && open && (
        <button className={`mus ${playing ? "on" : ""}`} onClick={toggleMusic} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}><b /><b /><b /></button>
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
                <div style={{ textAlign: "center" }}><button className="btn solid" onClick={sendRsvp}>Gửi xác nhận</button></div>
              </>
            ))}
            {typeof modal === "number" && W.gifts[modal] && (
              <>
                <div className="seg">
                  {W.gifts.map((g, i) => <label key={i} className={modal === i ? "on" : ""} onClick={() => setModal(i)}>{g.who}</label>)}
                </div>
                <div className="qr">{W.gifts[modal].qr ? <img src={W.gifts[modal].qr} alt="Mã QR" /> : "Chưa có ảnh QR"}</div>
                <p style={{ fontWeight: 700, color: "var(--pri)" }}>{W.gifts[modal].bank}</p>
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