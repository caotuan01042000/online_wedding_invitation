"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Cormorant_Garamond } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toPeonyRed } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const display = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  variable: "--f-pnr-d",
});

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH + FONT (đặt trong frontend/public/peony-red/) ============
   Thiếu file nào thì chỗ đó chỉ còn màu nền, trang không bị vỡ.
   paper.webp        : nền giấy kem (lặp dọc)      paper-dark.webp : nền giấy tối khối "Bên em"
   torn-wide.webp    : giấy rách (tờ lịch, khung ảnh)
   peony.webp        : hoa mẫu đơn                 butterfly.webp  : bướm
   peony-line.webp   : nét vẽ hoa                  wreath.webp     : vòng nguyệt quế monogram
   cloud-a/b/c.webp  : mây trang trí               envelope.webp   : phong bì dưới tờ lịch
   pearl.webp        : hạt ngọc timeline           gift-box.webp   : hộp quà mừng
   icon-camera/rings/dinner/dance.webp : icon timeline
   fonts/*.woff2     : CoPhuc-Ecatherina, MocThao-ArcittyaBegatri, MocThao-Lora-Regular/SemiBold,
                       CamTu-Taviraj-Regular/Bold, ChuyenBay-Hastegi
   Ảnh bìa: kind "cover". Ảnh chính: "hero". Album: "photo". Nhạc: "music".
================================================================================ */
const B = "/peonyred/";
const IMG = {
  paper: `${B}paper.webp`, paperDark: `${B}paper-dark.webp`, torn: `${B}torn-wide.webp`,
  peony: `${B}peony.webp`, butterfly: `${B}butterfly.webp`, peonyLine: `${B}peony-line.webp`, wreath: `${B}wreath.webp`,
  cloudA: `${B}cloud-a.webp`, cloudB: `${B}cloud-b.webp`, cloudC: `${B}cloud-c.webp`,
  envelope: `${B}envelope.webp`, pearl: `${B}pearl.webp`, gift: `${B}gift-box.webp`,
};
const ICONS = ["camera", "rings", "dinner", "dance"].map((n) => `${B}icon-${n}.webp`);
const F = `${B}fonts/`;

// Mặc định theo mẫu tham khảo. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { ink: "#790606", muted: "#A69C9C", paper: "#F4F3F1", backdrop: "#2B1414" };
const DEFAULT_DRESS = ["#A16B4F", "#790606", "#4E0A0A"];

const T = {
  guest: "Quý khách", salutation: "Thân mời", open: "Mở thiệp",
  ourDay: "Ngày chung đôi", introText: "Trân trọng kính mời tham dự buổi tiệc cưới\ncùng gia đình chúng tôi",
  ceremony: "Lễ thành hôn", party: "Tiệc cưới", atVenue: "Tại địa điểm:", mapTitle: "Bản đồ địa điểm", directions: "Xem chỉ đường",
  month: "Tháng", year: "Năm",
  besideYou: "Bên em", onceMore: "Một lần nữa", allMyLove: "Trọn yêu thương", mr: "Nhà trai", mrs: "Nhà gái",
  timeline: "Time line", timelineSub: "Chương trình tiệc cưới",
  dress: "Dress code", dressSub: "Gợi ý trang phục",
  countdown: "Đếm ngược", days: "Ngày", hours: "Giờ", minutes: "Phút", seconds: "Giây",
  moments: "Những khoảnh khắc", momentsSub: "Đong đầy yêu dấu", viewMore: "Xem thêm",
  rsvpText: "Vui lòng xác nhận sự tham dự của bạn để chúng mình\nchuẩn bị đón tiếp một cách chu đáo nhất.\nTrân trọng cảm ơn!",
  rsvpTitle: "Xác nhận tham dự", rsvpSend: "Xác nhận tham dự",
  guestbook: "Sổ lưu bút", wishName: "Tên của bạn", wishText: "Lời chúc của bạn", wishSend: "GỬI LỜI CHÚC", wishSending: "ĐANG GỬI...",
  wishSaved: "Lời chúc của bạn đã được gửi. Cảm ơn bạn!", wishEmpty: "Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc!", wishAi: "Gợi ý lời chúc",
  giftTitle: "Hộp mừng cưới", giftDialog: "Quà cưới", giftHint: "Chạm để mở hộp quà", noQr: "Chưa có ảnh QR",
  thanks: "Thank you!", top: "Về đầu thiệp", close: "Đóng", musicHint: "Chạm để phát nhạc",
};
const WEEK = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const BARS = ["60%", "100%", "40%", "80%"];
const SUGGEST = [
  "Chúc hai bạn trăm năm hạnh phúc, sớm sinh quý tử!",
  "Mong hai bạn xây dựng một mái ấm tràn đầy tiếng cười và niềm vui.",
  "Chúc mừng hạnh phúc hai bạn, mãi yêu thương nhau như ngày đầu!",
  "Chúc hai bạn trọn đời bên nhau, vạn sự như ý!",
];
const HEART = "M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z";
const NOTE = "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z";
const MAIL = "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2m0 4-8 5-8-5V6l8 5 8-5z";

const p2 = (n: number) => String(n).padStart(2, "0");
const initial = (name: string) => (name.trim().split(/\s+/).filter(Boolean).pop() ?? "").charAt(0).toLocaleUpperCase("vi");
const isLight = (hex: string) => {
  const h = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) return false;
  return (299 * parseInt(h.slice(0, 2), 16) + 587 * parseInt(h.slice(2, 4), 16) + 114 * parseInt(h.slice(4, 6), 16)) / 1000 > 200;
};
const when = (at: unknown) => {
  const t = new Date(String(at));
  return Number.isNaN(+t) ? "" : new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(t);
};

