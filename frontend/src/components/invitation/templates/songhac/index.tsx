"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Lora, Great_Vibes } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toSongHacW } from "./adapter";
import { useWishes } from "../../shared/useWishes";

const serif = Lora({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--f-serif" });
const script = Great_Vibes({ subsets: ["vietnamese", "latin", "latin-ext"], weight: "400", variable: "--f-script" });

const TZ = "Asia/Ho_Chi_Minh";

/* ============ ẢNH CẦN BỔ SUNG (đặt trong frontend/public/songhac/) ============
   Thiếu file nào thì chỗ đó tự ẩn hoặc dùng hình thay thế, trang không bị vỡ.
   - sun-disc.webp         : vầng mặt trời đỏ viền vàng (hình tròn). Cũng có thể tải lên làm "Ảnh chính" (hero) trong admin
   - crane-a.webp          : hạc trên (đầu quay sang phải, cánh giơ lên). Chưa có thì dùng bird-decoration.webp
   - crane-b.webp          : hạc dưới (đầu quay sang trái, đầu cúi xuống). Chưa có thì dùng bird-decoration.webp lật gương
   - xi-gold.webp          : chữ 囍 vàng dạng nét (không có vòng tròn). Chưa có thì dùng chữ vẽ bằng CSS
   - peony-decoration.webp : bông mẫu đơn đỏ viền vàng, thò ra mép tấm giấy kem
   - cloud1-decoration.webp, cloud2-decoration.webp : mây xanh navy viền vàng (cloud2 = đuôi mây dài)
   - bird-decoration.webp  : một con hạc (dùng ở bìa; và làm hình thay thế khi chưa có hero-cranes)
   - cloud-pattern.webp    : họa tiết sóng ở nửa dưới thẻ bìa
*/
const IMG = {
  sun: "/songhac/sun-disc.webp",
  craneA: "/songhac/crane-a.webp",
  craneB: "/songhac/crane-b.webp",
  xi: "/songhac/xi-gold.webp",
  peony: "/songhac/peony-decoration.webp",
  pattern: "/songhac/cloud-pattern.webp",
  bird: "/songhac/bird-decoration.webp",
  cloud1: "/songhac/cloud1-decoration.webp",
  cloud2: "/songhac/cloud2-decoration.webp",
};

// Màu mặc định. Ghi đè bằng tbl_templates.config.theme hoặc settings của từng thiệp.
const DEFAULTS = {
  page: "#FFFFFF", bg: "#8B0000", paper: "#F7EFE9", ink: "#8B0000", navy: "#14213D",
  gold: "#FFD76A", txt: "#FFE9A8", cover: "#6E0A14", card: "#9A1210",
};

const T = {
  invites: "Thân Mời", open: "Mở thiệp", gallery: "Album ảnh cưới", ceremonyInfo: "Thông tin lễ cưới",
  announce: ["Trân trọng báo tin", "lễ thành hôn của con chúng tôi"], groom: "Chú rể", bride: "Cô dâu", at: "vào lúc",
  receptionInfo: "Thông tin tiệc cưới", receptionAt: "Tiệc cưới sẽ diễn ra vào lúc", guestReception: "Đón khách", reception: "Khai tiệc",
  countdown: "Cùng đếm ngược", units: ["Ngày", "Giờ", "Phút", "Giây"], addCal: "Thêm vào lịch", rsvp: "Xác nhận tham dự",
  venue: "Địa điểm tổ chức tiệc", directions: "Chỉ đường", dress: "Dress code", schedule: "Lịch trình ngày cưới",
  guestbook: "Sổ lưu bút", sendWish: "Gửi lời chúc", gifts: "Hộp quà mừng", tap: "Chạm để mở",
  closing: "Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!",
};

// 12 chữ 囍 trôi nhẹ ở bìa (vị trí cố định, không random để tránh lệch SSR)
const SHI = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 41 + 9) % 92,
  top: (i * 57 + 5) % 88,
  size: 16 + ((i * 7) % 22),
  delay: -((i % 6) * 1.4),
  dur: 9 + (i % 5) * 2,
  op: 0.2 + ((i * 13) % 5) * 0.1,
}));

