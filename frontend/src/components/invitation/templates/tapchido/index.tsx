"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Great_Vibes, Inter, Playfair_Display } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toTapChi } from "./adapter";
import { useWishes } from "../../shared/useWishes";
import { RED_CSS } from "./theme-tapchi-do-hy";

/* Font của mẫu gốc (next/font/google, đủ bộ ký tự tiếng Việt) */
const fVibes = Great_Vibes({ subsets: ["vietnamese", "latin"], weight: "400", variable: "--f-vibes" });
const fPlayfair = Playfair_Display({ subsets: ["vietnamese", "latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--f-playfair" });
const fInter = Inter({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600"], variable: "--f-inter" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ MẪU NÀY KHÔNG DÙNG ẢNH TRANG TRÍ ============
   Toàn bộ giao diện là CSS + font, nên không cần copy thư mục public.
   Ảnh bìa / cổng / trang cuối: media.hero_url (hoặc cover_url, ảnh đầu tiên).
   Ảnh cô dâu / chú rể: Person.photo_url (nếu có), không thì ảnh 1 và 2 trong media.photos.
   Album + trình chiếu: media.photos (từ 6 ảnh trở lên thì bỏ 2 ảnh đầu). Nhạc: media.music_url.
================================================================ */

// Mặc định theo mẫu Tạp Chí. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = { primary: "#a52d35", deep: "#7e1f26" };

const T = {
  issue: "TẠP CHÍ · THE WEDDING ISSUE", gateOpen: "Mở tạp chí",
  mast: "TẠP CHÍ", mast2: "WEDDING ISSUE · NO. 02", coverKicker: "A LOVE STORY IN PHOTOGRAPHS",
  quote: "Một ngày bình thường, thành ngày mình chọn nhau.", read: "CUỘN ĐỂ ĐỌC",
  f1: "LỜI MỞ ĐẦU", f1b: "AN EDITOR’S NOTE", portrait: "01 — THE PEOPLE IN THIS STORY", letterEyebrow: "GỬI NHỮNG NGƯỜI THƯƠNG",
  invText: "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi trong ngày trọng đại.",
  f2: "HAI GIA ĐÌNH", f2b: "THE FAMILIES", kInvite: "TRÂN TRỌNG KÍNH MỜI", famTitle: "Ngày vui của chúng mình",
  guestLine: "Thân mời quý khách đến chung vui cùng gia đình.",
  interlude: "A MOMENT TO KEEP",
  f3: "NHỮNG TẤM ẢNH", f3b: "THE CONTACT SHEET", kAlbum: "MỘT CUỘC ĐỜI CÙNG NHAU", albumTitle: "Từng khung hình thân quen", albumNote: "Chạm vào ảnh để xem trọn bộ ảnh cưới.",
  f4: "NGÀY CHUNG ĐÔI", f4b: "THE CELEBRATION", kSave: "SAVE THE DATE", celTitle: "Mời bạn đến dự lễ cưới",
  party: "TIỆC CƯỚI", days: ["Ngày", "Giờ", "Phút", "Giây"], week: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], addCal: "Thêm vào lịch",
  f5: "LỊCH TRÌNH", f5b: "THE DAY, IN DETAILS", kProg: "THỜI GIAN · ĐỊA ĐIỂM", progTitle: "Một ngày thật đáng nhớ",
  f6: "HỒI ÂM", f6b: "R.S.V.P.", kRsvp: "HẸN GẶP BẠN Ở ĐÓ", rsvpTitle: "Bạn sẽ đến chứ?", rsvpNote: "Một lời hồi đáp nhỏ giúp chúng mình chuẩn bị chu đáo hơn.",
  yes: "Mình sẽ đến", no: "Rất tiếc, mình bận", rsvpSend: "Gửi hồi đáp", namePh: "Ví dụ: Minh Phạm",
  f7: "LƯU BÚT", f7b: "A NOTE FOR US", kWish: "MỘT DÒNG THƯƠNG MẾN", wishTitle: "Lời chúc của bạn", wishWrite: "Viết lời chúc",
  wishName: "Tên của bạn", wishText: "Lời chúc", wishNamePh: "Nhập tên của bạn", wishTextPh: "Gửi vài lời yêu thương đến cô dâu chú rể",
  wishSend: "Gửi lời chúc", wishSending: "Đang gửi...", wishSaved: "Cảm ơn bạn vì lời chúc yêu thương!", wishEmpty: "Hãy là người đầu tiên gửi lời chúc!",
  f8: "TẤM LÒNG", f8b: "WITH GRATITUDE", kGift: "SỰ HIỆN DIỆN LÀ MÓN QUÀ QUÝ", giftTitle: "Mừng cưới", giftOne: "Mừng cưới",
  noQr: "Chưa có ảnh QR", copy: "Sao chép số tài khoản", copied: "Đã sao chép ✓",
  finEyebrow: "THANK YOU FOR BEING HERE", finNote: "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi", withLove: "With love",
  close: "Đóng", musicOn: "Bật nhạc nền", musicOff: "Tắt nhạc nền", musicHint: "Chạm để bật nhạc ♪", toTop: "Lên đầu thiệp",
};

const HEART = "M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z";

/* ===== CSS GỐC CỦA MẪU TẠP CHÍ (đổi tên: style_*→tcc-*, lx-*→tcl-, tx-*→tcx-, dk→tck, tpl-*→tct-) ===== */
const CORE_CSS = `
.tcs-shell{min-height:100dvh;background:var(--tbg);position:relative}
.tcs-aside,.tcs-backdrop{display:none}
.tcs-card{position:relative}
@media (min-width:640px){.tcs-shell{background:#1b1517;padding:40px 0}
.tcs-backdrop{display:block;position:fixed;inset:0;overflow:hidden;background:radial-gradient(120% 80% at 50% 0,color-mix(in srgb,var(--tbg) 85%,#fff),var(--tbg) 55%,color-mix(in srgb,var(--tbg) 60%,#000))}
.tcs-backdrop:before{content:"";position:absolute;inset:0;opacity:.12;background-image:radial-gradient(circle at 1px 1px,#fff 1px,transparent 1.5px);background-size:22px 22px}
.tcs-backdrop:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,.05) 50%,rgba(0,0,0,.35))}
.tcs-backdrop img{width:100%;height:100%;object-fit:cover;filter:blur(28px) saturate(1.1);transform:scale(1.15);opacity:.55}
.tcs-card{max-width:480px;margin:0 auto;border-radius:28px;overflow:clip;box-shadow:0 50px 120px -30px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08)}
}
@media (min-width:1100px){.tcs-shell{display:grid;grid-template-columns:1fr 480px 1fr;column-gap:48px;padding:48px 32px}
.tcs-card{grid-column:2;margin:0}
.tcs-aside{display:flex;position:fixed;top:48px;left:32px;width:calc((100vw - 640px) / 2);height:calc(100dvh - 96px);flex-direction:column;justify-content:center;align-items:flex-end;text-align:right;gap:14px;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.35);z-index:1}
.tcs-kicker{font:600 12px/1 var(--font-sans);letter-spacing:5px;text-transform:uppercase;opacity:.8}
.tcs-names{font-family:var(--font-serif);font-style:italic;font-size:clamp(44px,4.4vw,76px);line-height:1;max-width:9ch}
.tcs-date{font-family:var(--font-serif);font-size:26px;letter-spacing:3px;opacity:.9}
.tcs-scroll{margin-top:26px;font:500 12px var(--font-sans);letter-spacing:3px;text-transform:uppercase;opacity:.7;animation:tcs-bob 2.2s ease-in-out infinite}
.tcs-scroll:after{content:" ↓"}
}
@keyframes tcs-bob{50%{transform:translateY(6px)}
}
@media (prefers-reduced-motion:reduce){.tcs-scroll{animation:none}
}
@keyframes tct-spin{to{transform:rotate(1turn)}
}
@keyframes tct-rise{0%{opacity:0;transform:translateY(28px)}
to{opacity:1;transform:none}
}
@keyframes tct-fade{0%{opacity:0;transform:translateY(14px) scale(.98)}
to{opacity:1;transform:none}
}
.tct-root{position:relative;--ivr-k:"ivr-ba7995e2"}
.tct-root *,.tct-root :after,.tct-root :before{box-sizing:border-box}
.tct-root img{max-width:100%}
.tct-in>*{animation:tct-fade .9s cubic-bezier(.2,.7,.2,1) both}
.tct-in>:nth-child(2){animation-delay:.08s}
.tct-in>:nth-child(3){animation-delay:.16s}
.tct-in>:nth-child(4){animation-delay:.24s}
.tct-in>:nth-child(5){animation-delay:.32s}
.tct-in>:nth-child(6){animation-delay:.4s}
.tct-in>:nth-child(7){animation-delay:.48s}
.tct-in>:nth-child(8){animation-delay:.56s}
.im-wave{transform-box:fill-box;transform-origin:center;animation:im-wave 2.4s ease-out infinite}
.im-wave2{animation-delay:1.2s}
@keyframes im-wave{0%{transform:scale(1);opacity:.8}
to{transform:scale(3.4);opacity:0}
}
.tct-root [data-fx-float],.tct-root [data-fx-sway]{will-change:transform}
[data-fx=write][data-writing]{-webkit-mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr, 115%) + 18%));mask-image:linear-gradient(90deg,#000 var(--fx-wr,115%),transparent calc(var(--fx-wr, 115%) + 18%))}
.fx-caret{display:inline-block;width:.08em;height:1.05em;margin-left:.06em;vertical-align:-.15em;background:currentColor;animation:fx-caret .8s steps(1) infinite}
@keyframes fx-caret{50%{opacity:0}
}
@media (prefers-reduced-motion:reduce){.im-wave,.tct-in>*,.tct-rv{animation:none!important}
}
.tcx-side{display:flex;flex-direction:column;gap:6px;text-align:left;font-size:13px;font-weight:600;color:var(--tx-ink,inherit)}
.tcx-side>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tct-root .tcx-side .tcx-side-b{font:inherit;font-size:13.5px;font-weight:600;min-height:42px;width:auto;margin:0;padding:0 10px;border-radius:var(--tx-radius,12px);border:1.5px solid color-mix(in srgb,var(--tx-accent,#8e3b46) 45%,transparent);background:transparent;color:var(--tx-ink,inherit);box-shadow:none;text-transform:none;letter-spacing:normal;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.tct-root .tcx-side .tcx-side-b.on{background:var(--tx-accent,#8E3B46);border-color:var(--tx-accent,#8E3B46);color:var(--tx-on-accent,#fff)}
.tct-root .tcx-side .tcx-side-b:focus-visible{outline:2px solid var(--tx-accent,currentColor);outline-offset:2px}
.tct-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.tct-msg-ok{font-weight:600}
.tct-in>[data-fx-float],.tct-in>[data-fx-spin],.tct-in>[data-fx-sway]{animation:none}
.iv-foreign .tct-root *,.iv-foreign .tct-root :before{animation-play-state:paused!important;transition:none!important}
.iv-foreign .tct-root:after{content:"";position:absolute;inset:0;z-index:2147483000;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='150'%3E%3Ctext x='10' y='90' transform='rotate(-24 130 75)' font-family='Arial' font-size='26' font-weight='700' fill='%23000' fill-opacity='.16'%3Einvio.click%3C/text%3E%3C/svg%3E") repeat}
#iv-foreign-note{position:fixed;left:50%;bottom:14px;z-index:2147483001;transform:translateX(-50%);padding:10px 16px;border-radius:999px;background:#2B2226;color:#fff;font:600 14px/1.3 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px -10px rgba(0,0,0,.6);white-space:nowrap}

.tck{position:sticky;bottom:0;height:0;z-index:40;pointer-events:none}
.tck-in{position:absolute;right:14px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.tck-btn{pointer-events:auto;position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:var(--dk-bg);color:var(--dk-fg);border:var(--dk-border);border-radius:var(--dk-shape);padding:0;box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 4px color-mix(in srgb,var(--dk-bg) 18%,transparent);transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .35s,box-shadow .3s;-webkit-tap-highlight-color:transparent}
.tck-btn:hover{transform:translateY(-3px) scale(1.04)}
.tck-btn:active{transform:scale(.94)}
.tck-btn:focus-visible{outline:2px solid var(--dk-ring);outline-offset:3px}
.tck-top{opacity:0;transform:translateY(14px) scale(.8);pointer-events:none}
.tck-top.show{opacity:1;transform:none;pointer-events:auto}
.tck-top.show:hover{transform:translateY(-3px) scale(1.04)}
.tck-ring{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);pointer-events:none}
.tck-ring circle:last-child{transition:stroke-dashoffset .15s linear}
.tck-music .tck-disc{display:flex;transition:transform .3s}
.tck-music.on .tck-disc{animation:tck-spin 5s linear infinite}
.tck-music.on{box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 4px color-mix(in srgb,var(--dk-ring) 35%,transparent);animation:tck-glow 2.4s ease-in-out infinite}
.tck-eq{position:absolute;bottom:7px;left:50%;translate:-50% 0;display:flex;gap:2px;align-items:flex-end;height:8px;opacity:0;transition:opacity .3s}
.tck-music.on .tck-eq{opacity:1}
.tck-eq i{width:2px;height:3px;background:currentColor;border-radius:1px;animation:tck-eq .9s ease-in-out infinite}
.tck-eq i:nth-child(2){animation-delay:.2s}
.tck-eq i:nth-child(3){animation-delay:.4s}
.tck-slash{position:absolute;width:26px;height:2px;background:currentColor;rotate:-45deg;border-radius:2px;box-shadow:0 0 0 1.5px var(--dk-bg)}
.tck-hint{pointer-events:none;font:500 12px/1 system-ui,sans-serif;color:var(--dk-fg);background:var(--dk-bg);padding:8px 12px;border-radius:999px;white-space:nowrap;box-shadow:0 8px 20px -10px rgba(0,0,0,.5);animation:tck-hint 2.2s ease-in-out infinite;margin-bottom:-2px}
@keyframes tck-spin{to{transform:rotate(1turn)}
}
@keyframes tck-eq{0%,to{height:3px}
50%{height:8px}
}
@keyframes tck-glow{50%{box-shadow:0 10px 24px -10px rgba(0,0,0,.45),0 0 0 9px color-mix(in srgb,var(--dk-ring) 12%,transparent)}
}
@keyframes tck-hint{0%,to{transform:translateY(0)}
50%{transform:translateY(-4px)}
}
@media (prefers-reduced-motion:reduce){.tck-eq i,.tck-hint,.tck-music.on,.tck-music.on .tck-disc{animation:none}
}

.tcx-gal{--r:16px;display:grid;gap:10px}
.tcx-ph{margin:0;position:relative;overflow:hidden;border-radius:var(--r);background:var(--tx-card)}
.tcx-ph-btn{all:unset;cursor:zoom-in}
.tcx-ph img,.tcx-ph-btn{display:block;width:100%;height:100%}
.tcx-ph img{object-fit:cover;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.tcx-ph:hover img{transform:scale(1.06)}
.tcx-ph-empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10px;letter-spacing:3px;color:var(--tx-soft);background:linear-gradient(135deg,var(--tx-card),color-mix(in srgb,var(--tx-card) 70%,var(--tx-accent)))}
.tcx-gal-mosaic{grid-template-columns:repeat(6,1fr);grid-auto-rows:64px}
.tcx-gal-mosaic .tcx-ph:nth-child(6n+1){grid-column:span 6;grid-row:span 4}
.tcx-gal-mosaic .tcx-ph:nth-child(6n+2),.tcx-gal-mosaic .tcx-ph:nth-child(6n+3){grid-column:span 3;grid-row:span 3}
.tcx-gal-mosaic .tcx-ph:nth-child(6n),.tcx-gal-mosaic .tcx-ph:nth-child(6n+4),.tcx-gal-mosaic .tcx-ph:nth-child(6n+5){grid-column:span 2;grid-row:span 2}
.tcx-gal-carousel{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding:4px 24px 12px;margin:0 -24px;scrollbar-width:none}
.tcx-gal-carousel::-webkit-scrollbar{display:none}
.tcx-gal-carousel .tcx-ph{flex:0 0 78%;aspect-ratio:4/5;scroll-snap-align:center;--r:22px}
.tcx-gal-polaroid{grid-template-columns:1fr 1fr;gap:18px 14px;padding:6px}
.tcx-gal-polaroid .tcx-ph{background:#fff;padding:8px 8px 34px;border-radius:2px;box-shadow:0 14px 28px -16px rgba(0,0,0,.45);overflow:visible}
.tcx-gal-polaroid .tcx-ph>*{aspect-ratio:4/5;position:relative;display:block;overflow:hidden}
.tcx-gal-polaroid .tcx-ph:nth-child(4n+1){rotate:-3deg}
.tcx-gal-polaroid .tcx-ph:nth-child(4n+2){rotate:2.5deg;margin-top:18px}
.tcx-gal-polaroid .tcx-ph:nth-child(4n+3){rotate:1.5deg}
.tcx-gal-polaroid .tcx-ph:nth-child(4n){rotate:-2deg;margin-top:18px}
.tcx-gal-circles{grid-template-columns:1fr 1fr}
.tcx-gal-circles .tcx-ph{aspect-ratio:1;border-radius:50%;border:1px solid var(--tx-line)}
.tcx-gal-circles .tcx-ph:nth-child(3n){grid-column:span 2;aspect-ratio:16/9;border-radius:22px}
.tcx-gal-circles .tcx-ph:nth-child(3n+2){margin-top:36px}
.tcx-gal-arches{grid-template-columns:repeat(3,1fr);align-items:end}
.tcx-gal-arches .tcx-ph{border-radius:999px 999px 14px 14px;aspect-ratio:2/3.4}
.tcx-gal-arches .tcx-ph:nth-child(3n+2){aspect-ratio:2/4}
.tcx-gal-editorial{grid-template-columns:1.3fr 1fr;gap:14px}
.tcx-gal-editorial .tcx-ph{border-radius:0;aspect-ratio:3/4;overflow:visible;background:none}
.tcx-gal-editorial .tcx-ph>:first-child{position:relative;display:block;aspect-ratio:3/4;overflow:hidden;background:var(--tx-card)}
.tcx-gal-editorial .tcx-ph:nth-child(2n){margin-top:48px}
.tcx-gal-editorial .tcx-ph img{filter:grayscale(1);transition:filter .6s,transform .9s}
.tcx-gal-editorial .tcx-ph:hover img{filter:none}
.tcx-gal-editorial figcaption{font-family:var(--tx-serif);font-size:13px;margin-top:6px;color:var(--tx-soft)}
.tcx-gal-filmstrip{display:flex;overflow-x:auto;gap:8px;padding:22px 16px;margin:0 -20px;background:#0E1322;scroll-snap-type:x mandatory;scrollbar-width:none;background-image:radial-gradient(circle,#2A3456 3px,transparent 3.5px),radial-gradient(circle,#2A3456 3px,transparent 3.5px);background-size:18px 12px;background-position:0 4px,0 calc(100% - 4px);background-repeat:repeat-x}
.tcx-gal-filmstrip::-webkit-scrollbar{display:none}
.tcx-gal-filmstrip .tcx-ph{flex:0 0 62%;aspect-ratio:3/4;border-radius:4px;scroll-snap-align:center}
.tcl-al-it>button,.tcx-ph-btn{position:relative}
.tcl-al-it>button:after,.tcx-ph-btn:after{content:"";position:absolute;right:8px;bottom:8px;width:28px;height:28px;border-radius:50%;z-index:1;pointer-events:none;background:rgba(20,16,14,.45) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'/%3E%3C/svg%3E") 50%/14px no-repeat;backdrop-filter:blur(4px);opacity:.85;transition:transform .3s,opacity .3s}
.tcl-al-it>button:hover:after,.tcx-ph-btn:hover:after{transform:scale(1.12);opacity:1}
.tcl-al-it>button:focus-visible,.tcx-ph-btn:focus-visible{outline:2px solid var(--tx-accent);outline-offset:-2px}
.tcx-ss{position:fixed;inset:0;z-index:1000;display:grid;grid-template-rows:auto auto 1fr auto;background:radial-gradient(120% 80% at 50% 40%,#221C1E,#0B0909);color:#fff;font:500 13px/1.4 system-ui,sans-serif;animation:tcx-fade .3s both;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}
.tcx-ss button{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;color:#fff}
.tcx-ss button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.tcx-ss-bars{grid-row:1;display:flex;gap:4px;padding:12px 14px 0}
.tcx-ss-bars span{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden}
.tcx-ss-bars span.done{background:rgba(255,255,255,.85)}
.tcx-ss-bars i{display:block;height:100%;background:#fff;transform-origin:0 50%;animation:tcx-bar linear both}
@keyframes tcx-bar{0%{transform:scaleX(0)}
to{transform:scaleX(1)}
}
.tcx-ss-top{grid-row:2;display:flex;align-items:center;justify-content:space-between;padding:10px 14px}
.tcx-ss-top>div{display:flex;gap:8px}
.tcx-ss-top button{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.12);backdrop-filter:blur(6px)}
.tcx-ss-count{font-size:15px;letter-spacing:2px;font-variant-numeric:tabular-nums}
.tcx-ss-count small{opacity:.55;font-size:12px}
.tcx-ss-stage{grid-row:3;min-height:0;position:relative;overflow:hidden;touch-action:pan-y;user-select:none}
.tcx-ss-slide{position:absolute;inset:8px 14px;margin:0;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.97);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.tcx-ss-slide.on{opacity:1;transform:none;pointer-events:auto}
.tcx-ss-slide img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.tcx-ss.is-playing .tcx-ss-slide.on img{animation:tcx-kenburns 7s ease-out both}
@keyframes tcx-kenburns{0%{transform:scale(1)}
to{transform:scale(1.07)}
}
.tcx-ss-ph{width:min(100%,420px);aspect-ratio:4/5;max-height:100%;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;color:rgba(255,255,255,.75);background:repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 1px,transparent 1px 12px),linear-gradient(160deg,#3A3034,#241E20);border:1px dashed rgba(255,255,255,.28)}
.tcx-ss-ph b{font-size:18px;letter-spacing:3px;text-transform:uppercase;color:#fff}
.tcx-ss-ph small{font-size:12.5px;opacity:.75}
.tcx-ss .tcx-ss-nav{position:absolute;top:50%;translate:0 -50%;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.14);backdrop-filter:blur(6px);z-index:2;transition:background .2s}
.tcx-ss .tcx-ss-nav:hover{background:rgba(255,255,255,.26)}
.tcx-ss .tcx-ss-nav.prev{left:10px}
.tcx-ss .tcx-ss-nav.next{right:10px}
.tcx-ss-thumbs{grid-row:4;position:relative;display:flex;gap:8px;overflow-x:auto;padding:12px 14px 16px;scrollbar-width:none;justify-content:safe center}
.tcx-ss-thumbs::-webkit-scrollbar{display:none}
.tcx-ss-thumbs button{flex:0 0 52px;height:52px;border-radius:8px;overflow:hidden;opacity:.45;outline:2px solid transparent;outline-offset:2px;transition:opacity .25s,outline-color .25s;background:#2E2629;font-size:12px}
.tcx-ss-thumbs button.on{opacity:1;outline-color:#fff}
.tcx-ss-thumbs img{width:100%;height:100%;object-fit:cover;display:block}
@keyframes tcx-fade{0%{opacity:0}
}
@media (prefers-reduced-motion:reduce){.tcx-ss,.tcx-ss-slide{animation:none;transition:none}
.tcx-ss.is-playing .tcx-ss-slide.on img{animation:none}
}
.tcx-cal{border-radius:24px;padding:22px 18px 18px;background:var(--tx-card);color:var(--tx-ink)}
.tcx-cal-plain{background:transparent;border:1px solid var(--tx-line);border-radius:0}
.tcx-cal-dark{background:rgba(255,255,255,.06);border:1px solid var(--tx-line)}
.tcx-cal-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:14px}
.tcx-cal-title{font-family:var(--tx-script);font-size:26px;color:var(--tx-accent);line-height:1.1}
.tcx-cal-month{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--tx-soft)}
.tcx-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
.tcx-cal-wd{font-size:10px;letter-spacing:1px;color:var(--tx-soft);padding-bottom:6px;border-bottom:1px solid var(--tx-line);margin-bottom:4px}
.tcx-cal-d{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;font-size:13px;font-variant-numeric:tabular-nums}
.tcx-cal-d.on b{position:relative;color:#fff;font-weight:700}
.tcx-cal-d.on svg{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px);fill:var(--tx-accent)}
.tcx-cal-foot{margin:12px 0 0;text-align:center;font-size:12px;letter-spacing:1px;color:var(--tx-soft)}
.tcx-sign{text-align:center;padding:28px 18px 24px;border:1px solid var(--tx-line);border-radius:24px;position:relative;background:var(--tx-card);color:var(--tx-ink)}
.tcx-sign:after,.tcx-sign:before{content:"";position:absolute;width:22px;height:22px;border:1px solid var(--tx-accent)}
.tcx-sign:before{top:8px;left:8px;border-right:0;border-bottom:0}
.tcx-sign:after{bottom:8px;right:8px;border-left:0;border-top:0}
.tcx-sign-kicker{font-size:12px;letter-spacing:3px;text-transform:uppercase;color:var(--tx-soft)}
.tcx-sign-svg{display:block;width:100%;height:auto;margin:4px 0 6px;overflow:visible}
.tcx-sign-text{font-family:var(--tx-script);font-size:54px;fill:var(--tx-ink);stroke:var(--tx-accent);stroke-width:.9;paint-order:stroke}
.tcx-sign-line{fill:none;stroke:var(--tx-accent);stroke-width:1;opacity:.7}
.tcx-sign-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px}
.tcx-sign-row span{display:flex;flex-direction:column;gap:2px}
.tcx-sign-row small{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--tx-soft)}
.tcx-sign-note{margin:14px 0 0;font-size:13px;line-height:1.6;color:var(--tx-soft);font-style:italic}
.tcx-bleed{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;isolation:isolate}
.tcx-bleed-bg{position:absolute;inset:-12% 0;z-index:-2}
.tcx-bleed-bg img{width:100%;height:100%;object-fit:cover;display:block}
.tcx-bleed-ov{position:absolute;inset:0;z-index:-1}
.tcx-bleed-in{position:relative;padding:64px 32px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:18px}

.tcl-ph{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;overflow:hidden;background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--tx-line) 55%,transparent) 0 1px,transparent 1px 11px),color-mix(in srgb,var(--tx-card) 82%,var(--tx-line))}
.tcl-ph,.tcl-ph-label{color:var(--tx-soft)}
.tcl-ph-label{font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--tx-card) 80%,transparent);border:1px dashed color-mix(in srgb,var(--tx-soft) 50%,transparent)}
.tct-root{--lx-screen:max(620px,min(100svh,880px))}
.tcl-gate{position:absolute;top:0;left:0;right:0;height:var(--lx-screen);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden;z-index:5}
.tcl-open{font:inherit;font-size:15px;font-weight:600;letter-spacing:1px;min-height:50px;padding:0 34px;border:0;border-radius:999px;cursor:pointer;background:var(--tx-accent);color:var(--tx-on-accent,#fff);position:relative;overflow:hidden;transition:transform .25s,box-shadow .25s;box-shadow:0 14px 30px -14px color-mix(in srgb,var(--tx-accent) 80%,transparent)}
.tcl-open:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-120%);animation:tcl-shine 3.2s ease-in-out 1s infinite}
.tcl-open:hover{transform:translateY(-2px)}
.tcl-open:disabled{cursor:default}
@keyframes tcl-shine{60%,to{transform:translateX(120%)}
}
.tcl-art{all:unset;position:relative;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.tcl-art:hover{transform:scale(1.05)}
.tcl-art:active{transform:scale(.95)}
.tcl-art:disabled{cursor:default}
.tcl-art:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:6px;border-radius:12px}
.tcl-pulse{pointer-events:none;border-radius:var(--pulse-r,50%)}
.tcl-pulse,.tcl-pulse i{position:absolute;inset:0}
.tcl-pulse i{border-radius:inherit;border:1.5px solid var(--pulse,var(--tx-gold,var(--tx-accent)));opacity:0;animation:tcl-ripple 2.6s cubic-bezier(.2,.6,.3,1) infinite}
.tcl-pulse i+i{animation-delay:1.3s}
@keyframes tcl-ripple{0%{transform:scale(1);opacity:.8}
to{transform:scale(1.55);opacity:0}
}
.tcl-art:disabled .tcl-pulse{display:none}
.tcl-hint{display:inline-flex;align-items:center;gap:8px;margin-top:18px;font-size:11.5px;font-weight:600;letter-spacing:3px;text-transform:uppercase;animation:tcl-blink 2.6s ease-in-out infinite}
.tcl-hint:before{content:"";width:16px;height:16px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 11V5.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V11h.3V9.8a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.8-2.4L4.3 15a1.5 1.5 0 0 1 2.3-1.9L9 15z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 11V5.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V11h.3V9.8a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.8-2.4L4.3 15a1.5 1.5 0 0 1 2.3-1.9L9 15z'/%3E%3C/svg%3E") center/contain no-repeat;animation:tcl-tap 1.3s ease-in-out infinite}
@keyframes tcl-blink{50%{opacity:.55}
}
@keyframes tcl-tap{50%{transform:translateY(-3px) rotate(-8deg)}
}
.is-leaving .tcl-hint{opacity:0;transition:opacity .3s;animation:none}
.tct-root:has(.tcl-gate) .tck-hint{display:none}
.tcl-music{position:absolute;top:16px;right:16px;z-index:4;width:42px;height:42px;border-radius:50%;border:1px solid color-mix(in srgb,currentColor 40%,transparent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;background:rgba(0,0,0,.22);backdrop-filter:blur(6px)}
.tcl-music.on svg{animation:tcl-spin 4s linear infinite}
@keyframes tcl-spin{to{transform:rotate(1turn)}
}
.tcl-h{text-align:center;margin:0 0 26px}
.tcl-kick{display:block;font-size:11px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:var(--tx-gold,var(--tx-accent));margin-bottom:8px}
.tcl-h h2{margin:0;font-family:var(--tx-serif);font-weight:500;font-size:32px;line-height:1.15;color:var(--tx-ink)}
.tcl-invite{text-align:center}
.tcl-inv-k{margin:0;font-size:12px;letter-spacing:4px;text-transform:uppercase;color:var(--tx-soft)}
.tcl-guest{margin:12px 0 18px;font-family:var(--tx-script);font-size:36px;line-height:1.25;color:var(--tx-accent)}
.tcl-guest span{padding:0 10px 4px;border-bottom:1.5px solid color-mix(in srgb,var(--tx-accent) 60%,transparent)}
.tcl-inv-t{margin:0 auto;max-width:340px;font-size:15px;line-height:1.75;color:var(--tx-ink)}
.tcl-fam{display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:center}
.tcl-fam-side{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--tx-ink)}
.tcl-fam-label{font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--tx-accent);margin-bottom:6px}
.tcl-fam-side b{font-weight:600}
.tcl-fam-side small{margin-top:6px;font-size:12.5px;line-height:1.5;color:var(--tx-soft)}
.tcl-couple{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:34px}
.tcl-person{margin:0;text-align:center}
.tcl-pp{aspect-ratio:3/4;border-radius:var(--tx-radius,16px)}
.tcl-person figcaption{margin-top:12px;display:flex;flex-direction:column;gap:4px}
.tcl-role{font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--tx-soft)}
.tcl-pname{font-family:var(--tx-serif);font-size:21px;font-weight:500;line-height:1.25;color:var(--tx-ink)}
.tcl-amp{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--tx-script);font-size:24px;color:var(--tx-on-accent,#fff);background:var(--tx-accent);box-shadow:0 0 0 5px var(--tx-bg,#fff)}
.tcl-cers{display:grid;gap:16px}
.tcl-cer{position:relative;text-align:center;padding:26px 18px 22px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:var(--tx-radius,16px)}
.tcl-cer h3{margin:0;font-family:var(--tx-serif);font-weight:500;font-size:24px;color:var(--tx-accent)}
.tcl-cer-time{margin:8px 0 10px;font-size:13px;font-weight:600;letter-spacing:3px;color:var(--tx-soft)}
.tcl-cer-date{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;color:var(--tx-ink)}
.tcl-cer-date span{font-size:13px;padding:6px 0;border-block:1px solid var(--tx-line)}
.tcl-cer-date b{font-family:var(--tx-serif);font-size:52px;font-weight:500;line-height:1;color:var(--tx-accent)}
.tcl-cer-lunar{margin:10px 0 0;font-size:12.5px;font-style:italic;color:var(--tx-soft)}
.tcl-cer-venue{margin:12px 0 0;display:flex;flex-direction:column;gap:2px;font-size:13.5px;color:var(--tx-ink)}
.tcl-cer-venue span{font-size:12.5px;color:var(--tx-soft)}
.tcl-cal{max-width:360px;margin:0 auto;padding:22px 18px;background:var(--tx-card);border-radius:var(--tx-radius,16px);border:1px solid var(--tx-line)}
.tcl-cal-head{display:flex;align-items:baseline;justify-content:center;gap:10px;margin-bottom:14px}
.tcl-cal-head b{font-family:var(--tx-serif);font-size:28px;font-weight:500;color:var(--tx-ink)}
.tcl-cal-head span{font-size:13px;letter-spacing:3px;color:var(--tx-soft)}
.tcl-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px 0;text-align:center}
.tcl-cal-wd{font-size:10.5px;font-weight:700;letter-spacing:1px;color:var(--tx-soft);padding-bottom:6px}
.tcl-cal-d{position:relative;font-size:14px;line-height:36px;color:var(--tx-ink);font-variant-numeric:tabular-nums}
.tcl-cal-d.on{color:var(--tx-accent);font-weight:700}
.tcl-ring{position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%) rotate(-8deg);fill:none;stroke:var(--tx-accent);stroke-width:1.6;stroke-linecap:round;pointer-events:none}
.tcl-cd{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;margin-top:22px}
.tcl-cd>div{padding:14px 0 10px;border-radius:var(--tx-radius,14px);background:var(--tx-card);border:1px solid var(--tx-line)}
.tcl-cd b{display:block;font-family:var(--tx-serif);font-size:30px;font-weight:500;line-height:1.1;color:var(--tx-accent);font-variant-numeric:tabular-nums}
.tcl-cd span{font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:var(--tx-soft)}
.tcl-al-it{margin:0;position:relative;overflow:hidden;border-radius:calc(var(--tx-radius, 14px) - 4px)}
.tcl-al-it>button{all:unset;position:relative;cursor:zoom-in}
.tcl-al-it img,.tcl-al-it>button{display:block;width:100%;height:100%}
.tcl-al-it img{object-fit:cover;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.tcl-al-it:hover img{transform:scale(1.05)}
.tcl-al-it .tcl-ph{position:absolute;inset:0}
.tcl-al-grid3 .tcl-al-track{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-flow:dense;gap:6px}
.tcl-al-grid3 .tcl-al-it{aspect-ratio:1}
.tcl-al-grid3 .tcl-al-it:nth-child(12n+1),.tcl-al-grid3 .tcl-al-it:nth-child(12n+8){grid-column:span 2;grid-row:span 2;aspect-ratio:auto}
.tcl-al-stagger .tcl-al-track{column-count:2;column-gap:12px}
.tcl-al-stagger .tcl-al-it{break-inside:avoid;margin-bottom:12px;aspect-ratio:3/4}
.tcl-al-stagger .tcl-al-it:nth-child(3n+2){aspect-ratio:4/5}
.tcl-al-stagger .tcl-al-it:nth-child(3n){aspect-ratio:1}
.tcl-al-stagger .tcl-al-it:first-child{margin-top:0}
.tcl-al-film .tcl-al-track,.tcl-al-slides .tcl-al-track,.tcl-al-swipe .tcl-al-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.tcl-al-film .tcl-al-track::-webkit-scrollbar,.tcl-al-slides .tcl-al-track::-webkit-scrollbar,.tcl-al-swipe .tcl-al-track::-webkit-scrollbar{display:none}
.tcl-al-slides .tcl-al-it{flex:0 0 100%;aspect-ratio:4/5;scroll-snap-align:start;border-radius:0}
.tcl-al-nav{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:14px;font-size:12px;letter-spacing:3px;color:var(--tx-soft);font-variant-numeric:tabular-nums}
.tcl-al-nav button{font:inherit;font-size:20px;width:40px;height:40px;border-radius:50%;border:1px solid var(--tx-line);background:var(--tx-card);color:var(--tx-ink);cursor:pointer}
.tcl-al-nav button:disabled{opacity:.35;cursor:default}
.tcl-al-swipe .tcl-al-track{gap:12px;padding:0 22px 6px;margin:0 -22px;scroll-padding:0 22px}
.tcl-al-swipe .tcl-al-it{flex:0 0 72%;aspect-ratio:3/4;scroll-snap-align:start}
.tcl-al-film{background:#121010;padding:22px 0;position:relative;margin:0 -22px}
.tcl-al-film:after,.tcl-al-film:before{content:"";position:absolute;left:0;right:0;height:9px;background:repeating-linear-gradient(90deg,transparent 0 6px,#E9E1D3 6px 16px,transparent 16px 22px);opacity:.8}
.tcl-al-film:before{top:6px}
.tcl-al-film:after{bottom:6px}
.tcl-al-film .tcl-al-track{gap:8px;padding:0 22px;scroll-padding:0 22px}
.tcl-al-film .tcl-al-it{flex:0 0 64%;aspect-ratio:4/3;scroll-snap-align:start;border-radius:2px}
.tcl-al-film .tcl-ph{background:#2A2522;color:#CFC6B8}
.tcl-al-film .tcl-ph-label{background:#1A1715;color:#CFC6B8;border-color:#5A524A}
.tcl-venue{text-align:center}
.tcl-venue h3{margin:0;font-family:var(--tx-serif);font-size:25px;font-weight:500;color:var(--tx-ink)}
.tcl-venue p{margin:6px 0 0;font-size:14px;color:var(--tx-soft);line-height:1.55}
.tcl-venue-when{font-size:12.5px!important;letter-spacing:1px}
.tcl-map{height:220px;margin-top:18px;border-radius:var(--tx-radius,16px);border:1px solid var(--tx-line)}
.tcl-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.tcl-btn{font:inherit;font-size:14.5px;font-weight:600;min-height:48px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid var(--tx-accent);border-radius:var(--tx-radius,14px);background:var(--tx-accent);color:var(--tx-on-accent,#fff)!important;text-decoration:none;cursor:pointer;transition:transform .2s,filter .2s,background .2s}
.tcl-btn:hover{transform:translateY(-2px);filter:brightness(1.06)}
.tcl-btn:active{transform:scale(.98)}
.tcl-btn:disabled{opacity:.6;cursor:default}
.tcl-ghost{background:transparent;color:var(--tx-accent)!important}
.tct-root .tcl-al-nav button:focus-visible,.tct-root .tcl-btn:focus-visible,.tct-root .tcl-form :focus-visible,.tct-root .tcl-music:focus-visible,.tct-root .tcl-open:focus-visible,.tct-root .tcl-tabs button:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:3px}
.tcl-prog{list-style:none;margin:0;padding:0;position:relative;display:grid;gap:18px}
.tcl-prog:before{content:"";position:absolute;left:84px;top:10px;bottom:10px;width:1px;background:var(--tx-line)}
.tcl-prog li{display:grid;grid-template-columns:58px 52px 1fr;align-items:center;gap:0}
.tcl-prog time{font-family:var(--tx-serif);font-size:19px;font-weight:600;color:var(--tx-accent);font-variant-numeric:tabular-nums}
.tcl-prog i{position:relative;justify-self:center;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--tx-card);color:var(--tx-accent);border:1px solid var(--tx-line)}
.tcl-prog b{display:block;font-size:15px;font-weight:600;color:var(--tx-ink)}
.tcl-prog span{font-size:12.5px;color:var(--tx-soft);line-height:1.5}
.tcl-dress{text-align:center}
.tcl-swatches{display:flex;justify-content:center;flex-wrap:wrap;gap:14px}
.tcl-swatches span{display:flex;flex-direction:column;align-items:center;gap:6px}
.tcl-swatches i{width:48px;height:48px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08),0 8px 16px -10px rgba(0,0,0,.5)}
.tcl-swatches small{font-size:11px;color:var(--tx-soft)}
.tcl-dress p{margin:16px auto 0;max-width:320px;font-size:13.5px;line-height:1.6;color:var(--tx-soft)}
.tcl-form{gap:12px;text-align:left;position:relative}
.tcl-form,.tcl-form label{display:flex;flex-direction:column}
.tcl-form label{gap:6px;font-size:12.5px;font-weight:600;letter-spacing:.3px;color:var(--tx-ink)}
.tcl-form input,.tcl-form select,.tcl-form textarea{font:inherit;font-size:15px;font-weight:400;color:var(--tx-ink);background:var(--tx-card);border:1px solid var(--tx-line);border-radius:calc(var(--tx-radius, 14px) - 4px);padding:11px 14px;min-height:46px;width:100%;transition:border-color .2s}
.tcl-form textarea{resize:vertical}
.tcl-form input:focus,.tcl-form select:focus,.tcl-form textarea:focus{outline:none;border-color:var(--tx-accent)}
.tcl-row,.tcl-two{gap:10px}
.tcl-choice,.tcl-row,.tcl-two{display:grid;grid-template-columns:1fr 1fr}
.tcl-choice{gap:8px}
.tcl-choice button,.tcl-seats button{font:inherit;font-size:13.5px;font-weight:600;min-height:44px;border-radius:calc(var(--tx-radius, 14px) - 4px);border:1px solid var(--tx-line);background:var(--tx-card);color:var(--tx-ink);cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.tcl-choice button.on,.tcl-seats button.on{background:var(--tx-accent);border-color:var(--tx-accent);color:var(--tx-on-accent,#fff)}
.tcl-seats{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:600;color:var(--tx-ink)}
.tcl-seats div{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.tcl-submit{width:100%;margin-top:4px}
.tcl-msg{margin:0;min-height:18px;text-align:center;font-size:13px;font-weight:600;color:var(--tx-accent)}
.tcl-err{color:#C0392B}
.tcl-note{margin:0;text-align:center;font-size:12.5px;color:var(--tx-soft)}
.tcl-done{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:18px 6px;color:var(--tx-accent);animation:tcl-pop .5s cubic-bezier(.2,.7,.2,1) both}
.tcl-done p{margin:0;font-size:15.5px;line-height:1.6;font-weight:600;color:var(--tx-ink)}
.tcl-stub{font-size:12px;letter-spacing:3px;text-transform:uppercase;padding:8px 16px;border:1.5px dashed;border-radius:6px}
.tcl-pop{animation:tcl-pop .45s cubic-bezier(.2,.7,.2,1) both}
@keyframes tcl-pop{0%{opacity:0;transform:translateY(16px) scale(.98)}
}
.tcl-sheet-open{width:100%}
.tcl-sheet{position:sticky;bottom:0;height:0;z-index:60;pointer-events:none}
.tcl-sheet-bg{all:unset;height:100vh;background:rgba(20,16,14,.45);opacity:0;transition:opacity .35s}
.tcl-sheet-bg,.tcl-sheet-in{position:absolute;left:0;right:0;bottom:0}
.tcl-sheet-in{max-height:min(86svh,700px);overflow:auto;overscroll-behavior:contain;padding:14px 22px calc(26px + env(safe-area-inset-bottom, 0px));background:var(--tx-bg,#fff);border-radius:26px 26px 0 0;transform:translateY(104%);transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 -20px 40px -20px rgba(0,0,0,.35)}
.tcl-sheet.is-open{pointer-events:auto}
.tcl-sheet.is-open .tcl-sheet-bg{opacity:1}
.tcl-sheet.is-open .tcl-sheet-in{transform:none}
.tcl-sheet-grip{display:block;width:44px;height:4px;border-radius:4px;background:var(--tx-line);margin:0 auto 12px}
.tcl-sheet-x{all:unset;position:absolute;top:12px;right:16px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;cursor:pointer;color:var(--tx-soft)}
.tcl-sheet h3{margin:4px 0 14px;text-align:center;font-family:var(--tx-serif);font-weight:500;font-size:24px;color:var(--tx-ink)}
.tcl-book{display:flex;flex-direction:column;gap:14px}
.tcl-wishes{list-style:none;margin:0;padding:4px;display:grid;gap:10px;max-height:360px;overflow-y:auto;scrollbar-width:thin}
.tcl-wishes-frame{position:relative;min-width:0}
.tcl-wishes li{padding:14px 16px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:calc(var(--tx-radius, 14px) - 2px);overflow-wrap:anywhere}
.tcl-wishes p{margin:0 0 6px;font-size:14.5px;line-height:1.6;color:var(--tx-ink)}
.tcl-wishes b{font-size:12.5px;color:var(--tx-accent)}
.tcl-wishes-pushing[data-pushing=true]{overflow:hidden}
.tcl-wishes-pushing[data-pushing=true] li{animation:tcl-wish-bubble-follow .82s cubic-bezier(.2,.7,.2,1) both}
.tcl-wishes-pushing[data-pushing=true] li:first-child{animation-name:tcl-wish-bubble-out}
.tcl-wish-stack-hearts{position:absolute;z-index:2;top:5px;right:12px;width:34px;height:58px;pointer-events:none}
.tcl-wish-stack-hearts i{position:absolute;bottom:0;color:#ad6e95;font-size:15px;font-style:normal;opacity:0;animation:tcl-wish-heart-fly 1.45s ease-out both}
.tcl-wish-stack-hearts i:first-child{right:15px;animation-delay:.08s}
.tcl-wish-stack-hearts i:nth-child(2){right:3px;color:#c38aab;font-size:12px;animation-delay:.28s}
.tcl-wish-stack-hearts i:nth-child(3){right:24px;font-size:10px;animation-delay:.42s}
@keyframes tcl-wish-bubble-out{0%{opacity:1;translate:0 0}
68%{opacity:.45}
to{opacity:0;translate:0 -115%}
}
@keyframes tcl-wish-bubble-follow{0%{translate:0 0}
to{translate:0 -100%}
}
@keyframes tcl-wish-heart-fly{0%{opacity:0;transform:translateY(10px) scale(.65) rotate(-12deg)}
22%{opacity:1}
to{opacity:0;transform:translateY(-42px) scale(1.12) rotate(14deg)}
}
.tcl-empty{margin:0;text-align:center;font-size:13.5px;color:var(--tx-soft)}
.tcl-write{align-self:center;padding:0 28px}
@media(prefers-reduced-motion:reduce){.tcl-wish-stack-hearts i,.tcl-wishes-pushing li{animation:none}
.tcl-wish-stack-hearts i{opacity:.65}
}
.tcl-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--tx-line) 70%,transparent);max-width:300px;margin:0 auto 18px}
.tcl-tabs button{font:inherit;font-size:13.5px;font-weight:600;min-height:40px;border:0;border-radius:999px;background:transparent;color:var(--tx-soft);cursor:pointer;transition:background .25s,color .25s}
.tcl-tabs button.on{background:var(--tx-accent);color:var(--tx-on-accent,#fff);box-shadow:0 6px 14px -8px var(--tx-accent)}
.tcl-gift-card{display:flex;flex-direction:column;align-items:center;gap:14px;padding:24px 20px;background:var(--tx-card);border:1px solid var(--tx-line);border-radius:var(--tx-radius,16px);animation:tcl-pop .45s cubic-bezier(.2,.7,.2,1) both}
.tcl-qr{background:#fff;padding:10px;border-radius:12px;line-height:0;box-shadow:0 0 0 1px var(--tx-line)}
.tcl-gift-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0;width:100%;max-width:290px;font-size:13.5px}
.tcl-gift-card dt{color:var(--tx-soft)}
.tcl-gift-card dd{margin:0;text-align:right;font-weight:600;color:var(--tx-ink);overflow-wrap:anywhere}
.tcl-acc{font-variant-numeric:tabular-nums;letter-spacing:1px}
.tcl-copy{width:100%;max-width:290px}
.tcl-story{list-style:none;margin:0;padding:0;display:grid;gap:22px}
.tcl-story li{display:grid;grid-template-columns:120px 1fr;gap:16px;align-items:center}
.tcl-story li:nth-child(2n){grid-template-columns:1fr 120px}
.tcl-story li:nth-child(2n) .tcl-story-ph{order:2}
.tcl-story-ph{aspect-ratio:3/4;border-radius:var(--tx-radius,14px)}
.tcl-story-y{font-family:var(--tx-serif);font-size:28px;font-weight:600;color:var(--tx-accent)}
.tcl-story b{display:block;font-size:15px;color:var(--tx-ink);margin:2px 0 4px}
.tcl-story p{margin:0;font-size:13.5px;line-height:1.6;color:var(--tx-soft)}
.tcl-fin{position:relative;min-height:max(640px,min(100svh,820px));display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.tcl-fin-ph{justify-content:flex-start;padding-top:18%}
.tcl-fin-ov,.tcl-fin-ph{position:absolute;inset:0}
.tcl-fin-ov{background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.7))}
.tcl-fin-in{position:relative;z-index:1;padding:0 26px 96px;text-align:center;color:#fff}
@media (prefers-reduced-motion:reduce){.tcl-hint,.tcl-hint:before,.tcl-music.on svg,.tcl-open:after,.tcl-pulse i{animation:none}
.tcl-pulse i{opacity:.5}
.tcl-sheet-bg,.tcl-sheet-in{transition:none}
.tcl-done,.tcl-gift-card,.tcl-pop{animation:none}
}
@media (max-width:370px){.tcl-cd b{font-size:24px}
.tcl-story li,.tcl-story li:nth-child(2n){grid-template-columns:96px 1fr}
.tcl-story li:nth-child(2n) .tcl-story-ph{order:0}
}
.tcl-af-it{margin:0;position:relative}
.tcl-af-it>button{all:unset;display:block;width:100%;height:100%;cursor:zoom-in}
.tcl-af-it>button:focus-visible{outline:2px solid var(--tx-gold,var(--tx-accent));outline-offset:3px}
.tcl-af-ph{width:100%;height:100%}

.tcc-root{--tx-ink:#332620;--tx-accent:#a52d35;--tx-soft:#76665d;--tx-card:#fbf5e9;--tx-line:#d9c8b7;--tx-script:var(--f-vibes),cursive;--tx-serif:var(--f-playfair),serif;--tx-on-accent:#fff8ef;--tx-radius:3px;--tx-bg:#f1e7d5;--tx-gold:#a52d35;position:relative;isolation:isolate;overflow:clip;width:100%;max-width:480px;margin:0 auto;display:flex;flex-direction:column;color:var(--tx-ink);font-family:var(--f-inter),sans-serif;background-color:#f1e7d5;background-image:radial-gradient(ellipse at 14% 12%,rgba(255,255,255,.62),transparent 40%),repeating-linear-gradient(0deg,rgba(89,57,38,.018) 0 1px,transparent 1px 5px)}
.tcc-root .tcl-h{margin:0 0 25px;text-align:left}
.tcc-root .tcl-kick{display:block;margin-bottom:9px;color:#a52d35;font-size:9px;font-weight:600;letter-spacing:2px}
.tcc-root .tcl-h h2{margin:0;color:#382821;font-family:var(--f-playfair),serif;font-size:clamp(29px,8vw,38px);font-weight:500;line-height:1.08}
.tcc-gate{--lx-screen:max(650px,100svh,100dvh);gap:18px;padding:38px 30px;color:#332620;background-color:#f1e7d5;background-image:radial-gradient(ellipse at 50% 42%,#fffaf0,#e8d8c3 88%)}
.tcc-gate:before{content:"";position:absolute;inset:17px;border:1px solid rgba(165,45,53,.62);pointer-events:none}
.tcc-gateIssue{position:relative;margin:auto 0 0;color:#a52d35;font-size:9px;font-weight:600;letter-spacing:2.4px}
.tcc-gatePhoto{position:relative;width:min(70vw,270px);aspect-ratio:3/4.2;border:7px solid #fffaf0;box-shadow:0 18px 44px rgba(62,39,28,.2);transform:rotate(-2deg)}
.tcc-gatePhotoImage{width:100%;height:100%;background:linear-gradient(150deg,#d9c3ad,#90756b)}
.tcc-gatePhotoImage img{filter:saturate(.82) sepia(.08)}
.tcc-gateNames{margin:0;color:#382821;font-family:var(--f-vibes),cursive;font-size:clamp(34px,9vw,45px);line-height:1.1;text-align:center}
.tcc-gateNames i{color:#a52d35;font-size:.65em;font-style:normal}
.tcc-gateDate{margin:0;color:#76665d;font-size:9px;letter-spacing:2px}
.tcc-openButton{position:relative;min-height:46px;margin:8px 0 auto;padding:0 25px;border:1px solid #a52d35;background:#a52d35;color:#fff8ef;font-size:10px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;box-shadow:0 7px 18px rgba(93,32,33,.15)}
.tcc-gate .tcl-pulse{border-radius:50%}
.tcc-cover{position:relative;isolation:isolate;display:flex;min-height:max(720px,100svh);flex-direction:column;justify-content:space-between;overflow:hidden;padding:27px 25px 24px;color:#fffaf1;background:#54423b}
.tcc-coverPhoto{position:absolute;z-index:-2;inset:5% 5% 6%;overflow:hidden;border:7px solid #fffaf1;background:linear-gradient(145deg,#cdb9a5,#756158 60%,#40302b);transform:rotate(-1deg)}
.tcc-coverPhoto img{filter:saturate(.78) sepia(.12)}
.tcc-coverShade{position:absolute;z-index:-1;inset:0;background:linear-gradient(180deg,rgba(31,20,17,.32),transparent 30%,rgba(30,20,17,.04) 47%,rgba(31,20,17,.76))}
.tcc-coverMast{display:flex;justify-content:space-between;gap:10px;padding-bottom:11px;border-bottom:1px solid rgba(255,250,241,.7);font-size:9px;font-weight:600;letter-spacing:2.1px;text-shadow:0 2px 12px rgba(0,0,0,.45)}
.tcc-coverMast span:last-child{font-size:7px;font-weight:400;letter-spacing:1.4px;text-align:right}
.tcc-coverKicker{margin:auto 0 12px;font-size:8px;letter-spacing:2px;text-shadow:0 2px 12px rgba(0,0,0,.65)}
.tcc-coverNames{margin:0 0 46px}
.tcc-coverNames h1{display:flex;flex-direction:column;align-items:flex-start;margin:0;font-family:var(--f-vibes),cursive;font-size:clamp(64px,17vw,88px);font-weight:400;line-height:.8;letter-spacing:-1px;text-shadow:0 3px 24px rgba(20,12,10,.62)}
.tcc-coverNames h1 i{align-self:center;margin:3px 0;color:#f0d2bd;font-size:.48em;font-style:normal}
.tcc-coverNames p{max-width:310px;margin:18px 0 0;font-family:var(--f-playfair),serif;font-size:16px;font-style:italic;line-height:1.35;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.tcc-coverFoot{position:absolute;right:25px;bottom:24px;left:25px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:8px;letter-spacing:1.8px;text-shadow:0 2px 12px rgba(0,0,0,.65)}
.tcc-coverFoot a{display:flex;align-items:center;gap:9px;color:inherit;text-decoration:none}
.tcc-coverFoot b{display:grid;width:27px;height:27px;place-items:center;border:1px solid rgba(255,250,241,.8);border-radius:50%;font-size:13px}
.tcc-page{position:relative;padding:43px 25px 52px;border-bottom:1px solid #dccbbb;background-color:rgba(249,243,232,.77);background-image:repeating-linear-gradient(0deg,rgba(89,57,38,.016) 0 1px,transparent 1px 5px)}
.tcc-folio{display:flex;justify-content:space-between;gap:12px;margin:0 0 32px;padding-bottom:10px;border-bottom:1px solid #c6ad9b;color:#8a7669;font-size:7px;letter-spacing:1.7px}
.tcc-folio span:last-child{text-align:right}
.tcc-sectionTitle{margin-bottom:24px!important}
.tcc-openingLetter{padding-top:38px}
.tcc-letterGrid{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);align-items:start;gap:18px}
.tcc-portrait{position:relative;margin:0;padding:6px;background:#fffaf1;box-shadow:0 12px 25px rgba(60,39,28,.14);transform:rotate(-2deg)}
.tcc-portraitPhoto{position:relative;aspect-ratio:4/5.3;overflow:hidden;background:linear-gradient(150deg,#d9c5b2,#867066)}
.tcc-portraitPhoto img{filter:saturate(.82) sepia(.08)}
.tcc-portrait figcaption{padding:8px 2px 2px;color:#8a7669;font-size:6px;letter-spacing:1px}
.tcc-letterCopy{position:relative;padding:6px 0 0;color:#59463d;font-family:var(--f-playfair),serif;font-size:14px;line-height:1.82}
.tcc-letterCopy p{margin:9px 0 0}
.tcc-dropCap{float:left;margin:-5px 6px 0 0;color:#a52d35;font-family:var(--f-vibes),cursive;font-size:62px;line-height:.9}
.tcc-eyebrow{display:block;color:#a52d35;font-family:var(--f-inter),sans-serif;font-size:7px;font-weight:600;letter-spacing:1.5px}
.tcc-signatureLine{margin-top:14px!important;color:#a52d35;font-size:12px;font-style:italic}
.tcc-pullQuote{position:relative;max-width:330px;margin:44px auto 4px;padding:18px 20px 10px 43px;border-top:1px solid #bd9e8d;border-bottom:1px solid #bd9e8d;color:#633d38;font-family:var(--f-playfair),serif;font-size:21px;font-style:italic;line-height:1.3;transform:rotate(-1deg)}
.tcc-pullQuote>span{position:absolute;top:-2px;left:9px;color:#a52d35;font-family:Georgia,serif;font-size:58px;line-height:1}
.tcc-pullQuote p{margin:0}
.tcc-familiesPage{background:#f5ecdf}
.tcc-familiesPage .tcl-fam{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:26px}
.tcc-familiesPage .tcl-fam-side{padding:15px 11px;border:0;border-top:1px solid #b9917e;border-bottom:1px solid #d2bbaa;border-radius:0;background:transparent;text-align:left}
.tcc-familiesPage .tcl-fam-label{color:#a52d35;font-size:7px;letter-spacing:1.5px;text-transform:uppercase}
.tcc-familiesPage .tcl-fam-side b{display:block;color:#382821;font-family:var(--f-playfair),serif;font-size:14px;font-weight:500;line-height:1.5}
.tcc-familiesPage .tcl-fam-side small{display:block;margin-top:8px;color:#76665d;font-size:9px;line-height:1.5}
.tcc-familiesPage .tcl-couple{max-width:320px;margin:0 auto;gap:22px}
.tcc-familiesPage .tcl-pp{aspect-ratio:4/5;border:5px solid #fffaf1;border-radius:0;box-shadow:0 9px 22px rgba(60,39,28,.12)}
.tcc-familiesPage .tcl-pname{color:#382821;font-family:var(--f-playfair),serif;font-size:15px;font-weight:500}
.tcc-familiesPage .tcl-role{color:#a52d35;font-size:7px;letter-spacing:1.4px;text-transform:uppercase}
.tcc-familiesPage .tcl-amp{width:28px;height:28px;border:1px solid #a52d35;border-radius:50%;background:#f5ecdf;color:#a52d35;font-family:var(--f-playfair),serif}
.tcc-guestLine{margin:23px 0 0;color:#76665d;font-family:var(--f-playfair),serif;font-size:13px;font-style:italic;text-align:center}
.tcc-guestLine b{color:#a52d35;font-weight:500}
.tcc-storyPage{background:#eee1d0}
.tcc-storyList{margin:0;padding:0;list-style:none;border-top:1px solid #c9ad99}
.tcc-storyItem{display:grid;grid-template-columns:42px 1fr;gap:14px;padding:20px 0;border-bottom:1px solid #c9ad99}
.tcc-storyNo{color:#a52d35;font-family:var(--f-playfair),serif;font-size:19px;font-style:italic}
.tcc-storyYear{color:#a52d35;font-size:8px;letter-spacing:1.8px}
.tcc-storyItem h3{margin:6px 0;color:#392920;font-family:var(--f-playfair),serif;font-size:23px;font-weight:400;line-height:1.1}
.tcc-storyItem p{margin:0;color:#725f54;font-size:11px;line-height:1.7}
.tcc-photoInterlude{min-height:500px!important}
.tcc-photoInterlude .tcx-bleed-bg img{filter:saturate(.78) sepia(.08)}
.tcc-photoInterlude .tcx-bleed-in p{max-width:340px;margin:16px 0;font-family:var(--f-playfair),serif;font-size:clamp(27px,8vw,38px);font-style:italic;line-height:1.2}
.tcc-interludeLabel{font-size:7px;letter-spacing:2.4px}
.tcc-interludeNames{font-family:var(--f-vibes),cursive;font-size:24px}
.tcc-albumPage{background:#f5ecdf}
.tcc-album{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:row;gap:13px;align-items:start}
.tcc-album .tcl-af-it{position:relative;display:block;width:100%;height:auto;min-width:0;min-height:0;margin:0;overflow:hidden;border:6px solid #fffaf1;border-radius:0;background:#e0d2c0;box-shadow:0 8px 20px rgba(57,38,28,.13);aspect-ratio:4/5}
.tcc-album .tcl-af-it:before{content:"";position:absolute;z-index:2;inset:0;border:1px solid rgba(139,83,65,.22);pointer-events:none}
.tcc-album .tcl-af-it>button{position:absolute;inset:0;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden}
.tcc-album .tcl-af-it img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.84) sepia(.06)}
.tcc-album .tcl-af-it .tcl-ph{position:absolute;inset:0;width:100%;height:100%;min-width:0;min-height:0}
.tcc-album .tcl-af-it figcaption{position:absolute;z-index:3;right:0;bottom:0;left:0;padding:9px 7px 4px;background:linear-gradient(transparent,rgba(37,24,21,.68));color:#fff8ef;font-size:7px;letter-spacing:1.2px}
.tcc-album .tcl-af-it:hover img{filter:saturate(1)}
.tcc-frame0{grid-column:1/span 2;aspect-ratio:4/5!important}
.tcc-frame1{grid-column:1;aspect-ratio:3/4!important}
.tcc-frame2{grid-column:2;margin-top:32px!important;aspect-ratio:3/4!important}
.tcc-frame3{grid-column:1/span 2;aspect-ratio:16/10!important}
.tcc-frame4,.tcc-frame5,.tcc-frameMore{aspect-ratio:4/5!important}
.tcc-albumNote{margin:15px 0 0;color:#8a7669;font-family:var(--f-playfair),serif;font-size:12px;font-style:italic;text-align:center}
.tcc-celebration{background:#f1e7d5}
.tcc-ceremonies{grid-template-columns:1fr 1fr;gap:10px}
.tcc-ceremonies .tcl-cer{padding:17px 12px;border:1px solid #d3b8a5;border-radius:2px;background:#fffaf1}
.tcc-ceremonies .tcl-cer h3{color:#382821;font-family:var(--f-playfair),serif;font-size:20px;font-weight:400}
.tcc-ceremonies .tcl-cer-time{color:#a52d35;font-size:9px;letter-spacing:1px}
.tcc-ceremonies .tcl-cer-date b{color:#a52d35;font-family:var(--f-playfair),serif;font-size:36px;font-weight:400}
.tcc-ceremonies .tcl-cer-date span{border-color:#d9c8b7;color:#76665d;font-size:9px}
.tcc-countdown{gap:8px;margin:20px 0}
.tcc-countdown>div{padding:12px 4px;border:1px solid #d8c5b3;border-radius:2px;background:#fffaf1}
.tcc-countdown b{color:#a52d35;font-family:var(--f-playfair),serif;font-size:25px;font-weight:400}
.tcc-countdown span{color:#76665d;font-size:7px;letter-spacing:1px}
.tcc-calendar{margin-top:22px;padding:18px;border:1px solid #d5bcaa;border-radius:2px;background:#fffaf1}
.tcc-calendar .tcl-cal-head b{color:#382821;font-family:var(--f-playfair),serif;font-size:23px;font-weight:400}
.tcc-calendar .tcl-cal-d.on{border-radius:50%;background:#a52d35;color:#fff8ef}
.tcc-calendarMark{position:absolute;z-index:1;top:50%;left:50%;color:#fff8ef;font-size:16px;line-height:1;transform:translate(-50%,-52%)}
.tcc-dressCode{margin-top:22px;padding:16px 0;border-top:1px solid #cfb5a2;border-bottom:1px solid #cfb5a2}
.tcc-dressCode .tcl-dress p{color:#76665d;font-size:10px}
.tcc-dressCode .tcl-swatches i{width:32px;height:32px;border:1px solid rgba(55,36,28,.15)}
.tcc-venue{margin-top:22px;padding:16px;border:1px solid #d2b7a4;border-radius:2px;background:#fffaf1}
.tcc-venue h3{color:#382821;font-family:var(--f-playfair),serif;font-size:23px;font-weight:400}
.tcc-venue p{color:#76665d}
.tcc-venue .tcl-map{height:180px;border:1px solid #d9c8b7;border-radius:2px}
.tcc-venue .tcl-btn{min-height:44px;border-radius:2px;background:#a52d35;color:#fff8ef!important}
.tcc-programPage{background:#eee1d0}
.tcc-program{margin-top:8px}
.tcc-program li{grid-template-columns:46px 34px 1fr;gap:8px;padding:11px 0;border-color:#d4bba8}
.tcc-program time{color:#a52d35;font-family:var(--f-playfair),serif;font-size:12px}
.tcc-program i{border:1px solid #c99b87;background:#f8efe3;color:#a52d35}
.tcc-program b{color:#382821;font-family:var(--f-playfair),serif;font-size:17px;font-weight:500}
.tcc-program span{color:#76665d;font-size:10px}
.tcc-giftPage,.tcc-rsvpPage,.tcc-wishesPage{background:#fbf5e9}
.tcc-sectionNote{margin:-8px 0 20px;color:#76665d;font-family:var(--f-playfair),serif;font-size:13px;font-style:italic}
.tcc-formCard,.tcc-giftBox,.tcc-guestbook{padding:17px;border:1px solid #d8c4b2;background:#fffaf1}
.tcc-formCard .tcl-form{gap:15px}
.tcc-formCard .tcl-form label{color:#76665d;font-size:11px}
.tcc-formCard .tcl-form input,.tcc-formCard .tcl-form textarea{min-height:46px;border-color:#c8b1a0;border-radius:0;background:#fffdf9;color:#332620}
.tcc-formCard .tcl-choice button{min-height:46px;border:1px solid #d2b8a6;border-radius:2px;background:#fbf5e9;color:#4a3930}
.tcc-formCard .tcl-choice button.on{border-color:#a52d35;background:#a52d35;color:#fff8ef}
.tcc-formCard .tcl-btn,.tcc-guestbook .tcl-btn{min-height:48px;border-radius:2px;background:#a52d35;color:#fff8ef}
.tcc-giftBox .tcl-gift-card,.tcc-guestbook .tcl-wish{border-color:#d8c4b2;background:#fffdf9}
.tcc-giftBox .tcl-gift-card{border-radius:2px}
.tcc-giftBox .tcl-tabs button.on{background:#a52d35;color:#fff8ef}
.tcc-finale{min-height:max(650px,100svh)!important}
.tcc-finale .tcl-fin-ph img{filter:saturate(.76) sepia(.12)}
.tcc-finale .tcl-fin-ov{background:linear-gradient(180deg,rgba(33,20,17,.06) 20%,rgba(33,20,17,.82))}
.tcc-finaleEyebrow{color:#f7e9d8;font-size:7px;letter-spacing:2px}
.tcc-finaleNames{display:flex;flex-direction:column;align-items:center;gap:2px;margin:13px 0;color:#fffaf1;font-family:var(--f-vibes),cursive;font-size:clamp(42px,12vw,58px);font-weight:400;line-height:1}
.tcc-finaleNames i{color:#f0c6b4;font-family:var(--f-playfair),serif;font-size:20px;font-style:italic}
.tcc-finaleDate{display:inline-block;padding:7px 17px;border:1px solid rgba(255,250,241,.58);color:#fffaf1;font-size:8px;letter-spacing:2px}
.tcc-finaleThanks{max-width:270px;margin:14px auto;color:#f7e9d8;font-family:var(--f-playfair),serif;font-size:13px;font-style:italic}
.tcc-finale .tcx-sign{margin:18px auto 0;padding:10px;border:0;border-top:1px solid rgba(255,250,241,.45);border-bottom:1px solid rgba(255,250,241,.45);border-radius:0;background:transparent}
.tcc-finale .tcx-sign-kicker{color:#f0d8c8}
.tcc-finale .tcx-sign-text{fill:#fff5e8;font-family:var(--f-vibes),cursive;font-size:36px}
.tcc-root .tck-in{filter:drop-shadow(0 3px 9px rgba(50,30,25,.22))}
@media(max-width:370px){.tcc-page{padding:37px 20px 45px}
.tcc-letterGrid{gap:13px}
.tcc-letterCopy{font-size:12px}
.tcc-familiesPage .tcl-fam-side{padding-inline:7px}
.tcc-frame2{margin-top:22px!important}
}
@media(prefers-reduced-motion:reduce){.tcc-album .tcl-af-it img,.tcc-coverPhoto,.tcc-portrait{transition:none}
}
`;

/* ===== CSS BỔ SUNG CHO NEXT.JS: reset (thay Tailwind preflight), bản đồ, lời chúc ===== */
const EXTRA_CSS = `
.tc{--font-sans:var(--f-inter),system-ui,sans-serif;--font-serif:var(--f-playfair),serif;font-family:var(--f-inter),sans-serif}
.tc *,.tc *:before,.tc *:after{box-sizing:border-box}
:where(.tc) *{border-width:0;border-style:solid}
:where(.tc) :is(h1,h2,h3,p,ul,ol,figure,dl,dd){margin:0}
:where(.tc) :is(ul,ol){list-style:none;padding:0}
:where(.tc) :is(img,svg){display:block;vertical-align:middle}
:where(.tc) img{max-width:100%;height:auto}
:where(.tc) :is(button,input,select,textarea){font:inherit;color:inherit;margin:0}
:where(.tc) button{background:transparent;padding:0;cursor:pointer}
:where(.tc) a{color:inherit;text-decoration:none}
.tc .tcc-root i,.tc .tcc-root em{font-style:normal}
.tc .tcl-map{overflow:hidden}
.tc .tcl-map iframe{display:block;width:100%;height:100%;border:0}
.tc .tcl-ph img{position:relative;z-index:1}
.tc .tcl-wishes li{list-style:none}
.tc .tcc-guestbook .tcl-msg{margin:0;min-height:18px;text-align:center;font-size:12.5px;font-weight:600;color:#a52d35}
.tc .tcc-wishesPage .tcl-wishes-empty{padding:14px;text-align:center;font-style:italic;color:#76665d}
.tc .tcc-frameMore .more{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border:0;background:#3a2a24;color:#fff8ef;font-family:var(--f-playfair),serif;font-size:34px;letter-spacing:1px}
.tc .tcl-gift-empty{display:flex;align-items:center;justify-content:center;width:148px;height:148px;padding:8px;border:1px dashed #30211d;font-size:10px;line-height:1.3;text-align:center;color:#30211d;opacity:.75}
.tc .tcl-sheet h3{font-family:var(--f-playfair),serif;font-weight:500;color:#382821}
.tc .tcl-sheet-in{background:#fbf5e9}
.tc .tcl-sheet-in .tcl-form{padding-bottom:6px}
.tc .tcl-sheet-in textarea{min-height:110px}
`;

/* ===== Hiệu ứng khi cuộn (thay GSAP + ScrollTrigger của bản gốc, không cần thư viện) ===== */
const EASE_OUT = "cubic-bezier(.165,.84,.44,1)"; // power3.out
const FX: Record<string, { from: Keyframe; to: Keyframe; ease?: string; dur?: number }> = {
  "fade-up": { from: { opacity: 0, transform: "translateY(60px)" }, to: { opacity: 1, transform: "none" } },
  "fade-down": { from: { opacity: 0, transform: "translateY(-50px)" }, to: { opacity: 1, transform: "none" } },
  left: { from: { opacity: 0, transform: "translateX(-90px)" }, to: { opacity: 1, transform: "none" } },
  right: { from: { opacity: 0, transform: "translateX(90px)" }, to: { opacity: 1, transform: "none" } },
  zoom: { from: { opacity: 0, transform: "scale(.82)" }, to: { opacity: 1, transform: "none" } },
  "zoom-out": { from: { opacity: 0, transform: "scale(1.18)" }, to: { opacity: 1, transform: "none" } },
  "clip-up": { from: { clipPath: "inset(100% 0% 0% 0%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, dur: 1.3 },
  "clip-left": { from: { clipPath: "inset(0% 100% 0% 0%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, dur: 1.3 },
  curtain: { from: { clipPath: "inset(0% 50% 0% 50%)" }, to: { clipPath: "inset(0% 0% 0% 0%)" }, dur: 1.3 },
};
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

// Mọi thứ hook tạo ra đều được ghi vào "dọn" để huỷ sạch khi effect chạy lại (StrictMode của Next chạy effect 2 lần)
type Dispose = (() => void)[];

function prepareAnim(el: Element, def: { from: Keyframe; to: Keyframe; ease?: string }, durMs: number, delayMs: number, dispose: Dispose) {
  const a = el.animate([def.from, def.to], { duration: durMs, delay: delayMs, easing: def.ease ?? EASE_OUT, fill: "both" });
  a.pause();
  a.onfinish = () => a.cancel(); // xong thì trả về trạng thái CSS tự nhiên
  dispose.push(() => a.cancel());
  return () => a.play();
}

// Chữ ký "tự viết": nét chữ vẽ dần rồi tô đầy
function prepareSign(el: SVGElement, delay: number, dispose: Dispose) {
  el.style.strokeDasharray = "900";
  dispose.push(() => { el.style.strokeDasharray = ""; });
  const a = el.animate(
    [{ strokeDashoffset: 900, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 0.15, offset: 0.7 }, { strokeDashoffset: 0, fillOpacity: 1 }],
    { duration: 2600, delay: delay * 1000, easing: "ease-in-out", fill: "both" },
  );
  a.pause();
  a.onfinish = () => a.cancel();
  dispose.push(() => a.cancel());
  return () => a.play();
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
          const def = FX[el.getAttribute("data-fx") || "fade-up"] ?? FX["fade-up"];
          run = prepareAnim(el, def, (dur > 0 ? dur : def.dur ?? 1.05) * 1000, delay * 1000, dispose);
        }
        plays.set(el, run);
      });
      root.querySelectorAll<SVGElement>("[data-fx-sign]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        plays.set(el, prepareSign(el, 0.2, dispose));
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
      dispose.forEach((d) => d()); // huỷ hết animation đang giữ, trả phần tử về trạng thái bình thường
    };
  }, [rootRef]);
  useEffect(() => { if (armed) flush.current(); }, [armed]);
}

// Ảnh nền trôi chậm khi cuộn (data-fx-parallax), giống scrub của ScrollTrigger
function useParallax(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const vh = window.innerHeight;
      root.querySelectorAll<HTMLElement>("[data-fx-parallax]").forEach((el) => {
        const a = Number(el.getAttribute("data-fx-parallax") || -15);
        const box = (el.parentElement ?? el).getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - box.top) / (vh + box.height)));
        el.style.transform = `translateY(${-a / 2 + a * p}%)`;
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.querySelectorAll<HTMLElement>("[data-fx-parallax]").forEach((el) => { el.style.transform = ""; });
    };
  }, [rootRef]);
}