/* ============================== CSS ============================== */
const CSS = `
@font-face{font-family:"CamTu Taviraj";src:url(${F}CamTu-Taviraj-Regular.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CamTu Taviraj";src:url(${F}CamTu-Taviraj-Bold.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"MocThao Lora";src:url(${F}MocThao-Lora-Regular.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"MocThao Lora";src:url(${F}MocThao-Lora-SemiBold.woff2) format("woff2");font-weight:500 700;font-display:swap}
@font-face{font-family:"CoPhuc Ecatherina";src:url(${F}CoPhuc-Ecatherina.woff2) format("woff2");font-display:swap}
@font-face{font-family:"MocThao Arcittya Begatri";src:url(${F}MocThao-ArcittyaBegatri.woff2) format("woff2");font-display:swap}
@font-face{font-family:"ChuyenBay Hastegi";src:url(${F}ChuyenBay-Hastegi.woff2) format("woff2");font-display:swap}

.pnr{--fb:"CamTu Taviraj","Times New Roman",serif;--fd:var(--f-pnr-d),"Cormorant Garamond","CamTu Taviraj",serif;--fs:"CoPhuc Ecatherina","Beau Rivage",cursive;--fh:"ChuyenBay Hastegi","Great Vibes",cursive;--ft:"MocThao Arcittya Begatri",var(--fd);--fl:"MocThao Lora","Lora",serif;
  min-height:100vh;background:var(--back);font-family:var(--fb);color:var(--ink);line-height:1.5}
.pnr *{box-sizing:border-box}
.pnr :is(h1,h2,h3,h4,p,ol,ul,figure){margin:0;font-weight:400}
.pnr :is(ol,ul){list-style:none;padding:0}
.pnr button{font:inherit;}
.pnr :focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.up{text-transform:uppercase}
.abs{position:absolute;pointer-events:none;user-select:none}
.rel{position:relative;overflow:hidden}

.pnr-root{position:relative;margin:0 auto;width:100%;max-width:560px;overflow-x:clip;color:var(--ink);font-family:var(--fb);background-color:var(--paper);background-image:url(${IMG.paper});background-repeat:repeat-y;background-size:100% auto}
.pnr-dark{position:relative;isolation:isolate}
.pnr-dark:before{content:"";position:absolute;inset:0;z-index:-1;background:#6f5c5c url(${IMG.paperDark}) center top / 100% auto repeat-y;filter:brightness(.78)}
.pnr-torn{background:url(${IMG.torn}) center / 100% 100% no-repeat;filter:drop-shadow(0 3px 8px rgba(80,20,20,.16))}
.pnr-photo{display:block;overflow:hidden;padding:0;border:0;background:none}
.pnr-torn>.pnr-photo{aspect-ratio:343/258;width:100%}
.alb-big{aspect-ratio:420/560;width:100%;margin-top:32px}
.pnr-photo img{display:block;height:100%;width:100%;object-fit:cover;transition:transform .6s ease}
button.pnr-photo{cursor:pointer}
button.pnr-photo:hover img{transform:scale(1.04)}
.pnr-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;border:0;border-radius:9999px;padding:6px 20px;background-color:var(--ink);color:#fff;font-size:20px;text-transform:uppercase;cursor:pointer;transition:transform .2s ease,filter .2s ease}
.pnr-btn:hover{filter:brightness(.8)}
.pnr-btn:disabled{cursor:not-allowed;opacity:.6}
.pnr-input{display:block;width:100%;border:1px solid var(--ink);border-radius:9999px;background-color:#ffffff8c;padding:8px 14px;color:var(--ink);font:inherit;font-size:16px;outline:none;transition:box-shadow .2s ease}
.pnr-input::placeholder{color:var(--ink);opacity:.75}
.pnr-input:focus{box-shadow:0 0 0 2px color-mix(in srgb,var(--ink) 20%,transparent)}
.pnr-comments{scrollbar-width:thin;scrollbar-color:#d6b8b8 transparent}
.pnr-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 20px;border:1px solid var(--ink);border-radius:9999px;background:none;color:var(--ink);font-size:14px;text-decoration:none;cursor:pointer;transition:background .2s,color .2s}
.pnr-link:hover{background:var(--ink);color:#fff}

/* hiệu ứng cuộn: useScrollReveal gắn .rv rồi .rv-in cho phần tử .rvx */
.rv{opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.16,1,.3,1)}
.rv.rv-in{opacity:1;transform:none}
@keyframes pnr-drift{0%,to{translate:0 0}50%{translate:12px -4px}}
.pnr-drift{animation:pnr-drift 9s ease-in-out infinite}
@keyframes pnr-cover-rise{0%{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes pnr-bloom-out{to{transform:scale(1.6) rotate(-8deg);opacity:0}}
@keyframes pnr-cover-away{0%,35%{opacity:1}to{opacity:0}}
.pnr-rise{animation:pnr-cover-rise 1s cubic-bezier(.16,1,.3,1) both}
.cv.opening{animation:pnr-cover-away 1.1s ease forwards;pointer-events:none}
.cv.opening .pnr-bloom{animation:pnr-bloom-out .9s cubic-bezier(.45,0,.2,1) forwards}
@keyframes pnr-btn-glow{0%,to{box-shadow:0 0 color-mix(in srgb,var(--ink) 40%,transparent)}60%{box-shadow:0 0 0 14px transparent}}
@keyframes pnr-btn-shine{0%,55%{transform:translate(-120%) skew(-20deg)}to{transform:translate(260%) skew(-20deg)}}
.pnr-open{position:relative;display:inline-flex;align-items:center;gap:8px;overflow:hidden;border:0;border-radius:9999px;padding:10px 32px;background:var(--ink);color:#fff;font-size:15px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .2s;
  animation:pnr-cover-rise 1s cubic-bezier(.16,1,.3,1) .4s both,pnr-btn-glow 2.4s ease-out 1.4s infinite}
.pnr-open:after{content:"";position:absolute;inset:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:pnr-btn-shine 3.2s ease-in-out 1.4s infinite;pointer-events:none}
.pnr-open:hover{transform:translateY(-2px) scale(1.04)}
.pnr-open:active{transform:scale(.97)}
.pnr-open:disabled{cursor:not-allowed}
@keyframes pnr-dance{0%,to{transform:scaleY(.4)}50%{transform:scaleY(1)}}
@keyframes pnr-bounce{0%,to{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pnr-ping{0%{transform:scale(1);opacity:.6}75%,to{transform:scale(1.8);opacity:0}}
@keyframes pnr-bob{to{transform:translateY(-8px)}}
.pnr-bounce{animation:pnr-bounce 2s ease-in-out infinite}
.pnr-ping{animation:pnr-ping 1.5s cubic-bezier(0,0,.2,1) infinite}
.pnr-bar{width:4px;border-radius:9999px;transform-origin:bottom;animation:pnr-dance .4s ease-in-out infinite}
.pnr-giftbtn img{animation:pnr-bob 2.2s ease-in-out infinite alternate}

/* ===== BÌA (phong bì) ===== */
.cv{position:fixed;inset:0;z-index:50;display:flex;justify-content:center;overflow:hidden;background:var(--back)}
.cv-in{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;max-width:560px;height:100%;min-width:0;padding:0 24px;overflow:hidden;color:var(--ink);font-family:var(--fb);background-color:var(--paper);background-image:url(${IMG.paper});background-size:100% auto}
.cv-guest{display:inline-block;margin-top:4px;border:1px solid color-mix(in srgb,var(--ink) 25%,transparent);border-radius:12px;background:rgba(255,255,255,.7);padding:10px 20px;font-size:20px;font-weight:700}

/* ===== NỘI DUNG ===== */
.hd{position:relative;aspect-ratio:420/730;width:100%;overflow:hidden}
.hd img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hn{position:absolute;left:0;right:0;bottom:12%;padding:0 8%;color:#fff;font-family:var(--fs);text-shadow:0 2px 6px rgba(0,0,0,.35)}
.hn span{display:block;white-space:nowrap}
.hn .l{text-align:left;font-size:clamp(30px,9vw,40px);line-height:1.3}
.hn .r{text-align:right;font-size:clamp(30px,9vw,40px);line-height:1.3}
.hn .m{text-align:center;font-size:clamp(44px,13vw,60px);line-height:.7;opacity:.6}
.ti{font-family:var(--ft);font-size:44px;line-height:1.15;text-align:center}
.ti.sm{font-size:36px}
.ti-sub{margin-top:4px;font-size:16px;text-transform:uppercase;text-align:center;color:var(--muted)}
.cal-g{display:grid;grid-template-columns:repeat(7,1fr);row-gap:7px;margin-top:8px;text-align:center;font-size:11px;text-transform:uppercase;line-height:1.6}
.cal-d{position:relative;display:flex;align-items:center;justify-content:center}
.cal-d svg{position:absolute;left:50%;top:50%;width:32px;height:30px;transform:translate(-50%,-50%)}
.cal-d b{position:relative;color:#fff}
.ev-dt{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;width:100%;max-width:310px;margin-top:8px;font-family:var(--fl)}
.ev-dt span{border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);padding:6px 0;font-size:17px;font-weight:500;text-transform:uppercase;line-height:1.4}
.ev-dt strong{font-size:52px;font-weight:500;line-height:1}
.tl{position:relative;margin:40px auto 0;max-width:400px;padding:8px 0}
.tl:before{content:"";position:absolute;top:0;bottom:0;left:50%;width:1px;transform:translateX(-50%);background:var(--ink)}
.tl li{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;margin-bottom:36px}
.tl li:last-child{margin-bottom:0}
.tl .pearl{position:absolute;left:50%;top:50%;width:12px;height:12px;transform:translate(-50%,-50%)}
.tl .ic{display:flex}
.tl .ic img{height:72px;width:84px;object-fit:contain}
.cd{display:grid;grid-template-columns:1fr auto 1fr auto 1fr auto 1fr;align-items:start;padding:0 8px}
.cd .n{font-family:var(--fl);font-size:28px;line-height:1.15;font-variant-numeric:tabular-nums}
.cd .s{display:block;margin-top:4px;font-size:12px}
.cd .c{font-family:var(--fl);font-size:20px;line-height:1.6}
.gal{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 auto;width:100%;max-width:380px;padding:0 24px}
.gal .pnr-photo{aspect-ratio:1}
.cm{border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);border-radius:18px;background:rgba(255,255,255,.7);padding:12px 16px}
.cm + .cm{margin-top:12px}

/* ===== LIGHTBOX / DIALOG / NHẠC ===== */
.lb{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:8px;padding:14px;background:rgba(20,6,6,.94)}
.lb img{display:block;max-width:min(520px,78vw);max-height:84svh;object-fit:contain}
.lb button{border:0;background:none;color:#fff;font-size:36px;line-height:1;cursor:pointer;padding:8px}
.lb .x{position:absolute;top:10px;right:14px}
.lb .ct{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#fff;font-size:13px;letter-spacing:.1em;opacity:.8}
.mo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(43,20,20,.8)}
.dlg{position:relative;width:100%;max-width:400px;max-height:90svh;overflow:auto;padding:36px 24px 24px;border-radius:20px;background:#fff;color:var(--ink);box-shadow:0 20px 70px rgba(0,0,0,.5)}
.dlg .x{position:absolute;right:8px;top:4px;width:40px;height:40px;border:0;background:none;cursor:pointer;font:30px/1 Georgia,serif}
.dlg h2{text-align:center;font-size:22px;line-height:1.2}
.dlg .sub{margin-top:8px;text-align:center;font-size:15px}
.dlg label{display:block;margin-top:16px;font-size:15px}
.dlg label .pnr-input{margin-top:6px}
.dlg .err{margin-top:12px;text-align:center;font-size:14px;color:#B3261E}
.dlg .acts{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:20px}
.dlg .acts .pnr-btn{flex:1;font-size:17px}
.seg{display:flex;gap:10px;margin-top:16px}
.seg button{flex:1;min-height:44px;border:1px solid var(--ink);border-radius:9999px;background:none;cursor:pointer}
.seg button.on{background:var(--ink);color:#fff}
.rd{display:flex;gap:10px;margin-top:16px}
.rd label{flex:1;margin:0;text-align:center;border:1px solid var(--ink);border-radius:9999px;padding:10px 4px;cursor:pointer;font-size:15px}
.rd label.on{background:var(--ink);color:#fff}
.rd input{position:absolute;opacity:0;width:0;height:0}
.qr{width:190px;height:190px;margin:16px auto;border:1px dashed var(--ink);border-radius:12px;display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;font-size:13px}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.mus{position:fixed;right:16px;bottom:56px;z-index:40}
.mus button{position:relative;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border:0;border-radius:50%;background:#fff;cursor:pointer;box-shadow:0 0 0 4px rgba(121,6,6,.15),0 4px 12px rgba(0,0,0,.2);transition:transform .2s}
.mus button:hover{transform:scale(1.1)}
.mus button:active{transform:scale(.95)}

@media (prefers-reduced-motion:reduce){
  .pnr-drift,.pnr-rise,.pnr-open,.pnr-open:after,.pnr-bounce,.pnr-ping,.pnr-bar,.pnr-giftbtn img,.cv.opening,.cv.opening .pnr-bloom{animation:none!important}
  .rv{opacity:1;transform:none;transition:none}
}
`;