const CSS = `
.sh{min-height:100vh;background:var(--page);font-family:var(--f-serif),Georgia,serif;color:var(--txt)}
.sh *{box-sizing:border-box}
:where(.sh) :is(h1,h2,h3,p){margin:0;font-weight:400}
.script{font-family:var(--f-script),cursive;line-height:1.15;font-weight:400}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.pn :focus-visible,.box :focus-visible{outline-color:var(--ink)}
.col{max-width:720px;margin:0 auto;position:relative;overflow:hidden;background:var(--bg);box-shadow:0 0 50px rgba(0,0,0,.25)}

/* ===== BÌA: thẻ nhỏ ở giữa, hạc kẹp mép thẻ, mây thò ra ngoài ===== */
.cover{position:fixed;inset:0;z-index:50;background:linear-gradient(135deg,#7A0006,#3D0003);color:var(--txt);display:flex;align-items:center;justify-content:center;padding:24px;transition:opacity .9s,visibility .9s;overflow:hidden}
.cover.off{opacity:0;visibility:hidden}
.shi{position:absolute!important;color:var(--gold);pointer-events:none;font-family:"Noto Serif TC","SimSun","MS Mincho",serif;animation:fl var(--d) ease-in-out var(--dl) infinite alternate}
@keyframes fl{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-24px) rotate(6deg)}}
.cd0{position:relative;z-index:1;width:min(88vw,440px);min-height:min(74vh,480px);background:var(--card);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 24px 28px;box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 90px rgba(160,20,31,.35)}
.cd-in{position:absolute;inset:0;border-radius:10px;overflow:hidden;pointer-events:none}
.cd-pat{position:absolute;left:0;right:0;bottom:0;height:42%;background:url(${IMG.pattern}) center bottom/130% auto repeat-x;opacity:.9;-webkit-mask-image:linear-gradient(to bottom,transparent,#000 55%);mask-image:linear-gradient(to bottom,transparent,#000 55%)}
.cr1{position:absolute;left:-2%;top:10%;width:30%;height:auto}
.cr2{position:absolute;right:-4%;bottom:16%;width:24%;height:auto;transform:scaleX(-1)}
.cr1{position:absolute;left:-2%;top:10%;width:30%;height:auto;z-index:4;pointer-events:none}
.cr2{position:absolute;right:-4%;bottom:16%;width:24%;height:auto;z-index:4;pointer-events:none;transform:scaleX(-1)}
.cr1,.cr2{transition:transform 1.1s cubic-bezier(.45,0,.25,1),opacity .9s ease .2s}
.cover.opening .cr1{transform:scale(3.6);opacity:0}
.cover.opening .cr2{transform:scaleX(-1) scale(3.6);opacity:0}
.btn.pale:disabled{opacity:.7;cursor:default}
.cl1{position:absolute;z-index:3;right:-16%;top:-9%;width:42%;height:auto;pointer-events:none}
.cl2{position:absolute;z-index:3;left:-20%;bottom:-9%;width:44%;height:auto;pointer-events:none}
.cd0 .emb,.cd0 h1,.cd0 p,.cd0 .orn,.cd0 button{position:relative;z-index:2}
.emb{width:64px;height:64px;border-radius:50%;background:radial-gradient(circle,#7E0F19,#6A0A12);box-shadow:0 0 28px color-mix(in srgb,var(--gold) 40%,transparent);display:flex;align-items:center;justify-content:center;margin-bottom:12px}
.emb span{font-size:34px;line-height:1;color:var(--gold);font-family:"Noto Serif TC","SimSun","MS Mincho",serif}
.cd0 h1{font-size:clamp(34px,9.5vw,46px)}
.amp0{font-size:24px;margin:0}
.orn{display:flex;align-items:center;justify-content:center;gap:12px;color:var(--gold);font-size:16px;margin:12px 0 10px}
.orn i{width:56px;height:1px;background:var(--gold);opacity:.7}
.dt0{font-size:18px;letter-spacing:.02em}
.inv0{font-size:19px;margin:22px 0 16px}

/* ===== NÚT ===== */
.btn{display:inline-block;background:none;border:1px solid var(--ink);color:var(--ink);padding:11px 30px;font:inherit;font-size:14px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;text-decoration:none;border-radius:999px;transition:background .2s,color .2s}
.btn:hover{background:var(--ink);color:var(--paper)}
.btn.solid{background:var(--ink);color:var(--paper)}
.btn.pale{background:#FDE9A8;color:var(--cover);border-color:#FDE9A8;text-transform:none;letter-spacing:0;font-size:18px;padding:12px 38px;box-shadow:0 0 24px rgba(253,233,168,.45)}
.btn.pale:hover{background:#fff3c8;color:var(--cover)}
.lnk{color:var(--ink);text-decoration:underline;text-underline-offset:6px;font-size:17px}

/* ===== ĐẦU THIỆP: nền đỏ trơn, 囍, tên xếp lệch, tranh đôi hạc ===== */
.hero{padding:60px 0 150px;display:flex;flex-direction:column;align-items:center;position:relative}
.xi{font-size:70px;line-height:1;color:var(--gold);font-weight:700;font-family:"Noto Sans TC","Noto Serif TC","SimHei","Microsoft YaHei",sans-serif}
.xiimg{width:78px;height:auto}
.hn{position:relative;width:100%;margin-top:54px;padding:0 6%}
.hn h1{position:relative;z-index:1;font-size:clamp(22px,6.4vw,34px);text-transform:uppercase;color:var(--txt);font-weight:500;line-height:1.3}
.hn .n1{margin-left:24%}
.hn .n2{margin-left:46%;margin-top:22px}
.bgamp{position:absolute;left:34%;top:-12%;font-size:210px;line-height:1;color:rgba(200,50,50,.2);z-index:0;pointer-events:none}
.hart{position:relative;width:min(70%,440px);aspect-ratio:380/430;margin-top:40px}
.hart>*{position:absolute;height:auto}
.hart .sun{left:17%;top:20%;width:75%;aspect-ratio:1;border-radius:50%;object-fit:cover}
.hart .sunfb{background:radial-gradient(circle at 40% 35%,#C4161C,#8B0000);border:2px solid var(--gold)}
.hart .ca{left:0;top:0;width:71%}
.hart .cb{left:46%;top:38%;width:54%}
.hart .cc{left:63%;top:27%;width:32%}
.hart .cd{left:12%;top:55%;width:30%}
.hart .pe{left:21%;top:58%;width:26%}

.hart .crane img{display:block;width:100%;height:auto}
.hart .crane{opacity:0;transform:scale(.55);transform-origin:50% 50%}
.hero.go .crane.ca{animation:crane-grow 1.4s cubic-bezier(.2,.8,.2,1) .3s forwards,crane-fly 5s ease-in-out 1.7s infinite alternate}
.hero.go .crane.cb{animation:crane-grow 1.4s cubic-bezier(.2,.8,.2,1) .5s forwards,crane-fly 6s ease-in-out 1.9s infinite alternate-reverse}
@keyframes crane-grow{to{opacity:1;transform:scale(1)}}
@keyframes crane-fly{
  0%{transform:translate(0,0) rotate(-2deg)}
  50%{transform:translate(6px,-9px) rotate(1.5deg)}
  100%{transform:translate(-4px,-14px) rotate(3deg)}
}

/* ===== TẤM GIẤY KEM: viền vàng, bậc ở hai góc trên ===== */
.pw{display:flex;justify-content:center;padding-bottom:70px}
.pn{position:relative;width:min(calc(100% - 44px),560px);margin-top:84px;background:var(--paper);border:3px solid var(--gold);border-radius:38px;padding:54px 24px 50px;color:var(--ink);text-align:center}
.pn:before,.pn:after{content:"";position:absolute;left:36px;right:36px;height:46px;background:var(--paper);border:3px solid var(--gold)}
.pn:before{top:-44px;border-bottom:0;border-radius:26px 26px 0 0}
.pn:after{bottom:-44px;border-top:0;border-radius:0 0 26px 26px}
.pn>*{position:relative}
.pcl,.ppe{position:absolute!important;height:auto;z-index:3;pointer-events:none}
.pcl{width:190px}
.pcl.top{top:-92px}
.pcl.bot{bottom:-70px;width:150px}
.pcl.r{right:-30px}
.pcl.l{left:-30px;transform:scaleX(-1)}
.ppe{width:124px;top:46%}
.ppe.l{left:-46px}
.ppe.r{right:-46px;transform:scaleX(-1)}
.ph{font-size:22px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;margin-bottom:26px}
.dim{color:var(--navy)}

/* THÔNG TIN LỄ CƯỚI */
.pr{display:grid;grid-template-columns:1fr 1px 1fr;gap:14px;align-items:start;margin-bottom:34px}
.pr i{width:1px;height:112px;background:var(--ink);align-self:center}
.pr .m{font-size:14px;color:var(--navy);margin-bottom:10px}
.pr b{display:block;font-size:14px;font-weight:700;line-height:1.9;color:var(--ink)}
.pr small{display:block;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.6;color:var(--navy);margin-top:8px}
.ann{font-size:16px;line-height:1.7;text-transform:uppercase}
.pt{width:150px;height:150px;border-radius:50%;object-fit:cover;border:3px solid var(--gold);margin:30px auto 0;display:block}
.nm{font-size:clamp(34px,9.5vw,48px);margin-top:30px}
.tag{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--navy);margin-top:10px}
.amp{font-size:36px;margin:8px 0}
.cer{font-size:16px;text-transform:uppercase;line-height:1.7;margin:38px 0 6px}
.at{font-size:16px;text-transform:uppercase;letter-spacing:.06em}
.tm{font-size:44px;line-height:1.2;margin:16px 0}
.meta{display:flex;justify-content:center;gap:56px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--navy);margin-top:14px}
.dt{display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0}
.dt b{font-size:52px;font-weight:400;line-height:1}
.dt i{width:1px;height:40px;background:var(--ink)}
.dt div{display:flex;flex-direction:column;text-align:left;font-size:17px;line-height:1.5;text-transform:uppercase}
.lu{font-size:12.5px;text-transform:uppercase;color:var(--navy)}
.two{display:flex;gap:46px;justify-content:center;margin:30px 0}
.two small{display:block;font-size:14px;letter-spacing:.06em;text-transform:uppercase;color:var(--navy);margin-bottom:6px}
.two b{font-size:30px;font-weight:400}
.cdn{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 0 36px}
.cdn div{border:1px solid color-mix(in srgb,var(--ink) 40%,transparent);border-radius:8px;padding:14px 0}
.cdn b{display:block;font-size:28px;font-weight:400}
.cdn span{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--navy)}

/* ALBUM */
.cf{position:relative;height:430px;perspective:1100px;margin:0 auto}
.cf .s{position:absolute;left:50%;top:10px;width:230px;height:380px;margin-left:-115px;border-radius:18px;border:3px solid var(--gold);background-size:cover;background-position:center;transition:transform .6s,opacity .6s;cursor:pointer;box-shadow:0 20px 40px -20px rgba(60,0,0,.6)}
.cf .nv{position:absolute;top:50%;z-index:20;width:42px;height:42px;margin-top:-21px;border-radius:50%;border:0;background:var(--ink);color:var(--paper);font-size:22px;cursor:pointer}
.dots{display:flex;gap:10px;justify-content:center;margin-top:10px}
.dots button{width:10px;height:10px;border-radius:99px;border:0;padding:0;background:color-mix(in srgb,var(--ink) 30%,transparent);cursor:pointer;transition:width .3s}
.dots button.on{width:32px;background:var(--ink)}

/* LỊCH */
.cal{border:1px solid color-mix(in srgb,var(--ink) 50%,transparent);border-radius:14px;margin:0 auto 26px;max-width:340px;overflow:hidden}
.cal h3{padding:14px;font-size:17px;font-weight:600;border-bottom:1px solid color-mix(in srgb,var(--ink) 30%,transparent)}
.cal .g{display:grid;grid-template-columns:repeat(7,1fr);padding:0 8px 14px}
.cal .w{padding:10px 0;color:var(--navy);font-size:14px;border-bottom:3px solid var(--ink);margin-bottom:10px}
.cal i{font-style:normal;padding:11px 0;position:relative;font-size:16px}
.cal .on:before{content:"♥";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:42px;color:var(--ink)}
.cal u{position:relative;text-decoration:none}
.cal .on u{color:var(--paper);font-weight:600;font-size:14px}

/* LỊCH TRÌNH, DRESS, LƯU BÚT, QUÀ */
.tl{max-width:340px;margin:0 auto;position:relative}
.tl:before{content:"";position:absolute;left:50%;top:14px;bottom:14px;width:1px;background:var(--ink)}
.tl div{display:grid;grid-template-columns:1fr 24px 1fr;align-items:center;padding:17px 0;font-size:19px}
.tl div span:first-child{text-align:right;padding-right:18px;font-weight:600}
.tl div i{width:14px;height:14px;border-radius:50%;background:var(--ink);justify-self:center}
.tl div span:last-child{text-align:left;padding-left:18px}
.dc{display:flex;gap:26px;justify-content:center;margin-top:22px}
.dc i{width:54px;height:54px;border-radius:50%;border:1px solid color-mix(in srgb,var(--ink) 35%,transparent)}
.wish{border:1px solid color-mix(in srgb,var(--ink) 35%,transparent);border-radius:14px;padding:14px 18px;text-align:left;margin-top:12px}
.wish b{font-weight:600;font-size:16px}.wish p{font-size:15px;margin-top:4px;overflow-wrap:anywhere;color:var(--navy)}
.env{display:flex;justify-content:center;height:250px;align-items:center;cursor:pointer;background:none;border:0;margin:0 auto;color:inherit}
.env i{display:block;width:104px;height:200px;border-radius:6px;background:linear-gradient(145deg,#F8E3A6,#D9A93E);box-shadow:0 14px 30px -10px rgba(60,0,0,.5);position:relative}
.env i:before{content:"";position:absolute;left:0;right:0;top:0;height:60px;background:linear-gradient(145deg,#FBEDC0,#E6B957);clip-path:polygon(0 0,100% 0,50% 100%)}
.env i:nth-child(1){transform:rotate(-16deg) translateX(14px)}
.env i:nth-child(2){transform:rotate(14deg) translateX(-14px) scale(.9)}
.end{padding:10px 26px 90px;text-align:center}
.end p{font-size:34px;line-height:1.4;color:var(--txt)}

/* MODAL + NHẠC */
.modal{position:fixed;inset:0;z-index:70;background:rgba(20,0,3,.72);display:flex;align-items:center;justify-content:center;padding:20px}
.box{width:100%;max-width:380px;background:var(--paper);color:var(--ink);border:3px solid var(--gold);border-radius:16px;padding:26px;text-align:left}
.box label{display:block;font-size:14px;margin-bottom:14px}
.box input,.box textarea,.box select{width:100%;margin-top:4px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--ink) 40%,transparent);background:#fff;color:var(--navy);border-radius:8px;font:inherit}
.seg{display:flex;gap:10px;margin-bottom:14px}
.seg label{flex:1;margin:0;text-align:center;border:1px solid color-mix(in srgb,var(--ink) 40%,transparent);border-radius:8px;padding:9px 4px;cursor:pointer;font-size:14px}
.seg label.on{background:var(--ink);color:var(--paper)}
.seg input{position:absolute;opacity:0;width:0}
.qr{width:190px;height:190px;margin:14px auto;border:1px dashed var(--ink);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:12px;padding:12px;text-align:center}
.qr img{width:100%;height:100%;object-fit:contain;background:#fff}
.mus{position:fixed;right:18px;bottom:18px;z-index:60;width:46px;height:46px;border-radius:50%;border:2px solid var(--gold);background:var(--ink);color:var(--gold);cursor:pointer;display:flex;align-items:flex-end;justify-content:center;gap:3px;padding:14px 0;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.mus b{display:block;width:4px;border-radius:2px;background:var(--gold);height:6px}
.mus.on b{animation:eq 1s ease-in-out infinite alternate}
.mus.on b:nth-child(2){animation-delay:-.4s}.mus.on b:nth-child(3){animation-delay:-.7s}
@keyframes eq{from{height:5px}to{height:16px}}
@media (prefers-reduced-motion:reduce){
  .cover,.cf .s,.dots button,.shi,.mus.on b,.cr1,.cr2{transition:none;animation:none}
  .hart .crane{opacity:1;transform:none;animation:none!important}
}`;

