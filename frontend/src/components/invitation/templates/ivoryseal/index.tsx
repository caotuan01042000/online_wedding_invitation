"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Pinyon_Script, Cormorant_Garamond, EB_Garamond } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toIvorySealW } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const script = Pinyon_Script({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-pinyon" });
const corm = Cormorant_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-corm" });
const body = EB_Garamond({ subsets: ["vietnamese", "latin"], weight: ["400", "500"], variable: "--f-ebg" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH TRANG TRÍ (tùy chọn, đặt trong frontend/public/ivoryseal/) ============
   Thiếu file nào thì chỗ đó tự dùng hình vẽ bằng CSS hoặc ẩn đi, trang không bị vỡ.
   bia-thiep.webp   : nền hai cánh bìa (giấy dập nổi)     nen-goc.webp : nền lặp của cả trang
   sap-vang.webp    : dấu sáp vàng (nền trong suốt)
   canh-hoa-tren.webp / canh-hoa-duoi.webp : cành hoa góc trên / dưới màn đầu
   hoa-cuoi.webp    : bó hoa cạnh phong bì   hop-nhan.webp : hộp nhẫn
   thien-nga.webp   : đôi thiên nga           vien-hoa.webp : dây hoa dọc mép
   Ảnh bìa trong phong bì: kind "cover". Ảnh cuối trang: ảnh album cuối. Ảnh chú rể / cô dâu: "groom" / "bride".
================================================================================ */
const B = "/ivoryseal/";
const IMG = {
  paper: `${B}bia-thiep.webp`, bg: `${B}nen-goc.webp`, seal: `${B}sap-vang.webp`,
  top: `${B}canh-hoa-tren.webp`, bottom: `${B}canh-hoa-duoi.webp`, bouquet: `${B}hoa-cuoi.webp`,
  ring: `${B}hop-nhan.webp`, swan: `${B}thien-nga.webp`, vine: `${B}vien-hoa.webp`,
};

// Mặc định theo tông trắng ngà. Ghi đè bằng tbl_templates.config.theme hoặc settings từng thiệp.
const DEFAULTS = { ivory: "#FFFDF9", cream: "#F8F1E6", rose: "#C98A8F", gold: "#B08A4F", goldl: "#D9C29A", ink: "#4A3F38", soft: "#8A7B70", line: "#EADFCD" };
const DEFAULT_DRESS = ["#FFFDF9", "#F3E6D3", "#E8C4C4", "#D9C29A"];

const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];

const ICONS = [
  "M4 20V9l8-5 8 5v11M9 20v-6h6v6",
  "M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8.5 20h7",
  "M5 20h14v-7H5zM5 15.5c2.3 1.4 4.7 1.4 7 0s4.7-1.4 7 0M12 13V9",
  "M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
];

const CSS = `
.iv{min-height:100vh;background:#e9e0d1;font-family:var(--f-ebg),Georgia,serif;color:var(--ink)}
.iv *{box-sizing:border-box}
.iv :is(h1,h2,h3,p,ol,figure,blockquote){margin:0;font-weight:400}
.iv :focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.sc{font-family:var(--f-pinyon),cursive}
.cm{font-family:var(--f-corm),serif}
.col{--u:min(calc(100cqw / 390),1.25px);width:100%;max-width:480px;margin:0 auto;container-type:inline-size;position:relative;overflow:hidden;
  background-color:var(--cream);background-image:var(--bg-img);background-size:100% auto;background-repeat:repeat-y;box-shadow:0 0 60px rgba(90,70,40,.25)}
.asset{position:absolute;pointer-events:none;max-width:none;height:auto;user-select:none}

/* ===== CỔNG: hai cánh bìa + dấu sáp ===== */
.gate{position:fixed;inset:0;z-index:60;overflow:hidden;background:var(--cream);transition:opacity .5s .9s,visibility 0s 1.4s}
.gate.off{opacity:0;visibility:hidden;pointer-events:none}
.door{position:absolute;top:0;height:100%;width:50%;overflow:hidden;z-index:1;transition:transform 1.3s cubic-bezier(.65,0,.25,1)}
.door.l{left:0;box-shadow:6px 0 18px -10px rgba(90,70,40,.45)}
.door.r{right:0;box-shadow:-6px 0 18px -10px rgba(90,70,40,.45)}
.gate.go .door.l{transform:translateX(-101%)}
.gate.go .door.r{transform:translateX(101%)}
.face{position:absolute;top:0;height:100%;width:200%;display:flex;flex-direction:column;align-items:center;text-align:center;
  background-color:var(--cream);background-image:var(--paper-img),radial-gradient(circle at 30% 20%,#fffaf0,var(--cream) 70%);background-size:cover;background-position:center}
.door.l .face{left:0}.door.r .face{left:-100%}
.face:before{content:"";position:absolute;inset:16px;border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);box-shadow:inset 0 0 0 4px rgba(255,250,240,.55),inset 0 0 0 5px color-mix(in srgb,var(--gold) 30%,transparent);pointer-events:none}
.ftx{margin-top:clamp(64px,15svh,130px);padding:0 30px}
.fk{font:600 11.5px/1 var(--f-corm),serif;letter-spacing:6px;text-transform:uppercase;color:var(--gold)}
.fn{margin-top:18px;font-family:var(--f-pinyon),cursive;font-size:clamp(40px,7.4svh,56px);line-height:1.15;color:#6b5236;display:flex;flex-direction:column;align-items:center}
.fn em{font:italic 500 .5em/1 var(--f-corm),serif;color:var(--gold);margin:2px 0}
.fd{margin-top:16px;font:500 15px/1 var(--f-corm),serif;letter-spacing:5px;color:var(--soft)}
.fg{position:absolute;bottom:clamp(48px,9svh,84px);left:0;right:0;display:flex;flex-direction:column;gap:4px}
.fg small{font:italic 500 14px/1 var(--f-corm),serif;color:var(--soft)}
.fg b{font:400 28px/1.2 var(--f-pinyon),cursive;color:#6b5236}
.sslot{position:absolute;left:50%;top:50%;z-index:5;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:14px;transition:opacity .35s,transform .6s}
.gate.go .sslot{opacity:0;transform:translate(-50%,-50%) scale(1.25)}
.seal{position:relative;width:112px;height:112px;border:0;padding:0;background:none;cursor:pointer;border-radius:50%;animation:iv-breath 3s ease-in-out infinite;filter:drop-shadow(0 8px 12px rgba(90,60,20,.4))}
.seal .wax{position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f1dca2,var(--gold) 62%,#8c6a35);box-shadow:inset 0 2px 4px rgba(255,255,255,.5),inset 0 -3px 6px rgba(90,60,20,.35)}
.seal .wax:before{content:"";position:absolute;inset:11px;border-radius:50%;border:1px solid rgba(255,255,255,.45)}
.seal img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.seal b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:italic 600 26px/1 var(--f-corm),serif;color:#6f5128;text-shadow:0 1px 0 rgba(255,255,255,.4)}
.seal b i{font-size:.6em;margin:0 2px}
.seal:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid var(--gold);opacity:0;animation:iv-ping 2.4s ease-out infinite}
@keyframes iv-breath{50%{transform:scale(1.05)}}
@keyframes iv-ping{0%{opacity:.6;transform:scale(.9)}100%{opacity:0;transform:scale(1.45)}}
.hint{font:italic 500 15px/1 var(--f-corm),serif;color:var(--soft);letter-spacing:.06em;text-shadow:0 1px 0 rgba(255,255,255,.6)}

/* ===== BÌA: phong bì trồi ảnh ===== */
.cover{position:relative;z-index:2;min-height:max(100svh,calc(var(--u)*760));display:flex;flex-direction:column;align-items:center;padding:calc(var(--u)*120) 0 calc(var(--u)*70);text-align:center}
.corner{position:absolute;z-index:1}
.cornerT{right:-6cqw;top:-2cqw;width:62cqw;transform-origin:100% 0;animation:iv-sway 7s ease-in-out infinite alternate}
.cornerB{left:-8cqw;bottom:-1cqw;width:70cqw;transform-origin:0 100%;animation:iv-sway 8s ease-in-out -2s infinite alternate}
@keyframes iv-sway{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}
.kick{font:500 calc(var(--u)*13)/1 var(--f-corm),serif;letter-spacing:.42em;text-transform:uppercase;color:var(--gold);position:relative;z-index:3}
.names{margin-top:calc(var(--u)*14);font-family:var(--f-pinyon),cursive;font-size:calc(var(--u)*52);line-height:1.1;color:#6b5236;position:relative;z-index:3}
.names em{font:italic 500 .5em/1 var(--f-corm),serif;color:var(--gold);margin:0 .35em}
.env{position:relative;z-index:3;width:calc(var(--u)*300);height:calc(var(--u)*330);margin-top:calc(var(--u)*34)}
.eback{position:absolute;left:0;right:0;bottom:0;height:calc(var(--u)*190);border-radius:6px;background:linear-gradient(160deg,#fffdf9,#efe6d6);box-shadow:0 14px 26px -12px rgba(90,70,40,.5)}
.eback:before{content:"";position:absolute;left:0;right:0;top:-1px;height:100%;background:linear-gradient(160deg,#f6efe2,#e6dac6);clip-path:polygon(0 0,100% 0,50% 58%);border-radius:6px 6px 0 0}
.ephoto{position:absolute;left:calc(var(--u)*24);right:calc(var(--u)*24);top:0;height:calc(var(--u)*270);padding:calc(var(--u)*8);background:#fff;box-shadow:0 8px 20px -8px rgba(60,40,20,.5);transform:rotate(-2.2deg);animation:iv-rise 1.4s .3s cubic-bezier(.2,.7,.2,1) both}
.ephoto div{width:100%;height:100%;background-size:cover;background-position:center 22%;background-color:#e6d9c4}
@keyframes iv-rise{from{transform:translateY(calc(var(--u)*70)) rotate(0)}to{transform:translateY(0) rotate(-2.2deg)}}
.efront{position:absolute;left:0;right:0;bottom:0;height:calc(var(--u)*150);border-radius:0 0 6px 6px;background:linear-gradient(170deg,#fffefb,#f1e8d9);box-shadow:0 -1px 0 rgba(176,138,79,.25);clip-path:polygon(0 0,50% 42%,100% 0,100% 100%,0 100%)}
.eseal{position:absolute;left:50%;bottom:calc(var(--u)*78);width:calc(var(--u)*56);height:calc(var(--u)*56);transform:translateX(-50%);z-index:4}
.eseal .wax{position:absolute;inset:3px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f1dca2,var(--gold) 62%,#8c6a35);box-shadow:0 3px 6px rgba(90,60,20,.4)}
.eseal b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:italic 600 calc(var(--u)*15)/1 var(--f-corm),serif;color:#6f5128}
.eseal img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.ering{position:absolute;left:calc(var(--u)*-26);bottom:calc(var(--u)*30);width:calc(var(--u)*74);z-index:5;animation:iv-sway 6s ease-in-out infinite alternate}
.ebq{position:absolute;right:calc(var(--u)*-40);bottom:calc(var(--u)*4);width:calc(var(--u)*128);z-index:5;transform-origin:30% 100%;animation:iv-sway 6.5s ease-in-out -1s infinite alternate}
.cdate{margin-top:calc(var(--u)*34);font:500 calc(var(--u)*18)/1 var(--f-corm),serif;letter-spacing:.38em;color:var(--soft);position:relative;z-index:3}
.cven{margin-top:calc(var(--u)*12);font:italic 500 calc(var(--u)*17)/1.2 var(--f-corm),serif;color:var(--soft);position:relative;z-index:3}
.scrollcue{position:absolute;left:50%;bottom:18px;z-index:3;width:1px;height:34px;background:linear-gradient(var(--gold),transparent);animation:iv-cue 2s ease-in-out infinite}
@keyframes iv-cue{50%{transform:translateY(8px);opacity:.4}}

/* ===== KHỐI NỘI DUNG ===== */
.sec{position:relative;z-index:2;padding:calc(var(--u)*64) calc(var(--u)*26);text-align:center}
.vine{position:absolute;top:8%;width:15cqw;opacity:.9;z-index:0}
.vine.l{left:-2cqw}.vine.r{right:-2cqw;transform:scaleX(-1)}
.hd{position:relative;z-index:1;margin-bottom:calc(var(--u)*32)}
.hd .k{display:block;font:500 12px/1 var(--f-corm),serif;letter-spacing:.4em;text-transform:uppercase;color:var(--gold)}
.hd h2{margin-top:10px;font:500 calc(var(--u)*32)/1.15 var(--f-corm),serif;color:#5b4632}
.hd:after{content:"";display:block;width:54px;height:1px;margin:16px auto 0;background:linear-gradient(90deg,transparent,var(--gold),transparent)}
.inv-k{font:italic 500 calc(var(--u)*18)/1 var(--f-corm),serif;color:var(--soft)}
.inv-g{margin:12px 0 18px;font:400 calc(var(--u)*44)/1.15 var(--f-pinyon),cursive;color:#6b5236}
.inv-t{max-width:calc(var(--u)*300);margin:0 auto;font-size:calc(var(--u)*17);line-height:1.7;color:var(--soft)}
.fam{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1px 1fr;gap:calc(var(--u)*16);align-items:start;margin-bottom:calc(var(--u)*36)}
.fam i{width:1px;height:100%;min-height:calc(var(--u)*90);background:var(--goldl)}
.fam .lb{display:block;font:600 12px/1 var(--f-corm),serif;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:12px}
.fam b{display:block;font-weight:500;font-size:calc(var(--u)*17);line-height:1.75}
.fam small{display:block;margin-top:6px;font-size:calc(var(--u)*14);color:var(--soft);line-height:1.4}
.couple{position:relative;z-index:1;display:grid;gap:calc(var(--u)*40)}
.pr{position:relative;width:calc(var(--u)*230);margin:0 auto}
.pr:nth-child(2){margin-left:auto;margin-right:calc(var(--u)*10)}
.pfr{position:relative;aspect-ratio:2/3;padding:calc(var(--u)*7);background:#fff;box-shadow:0 14px 28px -14px rgba(60,40,20,.55);transform:rotate(-1.5deg)}
.pr:nth-child(2) .pfr{transform:rotate(1.5deg)}
.pfr div{width:100%;height:100%;background-size:cover;background-position:center 20%;background:linear-gradient(160deg,#f1e4d0,#dcc3b0)}
.pr figcaption{margin-top:calc(var(--u)*16)}
.pr figcaption span{display:block;font:italic 500 calc(var(--u)*15)/1 var(--f-corm),serif;color:var(--gold);letter-spacing:.08em}
.pr figcaption b{display:block;margin-top:6px;font:400 calc(var(--u)*30)/1.2 var(--f-pinyon),cursive;color:#6b5236}
.swan{position:relative;z-index:1;width:calc(var(--u)*150);margin:0 auto calc(var(--u)*12);display:block;animation:iv-sway 7s ease-in-out infinite alternate}
.ev{position:relative;z-index:1;display:grid;gap:calc(var(--u)*22)}
.card{padding:calc(var(--u)*28) calc(var(--u)*20);background:rgba(255,253,249,.82);border:1px solid var(--line);border-radius:6px;box-shadow:0 14px 30px -22px rgba(90,70,40,.6)}
.card h3{font:600 calc(var(--u)*22)/1.2 var(--f-corm),serif;letter-spacing:.04em;color:#5b4632}
.card .tm{margin:10px 0 4px;font:500 calc(var(--u)*40)/1 var(--f-corm),serif;color:var(--gold);letter-spacing:.04em}
.card .dt{display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*14);margin:12px 0 6px}
.card .dt b{font:500 calc(var(--u)*44)/1 var(--f-corm),serif;color:#5b4632}
.card .dt span{font:500 calc(var(--u)*15)/1.4 var(--f-corm),serif;letter-spacing:.14em;text-transform:uppercase;color:var(--soft);text-align:left}
.card .dt span:first-child{text-align:right}
.card .dt i{width:1px;height:calc(var(--u)*40);background:var(--goldl)}
.card .lu{font-size:calc(var(--u)*14);color:var(--soft);font-style:italic}
.card .pl{margin-top:14px;padding-top:14px;border-top:1px solid var(--line);font-size:calc(var(--u)*16);line-height:1.6}
.card .pl b{display:block;font-weight:500;color:#5b4632}
.card .pl span{color:var(--soft)}
.calwrap{position:relative;z-index:1;max-width:calc(var(--u)*330);margin:0 auto}
.calh{display:flex;flex-direction:column;align-items:center;margin-bottom:12px}
.calh b{font:500 calc(var(--u)*24)/1 var(--f-corm),serif;color:#5b4632;letter-spacing:.08em;text-transform:uppercase}
.calh span{margin-top:4px;font:500 calc(var(--u)*15)/1 var(--f-corm),serif;letter-spacing:.3em;color:var(--soft)}
.calg{display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px;padding:12px 6px;background:rgba(255,253,249,.7);border:1px solid var(--line);border-radius:6px}
.calg .w{padding:6px 0;font:600 12px/1 var(--f-corm),serif;color:var(--gold);letter-spacing:.06em}
.calg span{position:relative;padding:calc(var(--u)*9) 0;font:500 calc(var(--u)*16)/1 var(--f-corm),serif}
.calg .on{color:#fff;font-weight:600}
.calg .on:before{content:"";position:absolute;left:50%;top:50%;width:calc(var(--u)*34);height:calc(var(--u)*34);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 35% 30%,#e0c88f,var(--gold));box-shadow:0 3px 8px rgba(90,60,20,.35)}
.calg .on u{position:relative;text-decoration:none}
.cdn{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*10);max-width:calc(var(--u)*330);margin:calc(var(--u)*30) auto 0}
.cdn div{padding:calc(var(--u)*14) 0;background:rgba(255,253,249,.82);border:1px solid var(--line);border-radius:6px}
.cdn b{display:block;font:500 calc(var(--u)*28)/1 var(--f-corm),serif;color:#5b4632}
.cdn span{display:block;margin-top:6px;font:600 10.5px/1 var(--f-corm),serif;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.link{display:inline-block;margin-top:calc(var(--u)*22);font:italic 500 calc(var(--u)*16)/1 var(--f-corm),serif;color:var(--gold);text-decoration:underline;text-underline-offset:5px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 calc(var(--u)*30);border:1px solid var(--gold);border-radius:999px;background:none;color:#7a5c2e;font:600 calc(var(--u)*14)/1 var(--f-corm),serif;letter-spacing:.22em;text-transform:uppercase;cursor:pointer;text-decoration:none;transition:background .25s,color .25s}
.btn:hover{background:var(--gold);color:#fff}
.btn.solid{background:var(--gold);color:#fff}
.btn.solid:hover{filter:brightness(1.08)}
.btn:disabled{opacity:.6;cursor:default}

/* ALBUM */
.mos{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:calc(var(--u)*150);gap:calc(var(--u)*10)}
.tile{position:relative;overflow:hidden;border:0;padding:0;cursor:zoom-in;background:linear-gradient(160deg,#f1e4d0,#dcc3b0);border-radius:4px;box-shadow:0 10px 20px -14px rgba(60,40,20,.6)}
.tile.tall{grid-row:span 2}
.tile.wide{grid-column:span 2}
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:iv-fade 1.2s ease both}
@keyframes iv-fade{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:none}}
.more{margin-top:calc(var(--u)*22)}
.lb{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;gap:6px;padding:14px;background:rgba(40,30,20,.92)}
.lb .big{width:min(420px,78vw);height:min(80svh,620px);background-size:contain;background-position:center;background-repeat:no-repeat}
.lb button{border:0;background:none;color:#fff;font-size:34px;cursor:pointer;padding:8px}
.lb .x{position:absolute;top:10px;right:14px}

/* MAP + TIMELINE + DRESS */
.mapc{position:relative;z-index:1}
.mapc h3{font:600 calc(var(--u)*24)/1.2 var(--f-corm),serif;color:#5b4632}
.mapc p{margin-top:6px;color:var(--soft);line-height:1.6}
.mapc .tt{font:italic 500 calc(var(--u)*16)/1 var(--f-corm),serif;color:var(--gold);margin-top:12px}
.mapbox{display:block;width:100%;height:calc(var(--u)*230);margin-top:calc(var(--u)*18);border:1px solid var(--line);border-radius:6px;filter:sepia(.18) saturate(.85)}
.mbtn{display:flex;gap:10px;justify-content:center;margin-top:calc(var(--u)*18);flex-wrap:wrap}
.tl{position:relative;z-index:1;list-style:none;margin:0 auto;padding:0;max-width:calc(var(--u)*320);text-align:left}
.tl:before{content:"";position:absolute;left:calc(var(--u)*74);top:10px;bottom:10px;width:1px;background:var(--goldl)}
.tl li{position:relative;display:grid;grid-template-columns:calc(var(--u)*56) 38px 1fr;align-items:center;gap:calc(var(--u)*6);padding:calc(var(--u)*13) 0}
.tl time{font:600 calc(var(--u)*18)/1 var(--f-corm),serif;color:var(--gold);text-align:right}
.tl i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;margin-left:calc(var(--u)*4);border-radius:50%;background:var(--ivory);border:1px solid var(--goldl);color:var(--gold);position:relative;z-index:1}
.tl svg{width:18px;height:18px}
.tl b{font-weight:500;font-size:calc(var(--u)*18);color:#5b4632}
.dcs{position:relative;z-index:1;display:flex;gap:calc(var(--u)*18);justify-content:center;flex-wrap:wrap}
.dcs i{display:block;width:calc(var(--u)*50);height:calc(var(--u)*50);border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--goldl),0 6px 12px -6px rgba(60,40,20,.4)}
.dnote{position:relative;z-index:1;max-width:calc(var(--u)*290);margin:calc(var(--u)*18) auto 0;color:var(--soft);line-height:1.6;font-style:italic}

/* LƯU BÚT */
.wq{position:relative;z-index:1;min-height:calc(var(--u)*190);padding:calc(var(--u)*30) calc(var(--u)*26) calc(var(--u)*22);background:rgba(255,253,249,.85);border:1px solid var(--line);border-radius:6px;box-shadow:0 14px 30px -22px rgba(90,70,40,.6)}
.wq:before{content:"“";position:absolute;left:50%;top:-4px;transform:translateX(-50%);font:400 70px/1 var(--f-corm),serif;color:var(--goldl)}
.wq blockquote{font-size:calc(var(--u)*18);line-height:1.65;font-style:italic;overflow-wrap:anywhere;animation:iv-fade .8s ease both}
.wq figcaption{margin-top:16px;font:600 12px/1 var(--f-corm),serif;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);overflow-wrap:anywhere}
.wnav{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:18px;margin:16px 0 22px;font:500 calc(var(--u)*17)/1 var(--f-corm),serif;color:#5b4632}
.wnav i{color:var(--soft);font-style:normal}
.wnav button{width:40px;height:40px;border-radius:50%;border:1px solid var(--goldl);background:none;color:var(--gold);cursor:pointer;display:flex;align-items:center;justify-content:center}
.wnav svg{width:16px;height:16px}
.wempty{position:relative;z-index:1;margin-bottom:22px;font-style:italic;color:var(--soft)}

/* QUÀ */
.gifts{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*16);margin-top:calc(var(--u)*8)}
.gf{border:0;background:none;padding:0;cursor:pointer;color:inherit;font:inherit}
.gfe{position:relative;display:block;height:calc(var(--u)*120);border-radius:6px;background:linear-gradient(160deg,#fffefb,#efe5d3);box-shadow:0 12px 22px -14px rgba(60,40,20,.6);transition:transform .3s}
.gf:hover .gfe{transform:translateY(-4px)}
.gfe:before{content:"";position:absolute;inset:0;background:linear-gradient(160deg,#f6efe2,#e4d7c1);clip-path:polygon(0 0,100% 0,50% 58%);border-radius:6px 6px 0 0}
.gfe b{position:absolute;left:50%;top:calc(var(--u)*50);width:calc(var(--u)*38);height:calc(var(--u)*38);transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle at 35% 30%,#f1dca2,var(--gold));display:flex;align-items:center;justify-content:center;font:italic 600 calc(var(--u)*12)/1 var(--f-corm),serif;color:#6f5128}
.gf small{display:block;margin-top:12px;font:600 11px/1 var(--f-corm),serif;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.gf span.t{display:block;margin-top:5px;font:500 calc(var(--u)*18)/1.2 var(--f-corm),serif;color:#5b4632}
.gtip{position:relative;z-index:1;margin-top:calc(var(--u)*16);font-style:italic;font-size:calc(var(--u)*14);color:var(--soft)}

/* KẾT */
.fin{position:relative;z-index:2;min-height:calc(var(--u)*520);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;padding:calc(var(--u)*80) calc(var(--u)*26) calc(var(--u)*60);color:#fffaf1;background-color:#8b7355;background-size:cover;background-position:center 20%}
.fin:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,var(--cream) 0,rgba(248,241,230,0) 22%,rgba(60,42,24,.2) 45%,rgba(50,34,18,.78) 100%)}
.fin>*{position:relative}
.fin .k{font:600 12px/1 var(--f-corm),serif;letter-spacing:.42em;text-transform:uppercase;color:var(--goldl)}
.fin h2{margin-top:14px;font:400 calc(var(--u)*34)/1.25 var(--f-pinyon),cursive}
.fin p.s{margin-top:14px;font-size:calc(var(--u)*16);line-height:1.7;opacity:.92}
.fin p.n{margin-top:22px;font:500 calc(var(--u)*17)/1 var(--f-corm),serif;letter-spacing:.2em}

/* MODAL */
.mo{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(50,36,20,.62);backdrop-filter:blur(3px)}
.dlg{position:relative;width:100%;max-width:400px;max-height:90svh;overflow:auto;padding:34px 24px 24px;background:var(--ivory);border:1px solid var(--goldl);border-radius:10px;box-shadow:0 20px 60px rgba(40,28,14,.5);color:var(--ink);animation:iv-pop .35s both}
@keyframes iv-pop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.dlg .x{position:absolute;right:8px;top:4px;width:40px;height:40px;border:0;background:none;color:var(--soft);font:30px/1 Georgia,serif;cursor:pointer}
.dlg h2{text-align:center;font:500 28px/1.15 var(--f-corm),serif;color:#5b4632}
.dlg .sub{margin-top:8px;text-align:center;font-style:italic;color:var(--soft)}
.dlg label{display:block;margin-top:16px;font-size:15px}
.dlg input,.dlg textarea,.dlg select{display:block;width:100%;margin-top:6px;min-height:44px;padding:8px 12px;border:1px solid var(--goldl);border-radius:6px;background:#fff;font:inherit;font-size:16px;color:var(--ink)}
.dlg textarea{min-height:110px;resize:vertical;line-height:1.4}
.dlg .err{margin-top:12px;text-align:right;font-size:14px;color:#b3392b}
.dlg .acts{display:flex;align-items:center;gap:12px;margin-top:20px;justify-content:center}
.dlg .wand{flex:none;min-height:46px;border:1px solid var(--goldl);border-radius:999px;background:none;padding:0 14px;font-size:16px;cursor:pointer}
.dlg .acts .btn{flex:1}
.rd{display:flex;gap:10px;margin-top:16px}
.rd label{flex:1;margin:0;text-align:center;border:1px solid var(--goldl);border-radius:6px;padding:11px 4px;cursor:pointer;font-size:14px}
.rd label.on{background:var(--gold);color:#fff;border-color:var(--gold)}
.rd input{position:absolute;opacity:0;width:0;min-height:0}
.seg{display:flex;gap:10px;margin-top:16px}
.seg button{flex:1;min-height:44px;border:1px solid var(--goldl);border-radius:6px;background:none;font:inherit;color:var(--ink);cursor:pointer}
.seg button.on{background:var(--gold);color:#fff;border-color:var(--gold)}
.qr{width:190px;height:190px;margin:16px auto;border:1px dashed var(--gold);border-radius:8px;display:flex;align-items:center;justify-content:center;padding:10px;text-align:center;font-size:13px;color:var(--soft)}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}

/* NHẠC + LÊN ĐẦU */
.dock{position:sticky;bottom:0;height:0;z-index:40}
.dock>div{position:absolute;right:14px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;align-items:center}
.fab{width:46px;height:46px;border-radius:50%;border:1px solid var(--goldl);background:rgba(255,253,249,.92);color:var(--gold);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px -8px rgba(60,40,20,.5)}
.fab svg{width:20px;height:20px}
.fab.on{animation:iv-spin 6s linear infinite}
@keyframes iv-spin{to{transform:rotate(360deg)}}

.rv{opacity:0;transform:translateY(16px);transition:opacity .8s ease,transform .9s cubic-bezier(.2,.7,.2,1)}
.rv.rv-in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){
  .door,.gate,.sslot{transition:none}
  .seal,.seal:after,.cornerT,.cornerB,.ering,.ebq,.swan,.scrollcue,.fab.on,.ephoto,.tile img{animation:none}
  .rv{opacity:1;transform:none;transition:none}
}
`;

const num = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
const pad = (n: number) => String(n).padStart(2, "0");

// Ảnh trang trí: thiếu file thì ẩn, không để lại icon ảnh vỡ.
function Asset({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt="" aria-hidden className={`asset ${className ?? ""}`} style={style} loading="lazy" decoding="async" draggable={false} onError={() => setBad(true)} />;
}

// Dấu sáp: vẽ bằng CSS, nếu có ảnh sap-vang.webp thì phủ lên trên.
function Mono({ a, b }: { a: string; b: string }) {
  return <b>{a}<i>&amp;</i>{b}</b>;
}

// Ô album tự đổi ảnh: mỗi ô lệch nhịp nhau.
function Tile({ photos, pos, start, step, cls, onOpen }: { photos: string[]; pos: string[]; start: number; step: number; cls: string; onOpen: (i: number) => void }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (photos.length < 6) return; // ít ảnh thì giữ nguyên, không đổi
    const id = setInterval(() => setK((v) => v + 1), 4200 + step * 900);
    return () => clearInterval(id);
  }, [photos.length, step]);
  const i = photos.length ? (start + k * 5) % photos.length : -1;
  return (
    <button type="button" className={`tile ${cls}`} aria-label={i >= 0 ? `Xem ảnh ${i + 1}` : "Chưa có ảnh"} onClick={() => i >= 0 && onOpen(i)}>
      {i >= 0 && <img key={i} src={photos[i]} alt="" loading="lazy" style={{ objectPosition: pos[i] }} />}
    </button>
  );
}