/* ============================== PHỤ TRỢ ============================== */

// Ảnh trang trí: thiếu file thì ẩn (hoặc hiện fallback), không để lại icon ảnh vỡ.
function Asset({ src, className, style, fallback = null }: { src: string; className?: string; style?: React.CSSProperties; fallback?: React.ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) return <>{fallback}</>;
  return <img src={src} alt="" aria-hidden className={className} style={style} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

function Lines({ children }: { children: string }) {
  return <>{children.split("\n").map((l, i) => <span key={i} style={{ display: "block" }}>{l}</span>)}</>;
}

// Mây/hoa trôi nhẹ
function Drift({ src, className = "", style }: { src: string; className?: string; style?: React.CSSProperties }) {
  return <Asset src={src} className={`abs pnr-drift ${className}`} style={{ opacity: 0.3, ...style }} />;
}

function Ph({ src, className = "", focus, alt = "", onClick }: { src: string; className?: string; focus?: string; alt?: string; onClick?: () => void }) {
  const img = <img src={src} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: focus }} />;
  return onClick
    ? <button type="button" className={`pnr-photo ${className}`} aria-label={alt || "Xem ảnh"} onClick={(e) => { e.stopPropagation(); onClick(); }}>{img}</button>
    : <div className={`pnr-photo ${className}`}>{img}</div>;
}

function Title({ children, sub, small, color }: { children: React.ReactNode; sub?: React.ReactNode; small?: boolean; color?: string }) {
  return (
    <div className="rvx" style={{ textAlign: "center" }}>
      <h2 className={`ti ${small ? "sm" : ""}`} style={color ? { color } : undefined}>{children}</h2>
      {sub ? <p className="ti-sub">{sub}</p> : null}
    </div>
  );
}