// Rèm mở gợn sóng từ giữa ra hai bên (hiệu ứng mở cổng của bản gốc)
function waveClip(p: number) {
  const edge = (side: number) => {
    const out: string[] = [];
    for (let t = 0; t <= 14; t++) {
      const n = t / 14;
      const l = 50 * Math.min(1, p * (0.75 + 0.45 * n)) * 1.12;
      const bump = 6 * Math.sin(n * Math.PI) * Math.sin(p * Math.PI);
      out.push(`${(50 + side * (l + bump)).toFixed(2)}% ${(100 * n).toFixed(2)}%`);
    }
    return out;
  };
  return `polygon(0% 100%, 0% 0%, 100% 0%, 100% 100%, ${edge(1).reverse().join(", ")}, ${edge(-1).join(", ")})`;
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
const lastWord = (s: string) => s.trim().split(/\s+/).pop() || s;
const fmtTime = (t: string) => t.replace(/^(\d{1,2}):(\d{2}).*$/, (_, h: string, m: string) => `${pad(Number(h))}:${m}`);

// Ảnh: có src thì hiện, không thì khung placeholder (kẻ sọc). plain = div thường như bìa / cổng của bản gốc
function Ph({ src, className, alt = "", plain, label, pos }: { src?: string | null; className?: string; alt?: string; plain?: boolean; label?: string; pos?: string }) {
  const [bad, setBad] = useState(false);
  const has = !!src && !bad;
  return (
    <div className={`${plain ? "" : "tcl-ph "}${className ?? ""}`} style={has || plain ? { overflow: "hidden", padding: 0 } : undefined}>
      {has
        ? <img src={src as string} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block" }} />
        : !plain && label ? <span className="tcl-ph-label">{label}</span> : null}
    </div>
  );
}

function Hdr({ kicker, title }: { kicker: string; title: string }) {
  return (
    <header className="tcl-h tcc-sectionTitle" data-fx="fade-up">
      <span className="tcl-kick">{kicker}</span>
      <h2>{title}</h2>
    </header>
  );
}

function Folio({ n, a, b }: { n: string; a: string; b: string }) {
  return (
    <div className="tcc-folio">
      <span>{n} / {a}</span>
      <span>{b}</span>
    </div>
  );
}

function Sheet({ open, onClose, title, label, children }: { open: boolean; onClose: () => void; title: string; label: string; children: React.ReactNode }) {
  return (
    <div className={`tcl-sheet${open ? " is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="tcl-sheet-bg" aria-label={T.close} tabIndex={open ? 0 : -1} onClick={onClose} />
      <div className="tcl-sheet-in" role="dialog" aria-modal="true" aria-label={label}>
        <span className="tcl-sheet-grip" aria-hidden />
        <button type="button" className="tcl-sheet-x" aria-label={T.close} onClick={onClose}>×</button>
        <h3>{title}</h3>
        {open && children}
      </div>
    </div>
  );
}
// Trình chiếu ảnh toàn màn hình (thanh tiến độ, tự chạy, thumbnail)
function Slideshow({ photos, start, onClose, posOf }: { photos: string[]; start: number; onClose: () => void; posOf: (url?: string | null) => string }) {
  const [i, setI] = useState(start);
  const [play, setPlay] = useState(true);
  const DUR = 4500;
  const n = photos.length;
  useEffect(() => {
    if (!play || n < 2) return;
    const id = setTimeout(() => setI((v) => (v + 1) % n), DUR);
    return () => clearTimeout(id);
  }, [play, i, n]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setI((v) => (v + n - 1) % n);
      if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [n, onClose]);
  return (
    <div className={`tcx-ss ${play ? "is-playing" : ""}`} role="dialog" aria-modal="true" aria-label="Trình chiếu ảnh cưới">
      <div className="tcx-ss-bars" aria-hidden>
        {photos.map((_, k) => (
          <span key={k} className={k < i ? "done" : ""}>
            {k === i && <i key={`${i}-${play}`} style={{ animationDuration: `${DUR}ms`, animationPlayState: play ? "running" : "paused" }} />}
          </span>
        ))}
      </div>
      <div className="tcx-ss-top">
        <span className="tcx-ss-count">{pad(i + 1)} <small>/ {pad(n)}</small></span>
        <div>
          <button type="button" onClick={() => setPlay((p) => !p)} aria-label={play ? "Tạm dừng" : "Tự động chạy"}>
            {play
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>}
          </button>
          <button type="button" onClick={onClose} aria-label={T.close}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
      <div className="tcx-ss-stage" onClick={(e) => { if (e.target === e.currentTarget) setPlay((p) => !p); }}>
        {photos.map((u, k) => (
          <figure key={`${u}-${k}`} className={`tcx-ss-slide ${k === i ? "on" : ""}`} aria-hidden={k !== i}>
            {Math.abs(k - i) <= 1 || (i === 0 && k === n - 1) || (i === n - 1 && k === 0) ? <img src={u} alt="" /> : null}
          </figure>
        ))}
        {n > 1 && (
          <>
            <button type="button" className="tcx-ss-nav prev" aria-label="Ảnh trước" onClick={() => setI((v) => (v + n - 1) % n)}>‹</button>
            <button type="button" className="tcx-ss-nav next" aria-label="Ảnh sau" onClick={() => setI((v) => (v + 1) % n)}>›</button>
          </>
        )}
      </div>
      <div className="tcx-ss-thumbs">
        {photos.map((u, k) => (
          <button key={`${u}-${k}`} type="button" className={k === i ? "on" : ""} aria-label={`Ảnh ${k + 1}`} onClick={() => setI(k)}>
            <img src={u} alt="" loading="lazy" style={{ objectPosition: posOf(u) }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TapChiDoTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toTapChi(data), [data]);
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
  const FRAMES = ALBUM.slice(0, 6);
  const MORE = Math.max(0, ALBUM.length - 6);
  const INTERLUDE = ALBUM[1] ?? ALBUM[0] ?? HERO;
  const FIN = ALBUM[ALBUM.length - 1] ?? HERO;
  const fams = [W.groom, W.bride].filter(
    (f) => f.parents?.some((x: string) => x?.trim()) || f.addr?.trim()
  );
  const [stage, setStage] = useState<"closed" | "leaving" | "open">("closed");
  const [armed, setArmed] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);
  const [show, setShow] = useState<number | null>(null); // trình chiếu ảnh
  const [wishOpen, setWishOpen] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const [saved, setSaved] = useState(0);
  const [offset, setOffset] = useState(0);
  const [pushing, setPushing] = useState(false);
  const [giftIdx, setGiftIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const raf = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);
  useFx(root, armed);
  useParallax(root);

  const cer = useMemo(() => parts(W.ceremony.at), [W.ceremony.at]);
  const par = useMemo(() => parts(W.party.at), [W.party.at]);
  const showCeremony = !!cer && !!W.ceremony.place;
  const dateTxt = dots(par);
  const open = stage === "open";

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

  // vòng tiến độ cuộn ở nút "lên đầu thiệp"
  useEffect(() => {
    let r = 0;
    const calc = () => {
      r = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => { if (!r) r = requestAnimationFrame(calc); };
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(r); };
  }, []);

  useEffect(() => {
    const list = timers.current;
    return () => { list.forEach(clearTimeout); cancelAnimationFrame(raf.current); };
  }, []);

  useEffect(() => {
    if (!wishOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setWishOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [wishOpen]);

  // Lời chúc luân phiên đẩy lên như bản gốc (chỉ khi có hơn 4 lời chúc)
  useEffect(() => {
    if (!open || wishes.length <= 4 || reduced()) return;
    const id = setInterval(() => {
      setPushing(true);
      timers.current.push(setTimeout(() => { setOffset((o) => o + 1); setPushing(false); }, 820));
    }, 5200);
    return () => clearInterval(id);
  }, [open, wishes.length]);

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

  const openGate = () => {
    if (stage !== "closed") return;
    // phải gọi play() ngay trong lúc khách chạm thì trình duyệt mới cho phát nhạc
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    setStage("leaving");
    const gate = gateRef.current;
    if (!gate || reduced()) {
      setArmed(true);
      finishGate();
      return;
    }
    // Rèm mở gợn sóng từ giữa ra hai bên: bắt đầu 0.04s, kéo dài 1.15s, xong ở 1.25s
    const t0 = performance.now() + 40;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / 1150));
      gate.style.clipPath = waveClip(easeInOutQuart(t));
      gate.style.setProperty("-webkit-clip-path", gate.style.clipPath);
      if (t < 1) raf.current = requestAnimationFrame(step);
      else finishGate();
    };
    raf.current = requestAnimationFrame(step);
    timers.current.push(setTimeout(() => setArmed(true), 300));
  };

  const toggleMusic = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) { el.pause(); setPlaying(false); } else { el.play().then(() => setPlaying(true)).catch(() => {}); }
  };

  const sendWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wish.name.trim() || !wish.text.trim()) return;
    if (await sendWishApi(wish.name.trim(), wish.text.trim())) {
      setWish({ name: "", text: "" });
      setSaved((n) => n + 1);
      setWishOpen(false);
    }
  };

  const copyNo = (v: string) => {
    navigator.clipboard?.writeText(v).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  };

  const s = left === null ? null : Math.floor(left / 1000);
  const cd = s === null ? ["--", "--", "--", "--"] : [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad);
  const gift = W.gifts[giftIdx] ?? W.gifts[0];
  const giftLabel = (side: "groom" | "bride") => (W.gifts.length > 1 ? (side === "groom" ? "Nhà trai" : "Nhà gái") : T.giftOne);
  const RING = 2 * Math.PI * 26;
  const vars = { "--tx-accent": th.primary, "--tx-gold": th.primary } as React.CSSProperties;
  const dkVars = { "--dk-bg": th.primary, "--dk-fg": "#FFF8EF", "--dk-ring": "#D8B29D", "--dk-shape": "50%", "--dk-border": "1px solid rgba(255,248,239,.6)" } as React.CSSProperties;

  // lời chúc đang hiển thị (xoay vòng khi hơn 4 lời chúc)
  const shownWishes = wishes.length > 4
    ? Array.from({ length: 4 }, (_, k) => wishes[(offset + k) % wishes.length])
    : wishes;

  // lịch tháng
  const calFirst = par ? (new Date(Date.UTC(par.y, par.m - 1, 1)).getUTCDay() + 6) % 7 : 0;
  const calTotal = par ? new Date(Date.UTC(par.y, par.m, 0)).getUTCDate() : 0;
  const calCells = par ? Math.ceil((calFirst + calTotal) / 7) * 7 : 0;

  let folio = 0;
  const no = () => pad(++folio);
  const signText = `${lastWord(W.groom.short)} & ${lastWord(W.bride.short)}`;

  const cerCard = (kind: string, title: string, time: string, venue: string, address: string, lunar: string, p: NonNullable<typeof par>) => (
    <article className="tcl-cer" key={kind}>
      <span>{kind}</span>
      <h3>{title}</h3>
      {time && <p className="tcl-cer-time">{fmtTime(time)}</p>}
      <div className="tcl-cer-date">
        <span>{capVi(p.weekday)}</span><b>{p.day}</b>
        <span>Tháng {p.m} · {p.y}</span>
      </div>
      {lunar && <p className="tcl-cer-lunar">{paren(lunar)}</p>}
      {(venue || address) && (
        <p className="tcl-cer-venue">{venue && <b>{venue}</b>}{address && <span>{address}</span>}</p>
      )}
    </article>
  );

  return (
    <div className={`tc ${fVibes.variable} ${fPlayfair.variable} ${fInter.variable}`}>
      <style>{CORE_CSS + EXTRA_CSS + RED_CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop preload="none" style={{ display: "none" }} />}

      <div className="tcs-shell" style={{ ["--tbg" as string]: "#F1E7D5" }}>
        <div className="tcs-backdrop" aria-hidden>{HERO && <img src={HERO} alt="" />}</div>
        <aside className="tcs-aside" aria-hidden>
          <span className="tcs-kicker">Thiệp mời cưới</span>
          <span className="tcs-names">{lastWord(W.groom.short)} &amp; {lastWord(W.bride.short)}</span>
          <span className="tcs-date">{dateTxt}</span>
          <span className="tcs-scroll">Cuộn để xem thiệp</span>
        </aside>

        <div className="tcs-card">
          <div ref={root} className="tct-root tcc-root" style={vars}>

            {/* MÀN MỞ THIỆP */}
            {stage !== "open" && (
              <section ref={gateRef} className={`tcl-gate tcc-gate ${stage === "leaving" ? "is-leaving" : ""}`} aria-label="Màn mở thiệp">
                <span className="tcc-gateIssue">{T.issue}</span>
                <div className="tcc-gatePhoto">
                  <Ph plain src={HERO} pos={posOf(HERO)} className="tcc-gatePhotoImage" alt={`Ảnh cưới ${W.groom.short} và ${W.bride.short}`} />
                  </div>
                <p className="tcc-gateNames">{W.groom.short} <i>&amp;</i> {W.bride.short}</p>
                {dateTxt && <p className="tcc-gateDate">{dateTxt}</p>}
                <button type="button" className="tcl-open tcc-openButton" disabled={stage !== "closed"} onClick={openGate}>{T.gateOpen}</button>
              </section>
            )}

            {/* BÌA TẠP CHÍ */}
            <section className="tcc-cover tct-in">
              <Ph plain src={HERO} pos={posOf(HERO)} className="tcc-coverPhoto" alt={`Ảnh cưới ${W.groom.short} và ${W.bride.short}`} />              <div className="tcc-coverShade" aria-hidden />
              <div className="tcc-coverMast"><span>{T.mast}</span><span>{T.mast2}</span></div>
              <p className="tcc-coverKicker">{T.coverKicker}</p>
              <div className="tcc-coverNames">
                <h1><span>{W.groom.short}</span><i>&amp;</i><span>{W.bride.short}</span></h1>
                <p>{T.quote}</p>
              </div>
              <div className="tcc-coverFoot">
                <span>{dateTxt || "SAVE THE DATE"}</span>
                <a href="#loi-mo-dau" onClick={(e) => { e.preventDefault(); document.getElementById("loi-mo-dau")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }); }}>{T.read} <b>↓</b></a>
              </div>
            </section>

            {/* LỜI MỞ ĐẦU */}
            <section data-sec="invite" className="tcc-page tcc-openingLetter" id="loi-mo-dau">
              <Folio n={no()} a={T.f1} b={T.f1b} />
              <div className="tcc-letterGrid">
                <figure className="tcc-portrait" data-fx="clip-up">
                  <Ph plain src={BRIDE || HERO} pos={posOf(BRIDE || HERO)} className="tcc-portraitPhoto" alt="Chân dung cô dâu chú rể" />
                  <figcaption>{T.portrait}</figcaption>
                </figure>
                <div className="tcc-letterCopy" data-fx="fade-up">
                  <span className="tcc-dropCap" aria-hidden>{T.invText.trim().charAt(0)}</span>
                  <span className="tcc-eyebrow">{T.letterEyebrow}</span>
                  <p>{T.invText.trim().slice(1)}</p>
                  <p className="tcc-signatureLine">— {W.groom.short} &amp; {W.bride.short}</p>
                </div>
              </div>
              <div className="tcc-pullQuote" data-fx="fade-up">
                <span>“</span>
                <p>{T.quote}</p>
              </div>
            </section>

            {/* HAI GIA ĐÌNH */}
            <section data-sec="families couple" className="tcc-page tcc-familiesPage">
              <Folio n={no()} a={T.f2} b={T.f2b} />
              <Hdr kicker={T.kInvite} title={T.famTitle} />
              {fams.length > 0 && (
                <div className="tcl-fam" data-fx-stagger="fade-up" data-sec="families">
                  {fams.map((f) => (
                    <div className="tcl-fam-side" key={f.title}>
                      <span className="tcl-fam-label">{f.title}</span>
                      {f.parents?.filter((x: string) => x?.trim()).map((x: string) => <b key={x}>{x}</b>)}
                      {f.addr && <small>{f.addr}</small>}
                    </div>
                  ))}
                </div>
              )}
              <div className="tcl-couple" data-sec="couple">
                {([[W.groom, GROOM, "Chú rể", "left"], [W.bride, BRIDE, "Cô dâu", "right"]] as const).map(([p, src, who, fx]) => (
                  <figure key={who} className="tcl-person" data-fx={fx}>
                    <Ph src={src} pos={posOf(src)} className="tcl-pp" alt={who} label={who} />
                    <figcaption>
                      <span className="tcl-role">{p.role || who}</span>
                      <b className="tcl-pname">{p.full || p.short}</b>
                    </figcaption>
                  </figure>
                ))}
                <span className="tcl-amp" aria-hidden>&amp;</span>
              </div>
              <p className="tcc-guestLine">{T.guestLine}</p>
            </section>

            {/* ẢNH NỀN TRÔI (parallax) */}
            {INTERLUDE && (
              <section className="tcx-bleed tcc-photoInterlude" style={{ minHeight: 500 }}>
                <div className="tcx-bleed-bg" data-fx-parallax="-24"><img src={INTERLUDE} alt="" loading="lazy" decoding="async" style={{ objectPosition: posOf(INTERLUDE) }} /></div>
                <div className="tcx-bleed-ov" style={{ background: "linear-gradient(180deg,rgba(36,22,18,.12),rgba(36,22,18,.58))" }} />
                <div className="tcx-bleed-in">
                  <span className="tcc-interludeLabel">{T.interlude}</span>
                  <p>“{T.quote}”</p>
                  <span className="tcc-interludeNames">{W.groom.short} &amp; {W.bride.short}</span>
                </div>
              </section>
            )}

            {/* ALBUM */}
            {on("album") && FRAMES.length > 0 && (
              <section data-sec="album" className="tcc-page tcc-albumPage">
                <Folio n={no()} a={T.f3} b={T.f3b} />
                <Hdr kicker={T.kAlbum} title={T.albumTitle} />
                <div className="tcl-af tcc-album">
                  {FRAMES.map((u, i) => (
                    <figure key={`${u}-${i}`} className={`tcl-af-it tcc-frame${i}`} data-fx="curtain" data-fx-delay={+(i * 0.1).toFixed(2)}>
                      <button type="button" data-fx="zoom-out" data-fx-delay={+(i * 0.1 + 0.12).toFixed(2)} aria-label={`Trình chiếu từ ảnh ${i + 1}`} onClick={() => setShow(i)}>
                        <Ph src={u} pos={posOf(u)} className="tcl-af-ph" />
                      </button>
                      <figcaption><span>{pad(i + 1)} · {T.mast}</span></figcaption>
                    </figure>
                  ))}
                  {MORE > 0 && (
                    <figure className="tcl-af-it tcc-frameMore" data-fx="curtain">
                      <button type="button" className="more" aria-label={`Xem thêm ${MORE} ảnh`} onClick={() => setShow(6)}>+{MORE}</button>
                    </figure>
                  )}
                </div>
                <p className="tcc-albumNote">{T.albumNote}</p>
              </section>
            )}

            {/* NGÀY CHUNG ĐÔI */}
            {par && (
              <section className="tcc-page tcc-celebration">
                <Folio n={no()} a={T.f4} b={T.f4b} />
                <Hdr kicker={T.kSave} title={T.celTitle} />
                <div className="tcl-cers tcc-ceremonies" data-fx-stagger="fade-up">
                  {showCeremony && cer && cerCard("LỄ THÀNH HÔN", W.ceremony.label, W.ceremony.time, W.ceremony.place, "", W.ceremony.lunar, cer)}
                  {cerCard(T.party, T.party === "TIỆC CƯỚI" ? "Tiệc cưới" : T.party, W.party.time, W.party.place, W.party.address, showCeremony ? "" : W.party.lunar, par)}
                </div>
                {on("countdown") && (
                  <div className="tcl-cd tcc-countdown" role="timer" aria-label="Đếm ngược đến ngày cưới" data-fx-stagger="fade-up" data-sec="countdown" suppressHydrationWarning>
                    {cd.map((v, i) => <div key={i}><b suppressHydrationWarning>{v}</b><span>{T.days[i]}</span></div>)}
                  </div>
                )}
                <div className="tcl-cal tcc-calendar" data-fx="fade-up" data-sec="calendar">
                  <div className="tcl-cal-head"><b>Tháng {par.m}</b><span>{par.y}</span></div>
                  <div className="tcl-cal-grid" role="grid" aria-label={`Lịch tháng ${par.m} năm ${par.y}, ngày cưới ${par.day}`}>
                    {T.week.map((w) => <span key={w} className="tcl-cal-wd">{w}</span>)}
                    {Array.from({ length: calCells }, (_, i) => {
                      const n = i - calFirst + 1;
                      const ok = n >= 1 && n <= calTotal;
                      const isDay = ok && n === par.day;
                      return (
                        <span key={i} className={`tcl-cal-d ${isDay ? "on" : ""}`}>
                          {ok ? n : ""}
                          {isDay && <span className="tcc-calendarMark" aria-hidden>✳</span>}
                        </span>
                      );
                    })}
                  </div>
                </div>
                {on("map") && (W.party.place || W.party.address) && (
                  <div className="tcl-venue tcc-venue" data-fx="fade-up" data-sec="map">
                    {W.party.place && <h3>{W.party.place}</h3>}
                    {W.party.address && <p>{W.party.address}</p>}
                    <p className="tcl-venue-when">{[T.party === "TIỆC CƯỚI" ? "Tiệc cưới" : T.party, W.party.time && fmtTime(W.party.time), dateTxt].filter(Boolean).join(" · ")}</p>
                    <div className="tcl-map tcl-ph">
                      {W.party.mapEmbed && <iframe src={W.party.mapEmbed} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" title="Bản đồ địa điểm tiệc cưới" />}
                    </div>
                    <div className="tcl-btns">
                      {W.party.googleUrl && <a className="tcl-btn" href={W.party.googleUrl} target="_blank" rel="noopener noreferrer">Google Map</a>}
                      {W.party.appleUrl && <a className="tcl-btn tcl-ghost" href={W.party.appleUrl} target="_blank" rel="noopener noreferrer">Apple Map</a>}
                    </div>
                    {W.party.calendarUrl && (
                      <div className="tcl-btns" style={{ gridTemplateColumns: "1fr" }}>
                        <a className="tcl-btn tcl-ghost" href={W.party.calendarUrl} target="_blank" rel="noopener noreferrer">{T.addCal}</a>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* LỊCH TRÌNH */}
            {on("schedule") && W.schedule.length > 0 && (
              <section data-sec="program" className="tcc-page tcc-programPage">
                <Folio n={no()} a={T.f5} b={T.f5b} />
                <Hdr kicker={T.kProg} title={T.progTitle} />
                <ol className="tcl-prog tcc-program" data-fx-stagger="left" data-sec="program">
                 {W.schedule.map((x: { t: string; n: string }, i: number) => (
                    <li key={`${x.t}-${i}`}>
                      <time>{x.t}</time>
                      <i aria-hidden>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <path d={HEART} />
                        </svg>
                      </i>
                      <div><b>{x.n}</b></div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {/* LƯU BÚT */}
            {on("guestbook") && (
              <section data-sec="wishes" className="tcc-page tcc-wishesPage">
                <Folio n={no()} a={T.f7} b={T.f7b} />
                <Hdr kicker={T.kWish} title={T.wishTitle} />
                <div className="tcl-book tcc-guestbook" data-sec="wishes">
                  <div className="tcl-wishes-frame" data-fx="fade-up">
                    <ul className="tcl-wishes tcl-wishes-pushing" data-pushing={pushing} aria-live="polite">
                      {shownWishes.length === 0 && <li className="tcl-wishes-empty">{T.wishEmpty}</li>}
                      {shownWishes.map((x, i) => (
                        <li key={`${x.at}-${x.name}-${i}`} style={{ ["--wish-order" as string]: i }}>
                          <p>{x.text}</p><b>{x.name}</b>
                        </li>
                      ))}
                    </ul>
                    {pushing && <span className="tcl-wish-stack-hearts" aria-hidden><i>♥</i><i>♥</i><i>♥</i></span>}
                  </div>
                  <button type="button" className="tcl-btn tcl-write" data-fx="fade-up" onClick={() => setWishOpen(true)}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>
                    {T.wishWrite}
                  </button>
                  <p key={saved} className="tcl-msg" role="status" aria-live="polite">{saved > 0 ? T.wishSaved : ""}</p>
                </div>
              </section>
            )}

            {/* TẤM LÒNG */}
            {on("gifts") && W.gifts.length > 0 && gift && (
              <section data-sec="gift" className="tcc-page tcc-giftPage">
                <Folio n={no()} a={T.f8} b={T.f8b} />
                <Hdr kicker={T.kGift} title={T.giftTitle} />
                <div className="tcl-gift tcc-giftBox" data-sec="gift">
                  {W.gifts.length > 1 && (
                    <div className="tcl-tabs" role="tablist" aria-label="Chọn nhà">
                     {W.gifts.map((g: { side: "groom" | "bride" }, i: number) => (
                      <button
                        key={g.side + i}
                        type="button"
                        role="tab"
                        aria-selected={giftIdx === i}
                        className={giftIdx === i ? "on" : ""}
                        onClick={() => setGiftIdx(i)}
                      >
                        {giftLabel(g.side)}
                      </button>
                    ))}
                    </div>
                  )}
                  <div className="tcl-gift-card" role="tabpanel" key={giftIdx}>
                    <div className="tcl-qr">
                      {gift.qr
                        ? <img src={gift.qr} alt={`Mã QR ${giftLabel(gift.side).toLowerCase()}`} width={148} height={148} style={{ width: 148, height: 148, objectFit: "contain" }} />
                        : <span className="tcl-gift-empty">{T.noQr}</span>}
                    </div>
                    <dl>
                      <dt>Ngân hàng</dt><dd>{gift.bank || "—"}</dd>
                      <dt>Số tài khoản</dt><dd className="tcl-acc">{gift.no || "—"}</dd>
                      <dt>Chủ tài khoản</dt><dd>{gift.name ? gift.name.toUpperCase() : "—"}</dd>
                    </dl>
                    <button type="button" className="tcl-btn tcl-copy" onClick={() => copyNo(gift.no)}>{copied ? T.copied : T.copy}</button>
                  </div>
                </div>
              </section>
            )}

            {/* TRANG CUỐI */}
            <section className="tcl-fin tcc-finale" data-sec="finale">
              <Ph src={FIN} pos={posOf(FIN)} className="tcl-fin-ph" />
              <div className="tcl-fin-ov" aria-hidden />
              <div className="tcl-fin-in">
                <span className="tcc-finaleEyebrow">{T.finEyebrow}</span>
                <p className="tcc-finaleNames"><span>{W.groom.short}</span><i>&amp;</i><span>{W.bride.short}</span></p>
                {dateTxt && <span className="tcc-finaleDate">{dateTxt}</span>}
                <p className="tcc-finaleThanks">{W.closing || T.finNote}</p>
                <div className="tcx-sign" data-fx="fade-up" data-sec="finale">
                  <span className="tcx-sign-kicker">{T.withLove}</span>
                  <svg viewBox="0 0 360 120" className="tcx-sign-svg" role="img" aria-label={`Chữ ký ${signText}`}>
                    <text data-fx-sign="true" x="180" y="62" textAnchor="middle" className="tcx-sign-text">{signText}</text>
                    <path d="M60 92c60-14 180-14 240 0" className="tcx-sign-line" />
                  </svg>
                  <div className="tcx-sign-row">
                    <span><small>Chú rể</small>{W.groom.full || W.groom.short}</span>
                    <span><small>Cô dâu</small>{W.bride.full || W.bride.short}</span>
                  </div>
                  <p className="tcx-sign-note">{W.closing || T.finNote}</p>
                </div>
              </div>
            </section>

            {/* NÚT NHẠC + NÚT LÊN ĐẦU THIỆP (vòng tiến độ cuộn) */}
            <div className="tck" style={dkVars}>
              <div className="tck-in">
                {MUSIC && (
                  <>
                    {hint && !playing && <span className="tck-hint" aria-hidden>{T.musicHint}</span>}
                    <button type="button" className={`tck-btn tck-music ${playing ? "on" : ""}`} aria-pressed={playing} aria-label={playing ? T.musicOff : T.musicOn} onClick={toggleMusic}>
                      <span className="tck-disc" aria-hidden>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>
                      </span>
                      <span className="tck-eq" aria-hidden><i /><i /><i /></span>
                      {!playing && <span className="tck-slash" aria-hidden />}
                    </button>
                  </>
                )}
                <button type="button" className={`tck-btn tck-top ${progress > 0.06 && open ? "show" : ""}`} aria-label={T.toTop} tabIndex={progress > 0.06 && open ? 0 : -1}
                  onClick={() => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })}>
                  <svg className="tck-ring" viewBox="0 0 60 60" aria-hidden>
                    <circle cx="30" cy="30" r="26" fill="none" stroke="var(--dk-ring)" strokeOpacity=".25" strokeWidth="2" />
                    <circle cx="30" cy="30" r="26" fill="none" stroke="var(--dk-ring)" strokeWidth="2" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} transform="rotate(-90 30 30)" />
                  </svg>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V6M6 12l6-6 6 6" /></svg>
                </button>
              </div>
            </div>

            {/* HỘP THOẠI KÉO TỪ DƯỚI LÊN: VIẾT LỜI CHÚC */}
            {on("guestbook") && (
              <Sheet open={wishOpen} onClose={() => setWishOpen(false)} title={T.wishWrite} label="Gửi lời chúc">
                <form className="tcl-form" onSubmit={sendWish}>
                  <label>{T.wishName}
                    <input type="text" placeholder={T.wishNamePh} required maxLength={150} value={wish.name} disabled={sending} onChange={(e) => setWish({ ...wish, name: e.target.value })} />
                  </label>
                  <label>{T.wishText}
                    <textarea placeholder={T.wishTextPh} required rows={4} maxLength={1000} value={wish.text} disabled={sending} onChange={(e) => setWish({ ...wish, text: e.target.value })} />
                  </label>
                  {wishError && <p className="tcl-msg tcl-err" role="alert">{wishError}</p>}
                  <button type="submit" className="tcl-btn tcl-submit" disabled={sending}>{sending ? T.wishSending : T.wishSend}</button>
                </form>
              </Sheet>
            )}
          </div>
        </div>
      </div>

      {/* TRÌNH CHIẾU ẢNH */}
      {show !== null && ALBUM.length > 0 && <Slideshow photos={ALBUM} posOf={posOf} start={Math.min(show, ALBUM.length - 1)} onClose={() => setShow(null)} />}
    </div>
  );
}