const Chev = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export default function IvorySealTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toIvorySealW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const POS = data.media.photos.map((p) => p.pos ?? "50% 30%");
  const COVER = data.media.cover_url ?? data.media.hero_url ?? PHOTOS[0] ?? null;
  const GROOM_IMG = data.media.groom_url;
  const BRIDE_IMG = data.media.bride_url;
  const FINALE = PHOTOS.length > 1 ? PHOTOS[PHOTOS.length - 1] : COVER;
  const MUSIC = data.media.music_url ?? "";
  const dress = W.dressColors.length > 0 ? W.dressColors : DEFAULT_DRESS;
  const mA = W.groom.short.trim().charAt(0).toUpperCase() || "H";
  const mB = W.bride.short.trim().charAt(0).toUpperCase() || "L";

  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [guest, setGuest] = useState("Quý khách");
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "wish" | "rsvp" | number>(null);
  const [wi, setWi] = useState(0);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLElement>(null);
  useScrollReveal(root, ".rvx");
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);
  const dateDots = `${pad(day)}.${pad(m)}.${y}`;

  // Tên khách mời lấy từ ?guest=... trên link
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("guest")?.trim();
    if (g) setGuest(g.slice(0, 60));
  }, []);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, d.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [d]);

  // Khóa cuộn khi cổng còn đóng
  useEffect(() => {
    document.body.style.overflow = phase === "open" ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [phase]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setDlg(null); setLb(null); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb]);

  // Lời chúc tự chuyển
  useEffect(() => {
    if (wishes.length < 2 || dlg !== null) return;
    const id = setInterval(() => setWi((v) => (v + 1) % wishes.length), 6500);
    return () => clearInterval(id);
  }, [wishes.length, dlg]);

  const openGate = () => {
    if (phase !== "closed") return;
    setPhase("opening");
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    setTimeout(() => setPhase("open"), 1400);
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const cd = [
    ["Ngày", s === null ? "--" : pad(Math.floor(s / 86400))],
    ["Giờ", s === null ? "--" : pad(Math.floor((s % 86400) / 3600))],
    ["Phút", s === null ? "--" : pad(Math.floor((s % 3600) / 60))],
    ["Giây", s === null ? "--" : pad(s % 60)],
  ];

  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // thứ Hai đầu tuần
  const cells = [...Array(offset).fill(0), ...Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => i + 1)];

  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Đám cưới ${W.groom.short} & ${W.bride.short}`)}&dates=${fmt(d)}/${fmt(new Date(d.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(place)}`;
  const gmap = W.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
  const amap = `https://maps.apple.com/?q=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;

  const sendWish = async () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) { setWish({ name: "", text: "" }); setWi(0); setDlg(null); }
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

  const vars = {
    "--ivory": th.ivory, "--cream": th.cream, "--rose": th.rose, "--gold": th.gold, "--goldl": th.goldl,
    "--ink": th.ink, "--soft": th.soft, "--line": th.line,
    "--bg-img": `url(${IMG.bg})`, "--paper-img": `url(${IMG.paper})`,
  } as React.CSSProperties;

  const Head = ({ k, t }: { k: string; t: string }) => (
    <header className="hd rvx"><span className="k">{k}</span><h2>{t}</h2></header>
  );
  const nWish = wishes.length;
  const curWish = nWish ? wishes[Math.min(wi, nWish - 1)] : null;

  // Tile layout cho album: 5 ô lớn nhỏ xen kẽ
  const tiles: { cls: string; start: number }[] = [
    { cls: "wide", start: 0 }, { cls: "tall", start: 1 }, { cls: "", start: 2 }, { cls: "", start: 3 }, { cls: "wide", start: 4 },
  ];

  return (
    <div ref={root} className={`iv ${script.variable} ${corm.variable} ${body.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" />}

      {/* CỔNG: hai cánh bìa, chạm dấu sáp để mở */}
      <section className={`gate ${phase === "opening" ? "go" : ""} ${phase === "open" ? "go off" : ""}`} aria-label="Màn mở thiệp" aria-hidden={phase === "open"}>
        {(["l", "r"] as const).map((side) => (
          <div key={side} className={`door ${side}`}>
            <div className="face">
              <div className="ftx">
                <p className="fk">Thư mời cưới</p>
                <p className="fn"><span>{W.groom.short}</span><em>&amp;</em><span>{W.bride.short}</span></p>
                <p className="fd">{dateDots}</p>
              </div>
              <p className="fg"><small>Trân trọng kính mời</small><b>{guest}</b></p>
            </div>
          </div>
        ))}
        <div className="sslot">
          <button type="button" className="seal" onClick={openGate} aria-label="Chạm dấu sáp để mở thiệp">
            <span className="wax" aria-hidden />
            <Asset src={IMG.seal} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            <Mono a={mA} b={mB} />
          </button>
          <span className="hint" aria-hidden>Chạm dấu sáp để mở thiệp</span>
        </div>
      </section>

      <main ref={colRef} className="col" style={{ color: th.ink }}>
        {/* BÌA: phong bì trồi ảnh */}
        <section className="cover">
          <Asset src={IMG.top} className="corner cornerT" />
          <Asset src={IMG.bottom} className="corner cornerB" />
          <p className="kick">The wedding of</p>
          <h1 className="names"><span>{W.groom.short}</span><em>&amp;</em><span>{W.bride.short}</span></h1>
          <div className="env">
            <div className="eback" aria-hidden />
            <div className="ephoto" role="img" aria-label={`Ảnh cưới ${W.groom.short} & ${W.bride.short}`}>
              <div style={COVER ? { backgroundImage: `url(${COVER})` } : undefined} />
            </div>
            <div className="efront" aria-hidden />
            <span className="eseal" aria-hidden>
              <span className="wax" /><Asset src={IMG.seal} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} /><Mono a={mA} b={mB} />
            </span>
            <Asset src={IMG.ring} className="ering" />
            <Asset src={IMG.bouquet} className="ebq" />
          </div>
          <p className="cdate">{dateDots}</p>
          {W.venue && <p className="cven">{W.venue}</p>}
          <span className="scrollcue" aria-hidden />
        </section>

        {/* LỜI MỜI */}
        <section className="sec">
          <Asset src={IMG.vine} className="vine l" />
          <Head k="Invitation" t="Lời mời" />
          <div className="rvx">
            <p className="inv-k">Trân trọng kính mời</p>
            <p className="inv-g">{guest}</p>
            <p className="inv-t">Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi trong ngày trọng đại.</p>
          </div>
        </section>

        {/* GIA ĐÌNH + CÔ DÂU CHÚ RỂ */}
        <section className="sec">
          <Asset src={IMG.swan} className="swan" style={{ position: "relative" }} />
          <Head k="Family" t="Báo tin gia đình" />
          <div className="fam rvx">
            {[W.groom, W.bride].flatMap((p, i) => {
              const blk = (
                <div key={`f${i}`}>
                  <span className="lb">{p.title}</span>
                  {p.parents.map((x) => <b key={x}>{x}</b>)}
                  {p.addr && <small>{p.addr}</small>}
                </div>
              );
              return i === 0 ? [blk, <i key="sep" aria-hidden />] : [blk];
            })}
          </div>
          <div className="couple">
            {[{ p: W.groom, img: GROOM_IMG }, { p: W.bride, img: BRIDE_IMG }].map(({ p, img }, i) => (
              <figure key={i} className="pr rvx">
                <div className="pfr"><div style={img ? { backgroundImage: `url(${img})` } : undefined} role="img" aria-label={p.full} /></div>
                <figcaption>{p.rank && <span>{p.rank}</span>}<b>{p.full}</b></figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* LỄ + TIỆC */}
        <section className="sec">
          <Head k="Ceremony" t="Thông tin lễ cưới" />
          <div className="ev">
            {[
              { t: "Lễ thành hôn", time: W.ceremonyTime, v: W.ceremonyPlace, a: W.groom.addr },
              { t: "Tiệc cưới", time: W.partyTime, v: W.venue, a: W.address },
            ].map((e, i) => (
              <article key={i} className="card rvx">
                <h3>{e.t}</h3>
                <p className="tm">{e.time}</p>
                <div className="dt"><span>{weekday}</span><i /><b>{pad(day)}</b><i /><span>Tháng {m}<br />{y}</span></div>
                {W.lunar && <p className="lu">({W.lunar})</p>}
                {(e.v || e.a) && <p className="pl">{e.v && <b>{e.v}</b>}{e.a && <span>{e.a}</span>}</p>}
              </article>
            ))}
          </div>
        </section>

        {/* LỊCH + ĐẾM NGƯỢC + RSVP */}
        <section className="sec">
          <Asset src={IMG.vine} className="vine r" />
          <Head k="Save the date" t="Ngày chung đôi" />
          <div className="calwrap rvx">
            <div className="calh"><b>Tháng {m}</b><span>{y}</span></div>
            <div className="calg" role="grid" aria-label={`Lịch tháng ${m} năm ${y}, ngày cưới ${day}`}>
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <span key={x} className="w">{x}</span>)}
              {cells.map((c, i) => <span key={i} className={c === day ? "on" : ""}>{c === day ? <u>{c}</u> : c || ""}</span>)}
            </div>
          </div>
          {on("countdown") && (
            <div className="cdn rvx" role="timer" aria-label="Đếm ngược đến ngày cưới">
              {cd.map(([l, v]) => <div key={l}><b suppressHydrationWarning>{v}</b><span>{l}</span></div>)}
            </div>
          )}
          <div className="rvx" style={{ marginTop: 6 }}>
            <a className="link" href={calUrl} target="_blank" rel="noopener noreferrer">Thêm vào lịch</a>
            <div style={{ marginTop: 26 }}>
              <button type="button" className="btn solid" onClick={() => { setRsvpDone(false); setDlg("rsvp"); }}>Xác nhận tham dự</button>
            </div>
          </div>
        </section>

        {/* ALBUM */}
        {on("album") && (
          <section className="sec">
            <Head k="Gallery" t="Khoảnh khắc" />
            <div className="mos rvx">
              {tiles.map((t, i) => <Tile key={i} photos={PHOTOS} pos={POS} start={t.start} step={i} cls={t.cls} onOpen={setLb} />)}
            </div>
            {PHOTOS.length > 0 && (
              <div className="more rvx"><button type="button" className="btn" onClick={() => setLb(0)}>Xem trọn album · {PHOTOS.length} ảnh</button></div>
            )}
          </section>
        )}

        {/* ĐỊA ĐIỂM */}
        {on("map") && (
          <section className="sec">
            <Head k="Location" t="Địa điểm" />
            <div className="mapc rvx">
              {W.venue && <h3>{W.venue}</h3>}
              {W.address && <p>{W.address}</p>}
              <p className="tt">Tiệc cưới · {W.partyTime} · {dateDots}</p>
              <iframe className="mapbox" title="Bản đồ địa điểm tiệc cưới" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="mbtn">
                <a className="btn" href={gmap} target="_blank" rel="noopener noreferrer">Google Map</a>
                <a className="btn" href={amap} target="_blank" rel="noopener noreferrer">Apple Map</a>
              </div>
            </div>
          </section>
        )}

        {/* LỊCH TRÌNH + DRESS CODE */}
        {((on("schedule") && W.schedule.length > 0) || (on("dresscode") && (W.dress || dress.length > 0))) && (
          <section className="sec">
            {on("schedule") && W.schedule.length > 0 && (
              <>
                <Head k="Timeline" t="Lịch trình trong ngày" />
                <ol className="tl rvx">
                  {W.schedule.map((x, i) => (
                    <li key={i}><time>{x.t}</time><i><Chev d={ICONS[i % ICONS.length]} /></i><b>{x.n}</b></li>
                  ))}
                </ol>
              </>
            )}
            {on("dresscode") && (W.dress || dress.length > 0) && (
              <div style={{ marginTop: on("schedule") && W.schedule.length > 0 ? 72 : 0 }}>
                <Head k="Dress code" t="Trang phục gợi ý" />
                <div className="dcs rvx">{dress.map((c, i) => <i key={`${c}-${i}`} style={{ background: c }} />)}</div>
                {W.dress && <p className="dnote rvx">{W.dress}</p>}
              </div>
            )}
          </section>
        )}

        {/* SỔ LƯU BÚT */}
        {on("guestbook") && (
          <section className="sec">
            <Head k="Guestbook" t="Sổ lưu bút" />
            {curWish ? (
              <>
                <figure className="wq rvx" aria-live="polite">
                  <blockquote key={wi}>{curWish.text}</blockquote>
                  <figcaption>{curWish.name}</figcaption>
                </figure>
                {nWish > 1 && (
                  <div className="wnav">
                    <button type="button" aria-label="Lời chúc trước" onClick={() => setWi((wi + nWish - 1) % nWish)}><Chev d="M15 5l-7 7 7 7" /></button>
                    <span>{pad(Math.min(wi, nWish - 1) + 1)} <i>/ {pad(nWish)}</i></span>
                    <button type="button" aria-label="Lời chúc sau" onClick={() => setWi((wi + 1) % nWish)}><Chev d="M9 5l7 7-7 7" /></button>
                  </div>
                )}
              </>
            ) : <p className="wempty rvx">Hãy là người đầu tiên gửi lời chúc đến hai bạn nhé!</p>}
            <div className="rvx" style={{ position: "relative", zIndex: 1, marginTop: nWish > 1 ? 0 : 6 }}>
              <button type="button" className="btn" onClick={() => setDlg("wish")}>Viết lời chúc</button>
            </div>
          </section>
        )}

        {/* QUÀ MỪNG */}
        {on("gifts") && W.gifts.length > 0 && (
          <section className="sec">
            <Head k="Gift" t="Gửi quà mừng" />
            <div className="gifts rvx">
              {W.gifts.slice(0, 2).map((g, i) => (
                <button key={i} type="button" className="gf" onClick={() => setDlg(i)} aria-label={`Mở thông tin ${g.who.toLowerCase()}`}>
                  <span className="gfe" aria-hidden><b>{mA}&amp;{mB}</b></span>
                  <small>{g.side}</small>
                  <span className="t">{g.who}</span>
                </button>
              ))}
            </div>
            <p className="gtip rvx">Chạm vào phong bì để xem số tài khoản và mã QR</p>
          </section>
        )}

        {/* KẾT */}
        <section className="fin" style={FINALE ? { backgroundImage: `url(${FINALE})` } : undefined}>
          <p className="k rvx">Thank you</p>
          <h2 className="rvx">Cảm ơn bạn đã là một phần trong ngày hạnh phúc của chúng mình</h2>
          <p className="s rvx">{W.closing || "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi"}</p>
          <p className="n rvx">{W.groom.short} &amp; {W.bride.short} · {dateDots}</p>
        </section>

        <div className="dock">
          <div>
            {MUSIC && (
              <button type="button" className={`fab ${playing ? "on" : ""}`} onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? "Tắt nhạc nền" : "Bật nhạc nền"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />{!playing && <path d="M3 3l18 18" />}
                </svg>
              </button>
            )}
            <button type="button" className="fab" aria-label="Lên đầu thiệp" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              <Chev d="M12 17V7M7.5 11.5 12 7l4.5 4.5" />
            </button>
          </div>
        </div>
      </main>

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label="Đóng">✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <div className="big" style={{ backgroundImage: `url(${PHOTOS[lb]})` }} onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
        </div>
      )}

      {/* DIALOG */}
      {dlg !== null && (
        <div className="mo" onClick={() => setDlg(null)}>
          <div className="dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="x" aria-label="Đóng" onClick={() => setDlg(null)}>×</button>

            {dlg === "wish" && (
              <>
                <h2>Lời chúc yêu thương</h2>
                <p className="sub">Một lời chúc nhỏ, một kỷ niệm thật lâu.</p>
                <label>Tên của bạn<input value={wish.name} maxLength={150} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} /></label>
                <label>Lời chúc của bạn<textarea rows={4} maxLength={1000} disabled={sending} value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} /></label>
                {wishError && <p className="err" role="alert">{wishError}</p>}
                <div className="acts">
                  <button type="button" className="wand" onClick={suggest} disabled={sending} aria-label="Gợi ý lời chúc" title="Gợi ý lời chúc">🪄</button>
                  <button type="button" className="btn solid" onClick={sendWish} disabled={sending}>{sending ? "Đang gửi..." : "Gửi lời chúc"}</button>
                </div>
              </>
            )}

            {dlg === "rsvp" && (rsvpDone ? (
              <>
                <h2>Cảm ơn bạn</h2>
                <p className="sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                <div className="acts"><button type="button" className="btn solid" onClick={() => setDlg(null)}>Đóng</button></div>
              </>
            ) : (
              <>
                <h2>Xác nhận tham dự</h2>
                <p className="sub">Bạn cho chúng mình biết sẽ đến cùng ai nhé.</p>
                <label>Họ và tên<input value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} /></label>
                <div className="rd">
                  {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                    <label key={v} className={rsvp.attend === v ? "on" : ""}><input type="radio" name="iv-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}</label>
                  ))}
                </div>
                {rsvp.attend === "yes" && (
                  <label>Số người đi cùng
                    <select value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} người</option>)}</select>
                  </label>
                )}
                <div className="acts"><button type="button" className="btn solid" onClick={sendRsvp}>Gửi xác nhận</button></div>
              </>
            ))}

            {typeof dlg === "number" && W.gifts[dlg] && (
              <div style={{ textAlign: "center" }}>
                <h2>Gửi quà mừng</h2>
                {W.gifts.length > 1 && (
                  <div className="seg">{W.gifts.slice(0, 2).map((g, i) => <button key={i} type="button" className={dlg === i ? "on" : ""} onClick={() => setDlg(i)}>{g.side}</button>)}</div>
                )}
                <div className="qr">{W.gifts[dlg].qr ? <img src={W.gifts[dlg].qr} alt="Mã QR chuyển khoản" /> : "Chưa có ảnh QR"}</div>
                <p style={{ fontWeight: 600 }}>{W.gifts[dlg].bank}</p>
                <p>{W.gifts[dlg].no}</p>
                <p style={{ fontSize: 14, opacity: 0.8 }}>{W.gifts[dlg].name}</p>
                <div className="acts"><button type="button" className="btn" onClick={() => setDlg(null)}>Đóng</button></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