// Co chữ để tên không bị tràn dòng (giống bản gốc): thu cỡ chữ cho vừa 92% bề rộng, tối thiểu 12px.
function useFitText(refs: React.RefObject<HTMLElement | null>[], key: string, follower?: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const els = refs.map((r) => r.current).filter((x): x is HTMLElement => !!x);
    const fol = follower?.current ?? null;
    if (!els.length) return;
    const all = fol ? [...els, fol] : els;
    let raf = 0;
    let dead = false;
    const run = () => {
      if (dead) return;
      all.forEach((el) => { el.style.fontSize = ""; });
      let min = Infinity, ratio = 1;
      for (const el of els) {
        const max = el.clientWidth * 0.92, sw = el.scrollWidth;
        if (max === 0 || sw <= max) continue;
        const cur = parseFloat(getComputedStyle(el).fontSize);
        const next = Math.max(12, Math.floor((cur * max) / sw));
        if (next < min) { min = next; ratio = next / cur; }
      }
      if (min !== Infinity) {
        els.forEach((el) => { el.style.fontSize = `${min}px`; });
        if (fol) fol.style.fontSize = `${Math.round(parseFloat(getComputedStyle(fol).fontSize) * ratio)}px`;
      }
    };
    const sched = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
    run();
    document.fonts?.ready.then(sched);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sched) : null;
    els.forEach((el) => ro?.observe(el));
    return () => { dead = true; cancelAnimationFrame(raf); ro?.disconnect(); all.forEach((el) => { el.style.fontSize = ""; }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

// Vòng nguyệt quế + chữ cái đầu của hai tên
function Wreath({ first, second }: { first: string; second: string }) {
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "800/453", containerType: "inline-size" }}>
      <Asset src={IMG.wreath} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {[{ l: initial(first), x: "29.5%" }, { l: initial(second), x: "66.5%" }].map((o, i) => (
        <span key={i} aria-hidden style={{ position: "absolute", top: "50%", left: o.x, transform: "translate(-50%,-50%)", lineHeight: 1, fontFamily: "var(--fd)", fontSize: "24cqw", fontWeight: 500, color: "var(--ink)" }}>{o.l}</span>
      ))}
    </div>
  );
}

// Tờ lịch giấy rách có trái tim đánh dấu ngày tiệc
function Calendar({ cal }: { cal: { year: number; month: number; day: number; firstOffset: number; daysInMonth: number } }) {
  return (
    <div className="pnr-torn" style={{ padding: "8% 9% 10%", color: "var(--ink)" }}>
      <p className="up" style={{ textAlign: "center", fontFamily: "var(--fl)", fontSize: 21, fontWeight: 500, lineHeight: 1.5 }}>Tháng {cal.month} / {cal.year}</p>
      <div className="cal-g">
        {WEEK.map((w) => <span key={w} style={{ paddingBottom: 4 }}>{w}</span>)}
        {Array.from({ length: cal.firstOffset }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: cal.daysInMonth }, (_, i) => i + 1).map((n) => n === cal.day ? (
          <span key={n} className="cal-d">
            <svg viewBox="0 0 24 22" fill="var(--ink)" aria-hidden><path d={HEART} /></svg>
            <b>{n}</b>
          </span>
        ) : <span key={n}>{n}</span>)}
      </div>
    </div>
  );
}