const num = (d: Date, o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
const label = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, ...o }).format(d);

// Ảnh trang trí: thiếu file thì ẩn (hoặc hiện fallback), không để lại icon ảnh vỡ.
function Asset({ src, className, style, fallback = null }: { src: string; className?: string; style?: React.CSSProperties; fallback?: React.ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden className={className} style={style} onError={() => setBad(true)} />;
}

// Một mục = một tấm giấy kem. peony = hoa mẫu đơn ở mép; cloudTop / cloudBottom = mây ở mép trên / dưới.
type Side = "l" | "r";
function Panel({ title, peony, cloudTop, cloudBottom, children }: { title?: string; peony?: Side; cloudTop?: Side; cloudBottom?: Side; children: React.ReactNode }) {
  return (
    <section className="pw">
      <div className="pn">
        {cloudTop && <Asset src={IMG.cloud2} className={`pcl top ${cloudTop}`} />}
        {cloudBottom && <Asset src={IMG.cloud1} className={`pcl bot ${cloudBottom}`} />}
        {peony && <Asset src={IMG.peony} className={`ppe ${peony}`} />}
        {title && <h2 className="ph">{title}</h2>}
        {children}
      </div>
    </section>
  );
}

export default function SongHacTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toSongHacW(data), [data]);
  const th = { ...DEFAULTS, ...data.theme };
  const on = (k: string) => data.sections[k] !== false;

  const PHOTOS = data.media.photos.map((p) => p.url);
  const ART = data.media.hero_url; // tranh đôi hạc lớn (nếu có thì dùng thay ảnh mặc định)
  const COVER = data.media.cover_url;
  const MUSIC = data.media.music_url ?? "";
  const GROOM_IMG = data.media.groom_url;
  const BRIDE_IMG = data.media.bride_url;
  const N = PHOTOS.length || 7;

  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState(false); // hạc đang to ra, bìa chưa mở
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [left, setLeft] = useState<number | null>(null);
  const [a, setA] = useState(0);
  const [modal, setModal] = useState<null | "rsvp" | "wish" | number>(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const touch = useRef(0);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const [wish, setWish] = useState({ name: "", text: "" });
  const { wishes, send: sendWishApi, sending, error: wishError } = useWishes(data, preview);

  const d = useMemo(() => new Date(W.date), [W.date]);
  const y = num(d, { year: "numeric" }), m = num(d, { month: "numeric" }), day = num(d, { day: "numeric" });
  const weekday = label(d, { weekday: "long" });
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

  useEffect(() => () => clearTimeout(openTimer.current), []);

  const openCard = () => {
    if (opening || open) return;
    setOpening(true);
    // phát nhạc ngay lúc click vì trình duyệt chỉ cho phép khi có thao tác của khách
    if (MUSIC && audio.current) audio.current.play().then(() => setPlaying(true)).catch(() => {});
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    openTimer.current = setTimeout(() => setOpen(true), reduce ? 0 : 1000);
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
  const POS = data.media.photos.map((p) => p.pos ?? "50% 30%");

  const slide = (i: number): React.CSSProperties => {
    let o = i - a;
    if (o > N / 2) o -= N;
    if (o < -N / 2) o += N;
    const ab = Math.abs(o);
    return {
      background: PHOTOS[i] ? `url(${PHOTOS[i]}) center/cover` : `linear-gradient(${140 + i * 28}deg,#E9D3C4,#B5301F)`,
      transform: `translateX(${o * 58}%) translateZ(${-ab * 140}px) rotateY(${-o * 36}deg)`,
      opacity: ab > 2 ? 0 : 1 - ab * 0.28,
      zIndex: 10 - ab,
      pointerEvents: ab > 2 ? "none" : "auto",
    };
  };

  const dateBlock = (lead: string) => (
    <>
      <div className="meta"><span>{lead}</span><span>{weekday}</span></div>
      <div className="dt"><b>{dd}</b><i /><div><span>Tháng {mm}</span><span>{y}</span></div></div>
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

  const vars = {
    "--page": th.page, "--bg": th.bg, "--paper": th.paper, "--ink": th.ink, "--navy": th.navy,
    "--gold": th.gold, "--txt": th.txt, "--cover": th.cover, "--card": th.card,
  } as React.CSSProperties;

  return (
    <div className={`sh ${serif.variable} ${script.variable}`} style={vars}>
      <style>{CSS}</style>
      {MUSIC && <audio ref={audio} src={MUSIC} loop />}

      {/* BÌA */}
      <section className={`cover ${opening ? "opening" : ""} ${open ? "off" : ""}`} aria-hidden={open}
        style={COVER ? { background: `linear-gradient(rgba(60,0,8,.6),rgba(40,0,5,.8)),url(${COVER}) center/cover` } : undefined}>
        {SHI.map((x, i) => (
          <span key={i} className="shi" aria-hidden
            style={{ left: `${x.left}%`, top: `${x.top}%`, fontSize: x.size, opacity: x.op, ["--d" as string]: `${x.dur}s`, ["--dl" as string]: `${x.delay}s` }}>囍</span>
        ))}
         <div className="cd0">
          <div className="cd-in" aria-hidden>
            <div className="cd-pat" />
          </div>
          <Asset src={IMG.bird} className="cr1" />
          <Asset src={IMG.bird} className="cr2" />
          <Asset src={IMG.cloud1} className="cl1" />
          <Asset src={IMG.cloud2} className="cl2" />
          <div className="emb" aria-hidden><span>囍</span></div>
          <h1 className="script">{W.groom.short}</h1>
          <p className="script amp0">&amp;</p>
          <h1 className="script">{W.bride.short}</h1>
          <div className="orn" aria-hidden><i />❦<i /></div>
          <p className="dt0">{day} tháng {mm}, {y}</p>
          <p className="inv0">{T.invites}</p>
          <button className="btn pale" onClick={openCard} disabled={opening}>{T.open}</button>
          </div>
        </section>

      <main className="col">
        {/* ĐẦU THIỆP */}
        <section className={`hero ${open ? "go" : ""}`}>
          <Asset src={IMG.xi} className="xiimg" fallback={<span className="xi" aria-hidden>囍</span>} />
          <div className="hn">
            <span className="script bgamp" aria-hidden>&amp;</span>
            <h1 className="n1">{W.groom.short}</h1>
            <h1 className="n2">{W.bride.short}</h1>
          </div>
          <div className="hart" aria-hidden>
            {ART
              ? /* eslint-disable-next-line @next/next/no-img-element */ <img className="sun" src={ART} alt="" />
              : <Asset src={IMG.sun} className="sun" fallback={<i className="sun sunfb" />} />}
            <Asset src={IMG.cloud1} className="cc" />
            <Asset src={IMG.cloud2} className="cd" />
            <Asset src={IMG.peony} className="pe" />
            <div className="crane ca">
              <Asset src={IMG.craneA} className="cimg" fallback={<Asset src={IMG.bird} className="cimg" />} />
            </div>
            <div className="crane cb">
              <Asset src={IMG.craneB} className="cimg" fallback={<Asset src={IMG.bird} className="cimg" style={{ transform: "scaleX(-1)" }} />} />
            </div>
          </div>
        </section>

        {/* THÔNG TIN LỄ CƯỚI */}
        <Panel title={T.ceremonyInfo} peony="l" cloudTop="r" cloudBottom="r">
          <div className="pr">
            {[W.groom, W.bride].flatMap((p, i) => {
              const block = (
                <div key={`p${i}`}>
                  <p className="m">Ông Bà</p>
                  {p.parents.map((x) => <b key={x}>{x}</b>)}
                  {p.addr && <small>{p.addr}</small>}
                </div>
              );
              return i === 0 ? [block, <i key="sep" />] : [block];
            })}
          </div>
          <p className="ann">{T.announce[0]}<br />{T.announce[1]}</p>

          {GROOM_IMG && <img className="pt" src={GROOM_IMG} alt={W.groom.full} />}
          <h3 className="script nm">{W.groom.full}</h3>
          <p className="tag">{W.groom.rank || T.groom}</p>
          <p className="script amp">&amp;</p>
          {BRIDE_IMG && <img className="pt" src={BRIDE_IMG} alt={W.bride.full} />}
          <h3 className="script nm" style={{ marginTop: BRIDE_IMG ? 30 : 8 }}>{W.bride.full}</h3>
          <p className="tag">{W.bride.rank || T.bride}</p>

          <p className="cer">{W.ceremonyPlace || "Lễ thành hôn được cử hành tại tư gia"}</p>
          {dateBlock(`Vào lúc ${W.ceremonyTime}`)}
        </Panel>

        {/* ALBUM */}
        {on("album") && (
          <Panel title={T.gallery} cloudTop="r">
            <div className="cf"
              onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
              onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) setA((a + (dx < 0 ? 1 : N - 1)) % N); }}>
              <button className="nv" style={{ left: 0 }} onClick={() => setA((a + N - 1) % N)} aria-label="Ảnh trước">‹</button>
              {Array.from({ length: N }).map((_, i) => <div key={i} className="s" style={slide(i)} onClick={() => setA(i)} role="img" aria-label={`Ảnh cưới ${i + 1}`} />)}
              <button className="nv" style={{ right: 0 }} onClick={() => setA((a + 1) % N)} aria-label="Ảnh sau">›</button>
            </div>
            <div className="dots">{Array.from({ length: N }).map((_, i) => <button key={i} className={i === a ? "on" : ""} onClick={() => setA(i)} aria-label={`Đến ảnh ${i + 1}`} />)}</div>
          </Panel>
        )}

        {/* THÔNG TIN TIỆC CƯỚI */}
        <Panel title={T.receptionInfo} cloudTop="l">
          <p style={{ fontSize: 19, textTransform: "uppercase", marginBottom: 12 }}>{T.receptionAt}</p>
          {dateBlock(W.partyTime)}
          <div className="two">
            <div><small>{T.guestReception}</small><b>{W.guestTime}</b></div>
            <div><small>{T.reception}</small><b>{W.partyTime}</b></div>
          </div>

          {on("countdown") && (
            <>
              <h3 style={{ fontSize: 20, textTransform: "uppercase", margin: "40px 0 16px" }}>{T.countdown}</h3>
              <div className="cdn">{cdv.map((v, i) => <div key={i}><b>{String(v).padStart(2, "0")}</b><span>{T.units[i]}</span></div>)}</div>
            </>
          )}

          <div className="cal">
            <h3>Tháng {m} / {y}</h3>
            <div className="g">
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x) => <div key={x} className="w">{x}</div>)}
              {cells.map((c, i) => <i key={i} className={c === day ? "on" : ""}><u>{c || ""}</u></i>)}
            </div>
          </div>
          <a className="lnk" href={calUrl} target="_blank" rel="noreferrer">{T.addCal}</a>
          <div style={{ marginTop: 36 }}><button className="btn solid" onClick={() => setModal("rsvp")}>{T.rsvp}</button></div>
        </Panel>

        {/* ĐỊA ĐIỂM */}
        {on("map") && (
          <Panel title={T.venue}>
            <p style={{ fontSize: 19, fontWeight: 600 }}>{W.venue}</p>
            <p className="dim" style={{ margin: "6px 0 20px", fontSize: 15, lineHeight: 1.7 }}>{W.address}</p>
            <iframe title="Bản đồ" src={mapEmbed} loading="lazy" style={{ width: "100%", height: 230, border: 0, borderRadius: 12 }} />
            <div style={{ marginTop: 22 }}><a className="btn" href={mapUrl} target="_blank" rel="noreferrer">{T.directions}</a></div>
          </Panel>
        )}

        {/* DRESS CODE */}
        {on("dresscode") && (W.dress || W.dressColors.length > 0) && (
          <Panel title={T.dress} peony="r">
            {W.dress && <p className="dim">{W.dress}</p>}
            {W.dressColors.length > 0 && <div className="dc">{W.dressColors.map((c) => <i key={c} style={{ background: c }} />)}</div>}
          </Panel>
        )}

        {/* LỊCH TRÌNH */}
        {on("schedule") && W.schedule.length > 0 && (
          <Panel title={T.schedule}>
            <div className="tl">{W.schedule.map((x, i) => <div key={i}><span>{x.t}</span><i /><span>{x.n}</span></div>)}</div>
          </Panel>
        )}

        {/* LƯU BÚT */}
        {on("guestbook") && (
          <Panel title={T.guestbook} cloudTop="r">
            <button className="btn pill" onClick={sendWish} disabled={sending}>{T.sendWish}</button>
              {wishError && <p role="alert" style={{ color: "#c0392b", fontSize: 13 }}>{wishError}</p>}
            <div style={{ marginTop: 16 }}>{wishes.map((x, i) => <div className="wish" key={i}><b>{x.name}</b><p>{x.text}</p></div>)}</div>
          </Panel>
        )}

        {/* QUÀ MỪNG */}
        {on("gifts") && W.gifts.length > 0 && (
          <Panel title={T.gifts} peony="l" cloudBottom="l">
            <button className="env" onClick={() => setModal(0)} aria-label="Mở hộp quà mừng"><i /><i /></button>
            <p className="dim" style={{ marginTop: 8, fontSize: 15 }}>{T.tap}</p>
          </Panel>
        )}

        <section className="end">
          <p className="script">{W.closing || T.closing}</p>
        </section>
      </main>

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
                <h3 style={{ textAlign: "center", marginBottom: 18, fontSize: 18, textTransform: "uppercase", fontWeight: 700 }}>{T.rsvp}</h3>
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
            {modal === "wish" && (
              <>
                <h3 style={{ textAlign: "center", marginBottom: 18, fontSize: 18, textTransform: "uppercase", fontWeight: 700 }}>{T.sendWish}</h3>
                <label>Tên của bạn<input value={wish.name} onChange={(e) => setWish({ ...wish, name: e.target.value })} maxLength={150} /></label>
                <label>Lời chúc<textarea rows={4} value={wish.text} onChange={(e) => setWish({ ...wish, text: e.target.value })} maxLength={1000} /></label>
                <div style={{ textAlign: "center" }}><button className="btn solid" onClick={sendWish}>Gửi lời chúc</button></div>
              </>
            )}
            {typeof modal === "number" && W.gifts[modal] && (
              <>
                <div className="seg">
                  {W.gifts.map((g, i) => <label key={i} className={modal === i ? "on" : ""} onClick={() => setModal(i)}>{g.who}</label>)}
                </div>
                <div className="qr">{W.gifts[modal].qr ? <img src={W.gifts[modal].qr} alt="Mã QR" /> : "Chưa có ảnh QR"}</div>
                <p style={{ fontWeight: 600 }}>{W.gifts[modal].bank}</p>
                <p>{W.gifts[modal].no}</p>
                <p className="dim" style={{ fontSize: 14 }}>{W.gifts[modal].name}</p>
                <div style={{ marginTop: 18 }}><button className="btn" onClick={() => setModal(null)}>Đóng</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
    
  );
}