function Countdown({ target, color }: { target: number; color: string }) {
  const [left, setLeft] = useState<number | null>(null); // null ở lần render đầu để không lệch SSR
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  const s = left ?? 0;
  const cells = [[p2(Math.floor(s / 86400)), T.days], [p2(Math.floor((s % 86400) / 3600)), T.hours], [p2(Math.floor((s % 3600) / 60)), T.minutes], [p2(s % 60), T.seconds]];
  return (
    <div className="cd" style={{ color }}>
      {cells.map(([n, l], i) => (
        <span key={l} style={{ display: "contents" }}>
          {i > 0 && <span className="c" aria-hidden>:</span>}
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span className="n" suppressHydrationWarning>{n}</span>
            <span className="s">{l}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

type Cal = { year: number; month: number; day: number; weekday: string; firstOffset: number; daysInMonth: number };
type Ev = { label?: string; time: string; cal: Cal; lunar?: string; venueName?: string; venue?: string; mapEmbed?: string; mapUrl?: string };

// Khối "giờ + ngày + địa điểm + bản đồ"
function EventBlock({ ev }: { ev: Ev }) {
  const lunar = ev.lunar
    ? (/^\([\s\S]*\)$/.test(ev.lunar.trim())
        ? ev.lunar.trim()
        : `(${ev.lunar.trim()})`)
    : "";  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", color: "var(--ink)" }}>
      {ev.label && <p className="rvx up" style={{ marginBottom: 8, fontSize: 16, letterSpacing: ".12em" }}>{ev.label}</p>}
      <p className="rvx up" style={{ fontSize: 20, lineHeight: 1.6 }}>{ev.time}{ev.time && ev.cal.weekday ? ", " : ""}{ev.cal.weekday}</p>
      <div className="rvx ev-dt">
        <span>{T.month} {p2(ev.cal.month)}</span>
        <strong>{p2(ev.cal.day)}</strong>
        <span>{T.year} {ev.cal.year}</span>
      </div>
      {lunar && <p className="rvx" style={{ marginTop: 12, fontSize: 14 }}>{lunar}</p>}
      {(ev.venueName || ev.venue) && <p className="rvx" style={{ marginTop: 20, fontSize: 15 }}>{T.atVenue}</p>}
      {ev.venueName && <p className="rvx up" style={{ marginTop: 4, fontSize: 26, lineHeight: 1.4 }}>{ev.venueName}</p>}
      {ev.venue && <p className="rvx" style={{ marginTop: 4, whiteSpace: "pre-line", fontSize: 14, lineHeight: 1.7 }}>{ev.venue}</p>}
      {ev.mapEmbed && (
        <div className="rvx" style={{ marginTop: 24, display: "flex", width: "100%", flexDirection: "column", alignItems: "center", gap: 12 }} onClick={(e) => e.stopPropagation()}>
          <iframe title={T.mapTitle} src={ev.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"
            style={{ display: "block", height: 268, width: "100%", maxWidth: 338, borderRadius: 15, border: "1px solid color-mix(in srgb,var(--ink) 25%,transparent)" }} />
          {ev.mapUrl && <a className="pnr-link" href={ev.mapUrl} target="_blank" rel="noopener noreferrer">{T.directions} →</a>}
        </div>
      )}
    </div>
  );
}

/* ============================== BÌA ============================== */
function Cover({ names, initials, dateText, opening, onOpen }: { names: [string, string]; initials: [string, string]; dateText: string; opening: boolean; onOpen: () => void }) {
  const a = useRef<HTMLSpanElement>(null), b = useRef<HTMLSpanElement>(null), amp = useRef<HTMLSpanElement>(null);
  useFitText([a, b], names.join("|"), amp);
  return (
    <section className={`cv ${opening ? "opening" : ""}`} aria-label="Phong bì thiệp cưới">
      <div className="cv-in">
        <Drift src={IMG.cloudA} style={{ right: "-8%", top: "7%", width: "46%" }} />
        <Drift src={IMG.cloudC} style={{ bottom: "8%", left: "-10%", width: "56%", animationDelay: "-4s" }} />
        <Asset src={IMG.peonyLine} className="abs" style={{ bottom: "-4%", right: "-18%", width: "70%", transform: "rotate(-12deg)", opacity: 0.25 }} />

        <div className="pnr-rise pnr-bloom" style={{ position: "relative", width: "62%", maxWidth: 270 }}>
          <Asset src={IMG.peony} style={{ display: "block", width: "100%" }} />
          <Asset src={IMG.butterfly} className="abs" style={{ left: "20%", top: "2%", width: "30%", transform: "scaleX(-1)" }} />
        </div>
        <div className="pnr-rise" style={{ marginTop: 16, width: "46%", maxWidth: 210, animationDelay: ".1s" }}>
          <Wreath first={initials[0]} second={initials[1]} />
        </div>
        <h1 className="pnr-rise" style={{ alignSelf: "stretch", margin: "16px -12px 0", textAlign: "center", fontFamily: "var(--fs)", fontSize: "clamp(26px,8vw,32px)", lineHeight: 1.25, animationDelay: ".15s" }}>
          <span ref={a} style={{ display: "block", whiteSpace: "nowrap" }}>{names[0]}</span>
          <span ref={amp} style={{ display: "block", fontSize: ".7em", lineHeight: 1, color: "var(--muted)" }}>&amp;</span>
          <span ref={b} style={{ display: "block", whiteSpace: "nowrap" }}>{names[1]}</span>
        </h1>
        <p className="pnr-rise" style={{ marginTop: 48, fontFamily: "var(--fl)", fontSize: 17, letterSpacing: ".2em", color: "var(--muted)", animationDelay: ".25s" }}>{dateText}</p>
        <div className="pnr-rise" style={{ margin: "16px 0 24px", width: "100%", maxWidth: 280, textAlign: "center", animationDelay: ".3s" }}>
          <p style={{ marginBottom: 4, fontSize: 14 }}>{T.salutation}</p>
          <span className="cv-guest">{T.guest}</span>
        </div>
        <button type="button" className="pnr-open" onClick={onOpen} disabled={opening} aria-busy={opening}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={MAIL} /></svg>
          {T.open}
        </button>
      </div>
    </section>
  );
}

/* ============================== TRANG CHÍNH ============================== */
export default function PeonyRedTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toPeonyRed(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url).filter(Boolean);
  const POS = data.media.photos.map((p) => p.pos);
  const COVER = data.media.cover_url;
  const MAIN = data.media.hero_url ?? COVER ?? PHOTOS[0] ?? "";
  const MUSIC = data.media.music_url ?? "";
  const pick = (i: number) => (PHOTOS.length ? PHOTOS[i % PHOTOS.length] : MAIN);
  const partyPhoto = pick(1), calPhoto = pick(2), groomPhoto = pick(3), bridePhoto = pick(4);
  const thanksPhoto = PHOTOS.length ? PHOTOS[PHOTOS.length - 1] : MAIN;
  const dress = W.dressColors.filter((c) => c.trim()).length ? W.dressColors.filter((c) => c.trim()) : DEFAULT_DRESS;
  const { cal } = W;
  const dd = p2(cal.day), mm = p2(cal.month);
  const names: [string, string] = [W.groom.short, W.bride.short];
  const fulls: [string, string] = [W.groom.full, W.bride.full];
  const couple = [{ p: W.groom, photo: groomPhoto }, { p: W.bride, photo: bridePhoto }];
  const families = [W.groom, W.bride].filter((f) => f.parents.length > 0);

  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(true);
  const [lb, setLb] = useState<number | null>(null);
  const [dlg, setDlg] = useState<null | "rsvp" | number>(null); // number = chỉ số tài khoản quà mừng
  const [shown, setShown] = useState(6); // số ảnh album hiện ra
  const [cmShown, setCmShown] = useState(10); // số lời chúc hiện ra
  const [wish, setWish] = useState({ name: "", text: "" });
  const [sug, setSug] = useState(0);
  const [saved, setSaved] = useState(false);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  useScrollReveal(root, ".rvx");
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  // co chữ tên: hero, dòng tên đầy đủ, hai thẻ ảnh cô dâu chú rể
  const h1 = useRef<HTMLSpanElement>(null), h2 = useRef<HTMLSpanElement>(null), hAmp = useRef<HTMLSpanElement>(null);
  const f1 = useRef<HTMLSpanElement>(null), f2 = useRef<HTMLSpanElement>(null);
  const c1 = useRef<HTMLParagraphElement>(null), c2 = useRef<HTMLParagraphElement>(null);
  useFitText([h1, h2], names.join("|"), hAmp);
  useFitText([f1, f2], fulls.join("|"));
  useFitText([c1, c2], names.join("|"));

  useEffect(() => {
    document.body.style.overflow = open ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (dlg === null && lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDlg(null); setLb(null); }
      if (lb !== null && PHOTOS.length) {
        if (e.key === "ArrowRight") setLb((lb + 1) % PHOTOS.length);
        if (e.key === "ArrowLeft") setLb((lb + PHOTOS.length - 1) % PHOTOS.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dlg, lb, PHOTOS.length]);
  useEffect(() => () => { if (openTimer.current) clearTimeout(openTimer.current); }, []);

  const openCard = () => {
    if (opening || open) return; // chặn bấm đúp
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => { setPlaying(true); setHint(false); }).catch(() => {});
    // khách bật "giảm chuyển động" thì mở luôn, không chạy hiệu ứng
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(true); return; }
    setOpening(true);
    openTimer.current = setTimeout(() => setOpen(true), 1100); // bìa mờ xong mới gỡ khỏi DOM
  };
  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    setHint(false);
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const target = useMemo(() => new Date(W.partyAt).getTime(), [W.partyAt]);
  const place = [W.venue, W.address].filter(Boolean).join(", ");
  const mapUrl = W.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;
  const hasParty = !!(W.venue || W.address);

  const events: Ev[] = [];
  if (W.ceremonyPlace) events.push({ label: T.ceremony, time: W.ceremonyTime, cal: { ...cal }, venue: W.ceremonyPlace });
  events.push({
    label: W.ceremonyPlace ? T.party : undefined, time: W.partyTime, cal, lunar: W.lunar,
    venueName: W.venue, venue: W.address, mapEmbed: on("map") && hasParty ? mapEmbed : undefined, mapUrl: hasParty ? mapUrl : undefined,
  });

  const sendWish = async () => {
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name, wish.text)) {
      setWish({ name: "", text: "" });
      setSaved(true);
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

  const vars = { "--ink": th.ink, "--muted": th.muted, "--paper": th.paper, "--back": th.backdrop } as React.CSSProperties;
  const restPhotos = PHOTOS.slice(1);
  const showGallery = on("album") && PHOTOS.length > 0;
  const showDress = on("dresscode");
  const showTimeline = on("schedule") && W.schedule.length > 0;
  const showGifts = on("gifts") && W.gifts.length > 0;

  return (
    <div ref={root} className={`pnr ${display.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" />}

      {!open && (
        <Cover names={names} initials={names} dateText={`${cal.day} tháng ${cal.month}, ${cal.year}`} opening={opening} onOpen={openCard} />
      )}

      <main id="pnr-top" className="pnr-root" style={{ minHeight: "100vh" }}>
        {/* HERO */}
        <header className="hd">
          {MAIN && <img src={MAIN} alt={names.join(" & ")} decoding="async" />}
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "55%", background: "linear-gradient(to top, rgba(50,6,6,.55), transparent)" }} />
          <h1 className="hn">
            <span ref={h1} className="l">{names[0]}</span>
            <span ref={hAmp} className="m" aria-label="và">&amp;</span>
            <span ref={h2} className="r">{names[1]}</span>
          </h1>
          <p style={{ position: "absolute", left: 0, right: 0, bottom: "4%", textAlign: "center", color: "#fff", fontFamily: "var(--fl)", fontSize: 18, letterSpacing: ".12em" }}>{dd} . {mm} . {cal.year}</p>
        </header>

        {/* PHONG BÌ + TỜ LỊCH */}
        <section className="rel" style={{ padding: "24px 8px 56px" }}>
          <Drift src={IMG.cloudA} style={{ right: "-4%", top: "14%", width: "40%" }} />
          <Drift src={IMG.cloudC} style={{ bottom: "2%", left: "30%", width: "48%", transform: "scaleY(-1)" }} />
          <div className="rvx" style={{ position: "relative", margin: "0 auto", height: 420, maxWidth: 420 }}>
            <Asset src={IMG.envelope} style={{ position: "absolute", left: "14%", top: "33%", width: "70%" }} />
            <div style={{ position: "absolute", left: "28%", top: "26%", width: "70%" }}><Calendar cal={cal} /></div>
            <div style={{ position: "absolute", left: "-2%", top: 0, width: "56%", pointerEvents: "none" }}>
              <Asset src={IMG.peony} style={{ display: "block", width: "100%" }} />
              <Asset src={IMG.butterfly} className="abs" style={{ left: "25%", top: "3%", width: "48%", transform: "scaleX(-1)" }} />
            </div>
          </div>
        </section>

        {/* NGÀY CHUNG ĐÔI */}
        <section className="rel" style={{ padding: "16px 0 56px" }}>
          <Asset src={IMG.peonyLine} className="abs" style={{ right: "-18%", top: "40%", width: "70%", opacity: 0.4 }} />
          <div className="rvx" style={{ margin: "0 auto", width: "48%", maxWidth: 220 }}><Wreath first={names[0]} second={names[1]} /></div>
          <p className="rvx up" style={{ margin: "40px auto 0", maxWidth: 400, padding: "0 20px", textAlign: "center", fontSize: 15, lineHeight: 1.65 }}><Lines>{T.introText}</Lines></p>
          <span aria-hidden className="rvx" style={{ display: "block", margin: "56px auto 0", height: 44, width: 1, background: "var(--ink)" }} />
          <h2 className="rvx up" style={{ marginTop: 40, textAlign: "center", fontFamily: "var(--fd)", fontSize: 36, lineHeight: 1.2 }}>{T.ourDay}</h2>
          <p className="rvx" style={{ marginTop: 4, textAlign: "center", fontFamily: "var(--fl)", fontSize: 20, color: "var(--muted)" }}>{dd} . {mm} . {cal.year}</p>
          {partyPhoto && (
            <div className="rvx pnr-torn" style={{ position: "relative", margin: "64px auto 0", width: "calc(100% - 30px)", maxWidth: 400, padding: "5%" }}>
              <Ph src={partyPhoto} focus="50% 12%" />
            </div>
          )}
          <Drift src={IMG.cloudB} style={{ bottom: 0, left: "-14%", width: "55%" }} />
        </section>

        {/* TIỆC CƯỚI */}
        <section style={{ padding: "16px 20px 56px", textAlign: "center" }}>
          <p className="rvx" style={{ marginBottom: 24, fontSize: 15 }}>{T.salutation}</p>
          <div className="rvx" style={{ position: "relative", margin: "24px 0" }}>
            <span aria-hidden className="abs" style={{ inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: "translateY(-.62em)", fontFamily: "var(--fs)", fontSize: 92, lineHeight: 1, color: "color-mix(in srgb,var(--ink) 20%,transparent)" }}>&amp;</span>
            <p className="up" style={{ position: "relative", fontFamily: "var(--fd)", fontSize: "clamp(26px,8.2vw,38px)", lineHeight: 1.25 }}>
              <span ref={f1} style={{ display: "block", whiteSpace: "nowrap" }}>{fulls[0]}</span>
              <span ref={f2} style={{ display: "block", whiteSpace: "nowrap" }}>{fulls[1]}</span>
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
            {events.map((ev, i) => <EventBlock key={i} ev={ev} />)}
          </div>
        </section>

        {/* BÊN EM - MỘT LẦN NỮA */}
        <section className="pnr-dark" style={{ padding: "48px 12px", color: "#fff" }}>
          <div className="rvx" style={{ textAlign: "center" }}>
            <p className="up" style={{ fontSize: 18, letterSpacing: ".12em" }}>{T.besideYou}</p>
            <p style={{ fontFamily: "var(--ft)", fontSize: 40, lineHeight: 1.15 }}>{T.onceMore}</p>
            <p className="up" style={{ fontSize: 16, letterSpacing: ".08em" }}>{T.allMyLove}</p>
          </div>
          <div style={{ margin: "32px auto 0", display: "grid", maxWidth: 480, gridTemplateColumns: "1fr 1fr", gap: 7 }}>
            {couple.map(({ p, photo }, i) => (
              <div key={p.label} className="rvx" style={{ background: "#fff", padding: "8px 8px 12px", textAlign: "center" }}>
                <div className="pnr-photo" style={{ aspectRatio: "180/210", width: "100%" }}>
                  <img src={photo} alt={p.short} loading="lazy" decoding="async" />
                </div>
                <p style={{ marginTop: 8, fontFamily: "var(--fh)", fontSize: 22, lineHeight: 1.2, color: "var(--ink)" }}>{p.label}</p>
                <p ref={i === 0 ? c1 : c2} className="up" style={{ whiteSpace: "nowrap", fontFamily: "var(--fd)", fontSize: "clamp(18px,5.6vw,24px)", lineHeight: 1.2, color: "var(--ink)" }}>{p.short}</p>
              </div>
            ))}
          </div>
          {on("family") && families.length > 0 && (
            <div className="rvx" style={{ margin: "32px auto 0", display: "grid", maxWidth: 480, alignItems: "start", columnGap: 24, fontSize: 15, lineHeight: 1.75, gridTemplateColumns: families.length > 1 ? "1fr 1fr" : "1fr", textAlign: families.length > 1 ? "left" : "center" }}>
              {families.map((f, i) => (
                <div key={f.familyLabel} style={{ textAlign: families.length > 1 ? (i === 0 ? "right" : "left") : "center" }}>
                  <p className="up" style={{ marginBottom: 8, fontSize: 14, letterSpacing: ".06em" }}>{f.familyLabel}</p>
                  {f.parents.map((x) => <p key={x}>{x}</p>)}
                  {f.addr && <p style={{ marginTop: 4, whiteSpace: "pre-line", fontSize: 13, opacity: 0.9 }}>{f.addr}</p>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* TIMELINE */}
        {showTimeline && (
          <section style={{ position: "relative", padding: "56px 16px 16px" }}>
            <Title sub={T.timelineSub}>{T.timeline}</Title>
            <ol className="tl">
              {W.schedule.map((s, i) => {
                const left = i % 2 === 0;
                const icon = (
                  <div className="ic" style={{ justifyContent: left ? "flex-end" : "flex-start", padding: left ? "0 24px 0 0" : "0 0 0 24px" }}>
                    <Asset src={ICONS[i % ICONS.length]} />
                  </div>
                );
                const text = (
                  <div style={{ padding: left ? "0 0 0 24px" : "0 24px 0 0", textAlign: left ? "left" : "right" }}>
                    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.6, fontVariantNumeric: "tabular-nums" }}>{s.t}</p>
                    <p className="up" style={{ whiteSpace: "pre-line", fontSize: 16, lineHeight: 1.5 }}>{s.n}</p>
                  </div>
                );
                return (
                  <li key={`${s.t}-${i}`} className="rvx">
                    <Asset src={IMG.pearl} className="pearl" />
                    {left ? <>{icon}{text}</> : <>{text}{icon}</>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* DRESS CODE */}
        {showDress && (
          <section style={{ position: "relative", padding: "56px 20px 24px", textAlign: "center" }}>
            <Title sub={T.dressSub}>{T.dress}</Title>
            <div className="rvx" style={{ marginTop: 24, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
              {dress.map((c, i) => (
                <span key={`${c}-${i}`} style={{ width: 42, height: 42, borderRadius: "50%", backgroundColor: c, border: isLight(c) ? "1.5px solid rgba(0,0,0,.094)" : undefined, boxShadow: "0 1px 3px rgba(0,0,0,.15)" }} />
              ))}
            </div>
            {W.dress && <p className="rvx" style={{ margin: "20px auto 0", maxWidth: 340, whiteSpace: "pre-line", fontSize: 15, lineHeight: 1.6 }}>{W.dress}</p>}
          </section>
        )}

        {/* ĐẾM NGƯỢC */}
        {on("countdown") && (
          <section style={{ position: "relative", paddingTop: 40 }}>
            <Asset src={IMG.peonyLine} className="abs" style={{ left: "-20%", top: 0, zIndex: 0, width: "95%", transform: "rotate(37deg)", opacity: 0.4 }} />
            {calPhoto ? (
              <div className="rvx" style={{ position: "relative", zIndex: 1, marginTop: 120, aspectRatio: "420/600", width: "100%", overflow: "hidden" }}>
                <img src={calPhoto} alt="" loading="lazy" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
                <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "34%", background: "linear-gradient(to top, rgba(40,4,4,.7), transparent)" }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: "3%" }}>
                  <p style={{ marginBottom: 8, textAlign: "center", fontFamily: "var(--ft)", fontSize: 38, lineHeight: 1.2, color: "#fff" }}>{T.countdown}</p>
                  <Countdown target={target} color="#fff" />
                </div>
              </div>
            ) : (
              <div className="rvx" style={{ position: "relative", zIndex: 1, marginTop: 120, padding: "0 16px" }}>
                <p style={{ marginBottom: 12, textAlign: "center", fontFamily: "var(--ft)", fontSize: 38, lineHeight: 1.2 }}>{T.countdown}</p>
                <Countdown target={target} color="var(--ink)" />
              </div>
            )}
          </section>
        )}

        {/* ALBUM */}
        {showGallery && (
          <section style={{ position: "relative", padding: "24px 0 48px" }}>
            <div style={{ position: "relative", margin: "0 auto", height: 160, maxWidth: 420 }}>
              <Drift src={IMG.cloudA} style={{ left: "-2%", top: "10%", width: "42%" }} />
              <Drift src={IMG.cloudC} style={{ right: "-2%", top: "36%", width: "50%" }} />
              <Asset src={IMG.peony} className="abs rvx" style={{ left: "8%", top: "6%", width: "58%" }} />
            </div>
            <Title small sub={T.momentsSub}>{T.moments}</Title>
            <Ph src={PHOTOS[0]} focus={POS[0] ?? "50% 30%"} alt="Xem ảnh 1" className="rvx alb-big" onClick={() => setLb(0)} />
            {restPhotos.length > 0 && (
              <div className="gal" style={{ marginTop: 32 }}>
                {restPhotos.slice(0, shown).map((u, i) => (
                  <Ph key={`${u}-${i}`} src={u} focus={POS[i + 1]} alt={`Xem ảnh ${i + 2}`} onClick={() => setLb(i + 1)} />
                ))}
              </div>
            )}
            {restPhotos.length > shown && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <button type="button" className="pnr-link" onClick={() => setShown((n) => n + 6)}>{T.viewMore}</button>
              </div>
            )}
          </section>
        )}

        {/* XÁC NHẬN THAM DỰ */}
        {on("rsvp") && (
          <section style={{ position: "relative", padding: "40px 24px 24px", textAlign: "center" }}>
            <p className="rvx" style={{ fontSize: 15, lineHeight: 1.6 }}><Lines>{T.rsvpText}</Lines></p>
            <button type="button" className="rvx pnr-btn" style={{ marginTop: 24, width: "100%", maxWidth: 360 }}
              onClick={(e) => { e.stopPropagation(); setRsvpDone(false); setDlg("rsvp"); }}>{T.rsvpSend}</button>
          </section>
        )}

        {/* SỔ LƯU BÚT */}
        {on("guestbook") && (
          <section style={{ position: "relative", padding: "48px 24px 24px" }}>
            <Title small>{T.guestbook}</Title>
            <form className="rvx" onSubmit={(e) => { e.preventDefault(); sendWish(); }} onClick={(e) => e.stopPropagation()}
              style={{ margin: "24px auto 0", maxWidth: 360, display: "flex", flexDirection: "column", gap: 12 }}>
              <input className="pnr-input" aria-label={T.wishName} placeholder={T.wishName} required maxLength={150} disabled={sending}
                value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
              <textarea className="pnr-input" aria-label={T.wishText} placeholder={T.wishText} required rows={3} maxLength={1000} disabled={sending}
                style={{ minHeight: 100, resize: "none", borderRadius: 20 }}
                value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
              {wishError && <p role="alert" style={{ textAlign: "center", fontSize: 14, color: "#B3261E" }}>{wishError}</p>}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button type="button" onClick={suggest} disabled={sending} title={T.wishAi} aria-label={T.wishAi}
                  style={{ height: 42, width: 42, flex: "none", borderRadius: "50%", border: "1px solid var(--ink)", background: "none", cursor: "pointer", fontSize: 16 }}>🪄</button>
                <button type="submit" className="pnr-btn" style={{ flex: 1 }} disabled={sending}>{sending ? T.wishSending : T.wishSend}</button>
              </div>
              {saved && <p role="status" aria-live="polite" style={{ textAlign: "center", fontSize: 14 }}>{T.wishSaved}</p>}
            </form>
            <div className="pnr-comments" onClick={(e) => e.stopPropagation()} style={{ margin: "32px auto 0", maxHeight: 460, maxWidth: 360, overflowY: "auto", paddingRight: 4 }}>
              {wishes.length === 0 ? (
                <p style={{ padding: "24px 0", textAlign: "center", fontSize: 14 }}>{T.wishEmpty}</p>
              ) : (
                <>
                  {wishes.slice(0, cmShown).map((x, i) => (
                    <article className="cm" key={`${x.at}-${i}`}>
                      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                        <span style={{ fontSize: 16, fontWeight: 700, overflowWrap: "anywhere" }}>{x.name}</span>
                        {when(x.at) && <span style={{ flex: "none", fontSize: 12, color: "var(--muted)" }}>{when(x.at)}</span>}
                      </div>
                      <p style={{ marginTop: 4, whiteSpace: "pre-line", fontSize: 15, lineHeight: 1.6, overflowWrap: "anywhere" }}>{x.text}</p>
                    </article>
                  ))}
                  {wishes.length > cmShown && (
                    <div style={{ paddingTop: 8, textAlign: "center" }}>
                      <button type="button" onClick={() => setCmShown((n) => n + 10)} style={{ border: 0, background: "none", cursor: "pointer", fontSize: 14, textDecoration: "underline", textUnderlineOffset: 4 }}>{T.viewMore}</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        )}

        {/* HỘP MỪNG CƯỚI */}
        {showGifts && (
          <section style={{ position: "relative", padding: "48px 16px 16px", textAlign: "center" }}>
            <h2 className="rvx" style={{ fontFamily: "var(--ft)", fontSize: 36, lineHeight: 1.3 }}>{T.giftTitle}</h2>
            <button type="button" className="rvx pnr-giftbtn" aria-label={T.giftTitle}
              style={{ display: "block", margin: "12px auto 0", border: 0, background: "none", cursor: "pointer" }}
              onClick={(e) => { e.stopPropagation(); setDlg(0); }}>
              <Asset src={IMG.gift} style={{ display: "block", width: 220, maxWidth: "60vw", height: "auto", margin: "0 auto" }}
                fallback={<span className="pnr-btn">{T.giftTitle}</span>} />
            </button>
            <p style={{ marginTop: 8, fontSize: 13, opacity: 0.8 }}>{T.giftHint}</p>
          </section>
        )}

        {/* CẢM ƠN + CHÂN TRANG */}
        <section style={{ position: "relative", marginTop: 48 }}>
          {thanksPhoto ? (
            <div style={{ position: "relative", aspectRatio: "420/400", width: "100%", overflow: "hidden" }}>
              <img src={thanksPhoto} alt="" loading="lazy" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "brightness(.65)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: "8%", padding: "0 24px", textAlign: "center", color: "#fff" }}>
                <p className="rvx" style={{ fontFamily: "var(--ft)", fontSize: 40, lineHeight: 1.3 }}>{T.thanks}</p>
                {W.closing && <p className="rvx" style={{ marginTop: 4, whiteSpace: "pre-line", fontSize: 13, lineHeight: 1.6 }}>{W.closing}</p>}
              </div>
            </div>
          ) : (
            <div style={{ padding: "0 24px", textAlign: "center" }}>
              <p className="rvx" style={{ fontFamily: "var(--ft)", fontSize: 40, lineHeight: 1.3 }}>{T.thanks}</p>
              {W.closing && <p className="rvx" style={{ margin: "8px auto 0", maxWidth: 360, whiteSpace: "pre-line", fontSize: 15, lineHeight: 1.7 }}>{W.closing}</p>}
            </div>
          )}
          <footer style={{ padding: "24px 0", textAlign: "center" }}>
            <a href="#pnr-top" className="up" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, fontSize: 11, letterSpacing: ".35em", color: "var(--ink)", opacity: 0.8, textDecoration: "none" }}
              onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{T.top} ↑</a>
          </footer>
        </section>
      </main>

      {/* NHẠC */}
      {MUSIC && open && (
        <div className="mus">
          {hint && !playing && (
            <div className="pnr-bounce" style={{ position: "absolute", bottom: 56, right: 0 }}>
              <div style={{ position: "relative", whiteSpace: "nowrap", borderRadius: 8, padding: "8px 12px", background: "var(--ink)", color: "#fff", fontSize: 14, fontWeight: 500, boxShadow: "0 4px 12px rgba(0,0,0,.25)" }}>
                {T.musicHint}
                <span aria-hidden style={{ position: "absolute", bottom: -8, right: 16, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "8px solid var(--ink)" }} />
              </div>
            </div>
          )}
          {hint && !playing && <span aria-hidden className="pnr-ping" style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "var(--ink)", opacity: 0.6 }} />}
          <button type="button" onClick={toggleMusic} aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}>
            {playing ? (
              <span style={{ display: "flex", height: 16, alignItems: "flex-end", gap: 2 }}>
                {BARS.map((h, i) => <span key={i} className="pnr-bar" style={{ height: h, background: "var(--ink)", animationDelay: `${i * 0.1}s` }} />)}
              </span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--ink)" aria-hidden><path d={NOTE} /></svg>
            )}
          </button>
        </div>
      )}

      {/* LIGHTBOX */}
      {lb !== null && PHOTOS.length > 0 && (
        <div className="lb" role="dialog" aria-label="Xem ảnh" onClick={() => setLb(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) setLb((lb + (dx < 0 ? 1 : PHOTOS.length - 1)) % PHOTOS.length);
          }}>
          <button type="button" className="x" onClick={() => setLb(null)} aria-label={T.close}>✕</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + PHOTOS.length - 1) % PHOTOS.length); }} aria-label="Ảnh trước">‹</button>
          <img src={PHOTOS[lb]} alt="" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % PHOTOS.length); }} aria-label="Ảnh sau">›</button>
          <p className="ct">{lb + 1} / {PHOTOS.length}</p>
        </div>
      )}

      {/* DIALOG */}
      {dlg !== null && (
        <div className="mo" onClick={() => setDlg(null)}>
          <div className="dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="x" aria-label={T.close} onClick={() => setDlg(null)}>×</button>

            {dlg === "rsvp" && (rsvpDone ? (
              <>
                <h2 style={{ fontFamily: "var(--ft)", fontSize: 30 }}>{T.thanks}</h2>
                <p className="sub">Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                <div className="acts"><button type="button" className="pnr-btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </>
            ) : (
              <>
                <h2>{T.rsvpTitle}</h2>
                <label>Họ và tên<input className="pnr-input" value={rsvp.name} maxLength={150} onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })} /></label>
                <div className="rd">
                  {[["yes", "Mình sẽ đến"], ["no", "Rất tiếc, mình bận"]].map(([v, l]) => (
                    <label key={v} className={rsvp.attend === v ? "on" : ""}>
                      <input type="radio" name="pnr-at" checked={rsvp.attend === v} onChange={() => setRsvp({ ...rsvp, attend: v })} />{l}
                    </label>
                  ))}
                </div>
                {rsvp.attend === "yes" && (
                  <label>Số người đi cùng
                    <select className="pnr-input" value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} người</option>)}
                    </select>
                  </label>
                )}
                <div className="acts"><button type="button" className="pnr-btn" onClick={sendRsvp}>{T.rsvpSend}</button></div>
              </>
            ))}

            {typeof dlg === "number" && W.gifts[dlg] && (
              <div style={{ textAlign: "center" }}>
                <h2>{T.giftDialog}</h2>
                <div className="seg">
                  {W.gifts.map((g, i) => <button key={i} type="button" className={dlg === i ? "on" : ""} onClick={() => setDlg(i)}>{g.who}</button>)}
                </div>
                <div className="qr">{W.gifts[dlg].qr ? <img src={W.gifts[dlg].qr} alt="Mã QR" /> : T.noQr}</div>
                <p style={{ fontWeight: 700 }}>{W.gifts[dlg].bank}</p>
                <p>{W.gifts[dlg].no}</p>
                <p style={{ fontSize: 14, opacity: 0.8 }}>{W.gifts[dlg].name}</p>
                <div className="acts"><button type="button" className="pnr-btn" onClick={() => setDlg(null)}>{T.close}</button></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
