"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Playfair_Display, Lato, Great_Vibes } from "next/font/google";
import type { TemplateProps } from "@/types/invitation";
import { toVelureW } from "./adapter";
import { useScrollReveal } from "../../shared/useScrollReveal";
import { useWishes } from "../../shared/useWishes";

const heading = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--v-heading",
});
const body = Lato({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "700"],
  variable: "--v-body",
});
const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--v-script",
});

const DEFAULTS = {
  dark: "#1B3A2F",
  darker: "#0F2A21",
  cream: "#F7F3EB",
  gold: "#C9A96E",
  softGold: "#D4B896",
  muted: "#5C5C5C",
  sage: "#6B7F6E",
};

const LABELS = {
  rsvp: "Xác nhận tham dự",
  ceremony: "Lễ thành hôn",
  reception: "Tiệc cưới",
  timeline: "Lịch trình",
  dress: "Trang phục",
  gifts: "Hộp quà mừng",
  guestbook: "Lời chúc",
};

const CSS = `
.velure{min-height:100vh;padding:40px 20px 60px;color:var(--dark);font-family:var(--v-body),Arial,sans-serif;background:radial-gradient(circle at 20% 30%,rgba(201,169,110,.08),transparent 40%),radial-gradient(circle at 80% 70%,rgba(27,58,47,.1),transparent 45%),linear-gradient(160deg,#5A6E5D 0%,#6B7F6E 40%,#7A8E7C 100%)}
.velure *{box-sizing:border-box}
.velure h1,.velure h2,.velure h3,.velure h4,.velure p{margin:0}
.velure button,.velure input,.velure select,.velure textarea{font:inherit}
.velure button{cursor:pointer}
.v-heading{font-family:var(--v-heading),Georgia,serif}
.v-script{font-family:var(--v-script),cursive}
.v-brand{text-align:center;margin:0 auto 28px;letter-spacing:4px}
.v-brand h1{font:500 15px var(--v-heading),serif;color:#E8E0D0;letter-spacing:6px}
.v-brand p{font-size:10px;color:var(--soft-gold);margin-top:4px;letter-spacing:2px}
.v-panels{display:flex;gap:18px;max-width:1100px;width:100%;justify-content:center;align-items:stretch;margin:auto}
.v-panel{width:320px;min-width:0;min-height:640px;border-radius:28px;overflow:hidden;position:relative;display:flex;flex-direction:column;box-shadow:0 25px 50px -12px rgba(0,0,0,.35),0 0 0 1px rgba(201,169,110,.15);transition:transform .35s,box-shadow .35s}
.v-panel:hover{transform:translateY(-6px);box-shadow:0 32px 60px -12px rgba(0,0,0,.4),0 0 0 1px rgba(201,169,110,.25)}
.v-left{background:var(--dark);color:white}
.v-left-top{text-align:center;padding:36px 28px 20px;position:relative}
.v-monogram{width:56px;height:56px;border:1.5px solid var(--gold);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 18px;font:14px var(--v-heading),serif;letter-spacing:2px;color:var(--gold)}
.v-subtitle{font-size:10px;letter-spacing:3px;color:var(--soft-gold);margin-bottom:18px}
.v-names{font:500 32px/1.15 var(--v-heading),serif;letter-spacing:1px;overflow-wrap:anywhere}
.v-amp{display:block;font:26px var(--v-script),cursive;color:var(--gold);margin:2px 0}
.v-divider{width:60px;height:1px;background:var(--gold);margin:16px auto 12px}
.v-date{font-size:13px;letter-spacing:3px;color:var(--soft-gold)}
.v-day{font-size:11px;letter-spacing:2px;color:var(--soft-gold);opacity:.85;margin-top:4px;text-transform:uppercase}
.v-photo{margin:18px 20px 0;height:220px;border-radius:16px;overflow:hidden;position:relative;background:rgba(255,255,255,.08);box-shadow:0 8px 24px rgba(0,0,0,.25)}
.v-photo img{width:100%;height:100%;object-fit:cover;object-position:center 20%;display:block}
.v-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(15,42,33,.4),transparent 40%);pointer-events:none}
.v-photo-placeholder{height:100%;display:grid;place-items:center;color:var(--soft-gold);font:italic 14px var(--v-heading),serif}
.v-music{margin:16px 20px 24px;background:rgba(15,42,33,.85);border-radius:14px;padding:14px 16px 12px;text-align:center}
.v-song{font-size:12px;color:var(--soft-gold);margin-bottom:2px}
.v-artist{font-size:10px;color:#8A8A8A;margin-bottom:10px}
.v-progress{height:3px;background:#3A4A3F;border-radius:2px;position:relative;margin:0 8px 8px}
.v-progress:before{content:"";display:block;width:28%;height:100%;background:var(--gold);border-radius:2px}
.v-play{border:0;background:none;color:var(--soft-gold);font-size:9px;letter-spacing:1.5px;margin-top:6px;padding:3px}
.v-middle,.v-right{background:var(--cream);color:var(--dark)}
.v-middle-body{padding:28px 24px 20px;flex:1}
.v-section-title{font:500 15px var(--v-heading),serif;text-align:center;letter-spacing:1px;margin-bottom:6px}
.v-gold-line{width:50px;height:1px;background:var(--gold);margin:0 auto 20px}
.v-event{display:flex;gap:14px;margin-bottom:22px}
.v-event-icon{width:36px;height:36px;flex:0 0 36px;border-radius:50%;background:var(--dark);color:var(--gold);display:grid;place-items:center;font-size:15px}
.v-event-info h3{font-size:12px;font-weight:700;letter-spacing:.5px;margin-bottom:2px}
.v-time{font-size:13px;margin-bottom:3px}
.v-place{font-size:11px;color:var(--muted);line-height:1.45;overflow-wrap:anywhere}
.v-btn{display:inline-block;margin-top:8px;border:0;background:var(--dark);color:white;font-size:9px;letter-spacing:1px;padding:8px 14px;border-radius:20px;text-decoration:none;font-weight:700;transition:background .2s}
.v-btn:hover{background:#244a3c}
.v-timeline{margin-top:8px}
.v-timeline-item{display:flex;align-items:flex-start;gap:12px;position:relative;padding-bottom:14px}
.v-timeline-item:last-child{padding-bottom:0}
.v-timeline-dot{width:10px;height:10px;flex:0 0 10px;background:var(--gold);border-radius:50%;margin-top:4px;z-index:1}
.v-timeline-item:not(:last-child):before{content:"";position:absolute;left:4.5px;top:14px;bottom:0;width:1px;background:var(--gold);opacity:.5}
.v-timeline-content{display:flex;gap:10px;font-size:11px;min-width:0}
.v-timeline-time{font-weight:700;min-width:58px}
.v-timeline-event{color:var(--muted);overflow-wrap:anywhere}
.v-dress{text-align:center;margin-top:22px}
.v-dress h4{font:12px var(--v-heading),serif;margin-bottom:4px}
.v-dress p{font-size:11px;color:var(--muted);margin-bottom:10px}
.v-colors{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.v-color{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.08)}
.v-gift-band{background:var(--dark);color:white;padding:18px 20px 20px;text-align:center;margin-top:auto}
.v-gift-band h4{font-size:12px;letter-spacing:1.5px;color:var(--gold);margin-bottom:6px}
.v-gift-band p{font-size:10px;color:var(--soft-gold);line-height:1.5;margin-bottom:8px}
.v-gift-band button{border:0;background:none;color:var(--soft-gold);font-size:9px;letter-spacing:1px;padding:4px}
.v-rsvp-head{background:var(--dark);color:white;padding:28px 24px 22px;text-align:center;border-radius:0 0 24px 24px}
.v-rsvp-head h2{font:500 26px var(--v-heading),serif;margin-bottom:8px}
.v-rsvp-head p{font-size:10px;letter-spacing:1px;color:var(--soft-gold);line-height:1.5}
.v-rsvp-btn{display:inline-block;margin-top:14px;background:var(--gold);color:var(--dark);font-size:11px;font-weight:700;letter-spacing:1px;padding:10px 28px;border:0;border-radius:24px;transition:transform .2s}
.v-rsvp-btn:hover{transform:scale(1.03)}
.v-guest-info{padding:24px 24px 16px;flex:1}
.v-guest-info h3{font:13px var(--v-heading),serif;text-align:center;margin-bottom:6px}
.v-info-item{margin-bottom:16px}
.v-info-item h4{font-size:11px;font-weight:700;letter-spacing:.5px;margin-bottom:3px}
.v-info-item p{font-size:11px;color:var(--muted);line-height:1.45;padding-left:22px;overflow-wrap:anywhere}
.v-quote{text-align:center;padding:8px 20px 16px}
.v-quote .script{font:17px/1.35 var(--v-script),cursive;color:var(--gold);margin-bottom:6px}
.v-quote .normal{font-size:11px;color:var(--muted);line-height:1.4}
.v-thanks{text-align:center;padding:0 20px 12px}
.v-thanks h4{font:13px var(--v-heading),serif;margin-bottom:6px}
.v-thanks p{font-size:11px;color:var(--muted);line-height:1.4}
.v-bottom-photo{height:70px;margin:8px 28px;border-radius:12px;overflow:hidden;background:rgba(27,58,47,.08)}
.v-bottom-photo img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.v-signoff{text-align:center;font:16px var(--v-script),cursive;color:var(--dark);padding:0 12px 18px}
.v-modal{position:fixed;inset:0;z-index:100;background:rgba(8,22,17,.68);display:flex;align-items:center;justify-content:center;padding:18px}
.v-modal-box{width:100%;max-width:390px;max-height:90vh;overflow:auto;background:var(--cream);color:var(--dark);border:1px solid var(--gold);border-radius:18px;padding:24px}
.v-modal-box h3{font:600 18px var(--v-heading),serif;text-align:center;margin-bottom:18px}
.v-modal-box label{display:block;font-size:13px;margin-bottom:13px}
.v-modal-box input,.v-modal-box textarea,.v-modal-box select{display:block;width:100%;margin-top:5px;padding:10px 12px;border:1px solid rgba(27,58,47,.35);border-radius:8px;background:white;color:var(--dark)}
.v-modal-actions{display:flex;justify-content:center;gap:10px;margin-top:16px}
.v-choice{display:flex;gap:8px;margin:8px 0 16px}
.v-choice button{flex:1;padding:10px 6px;border:1px solid var(--gold);border-radius:8px;background:transparent;color:var(--dark);font-size:12px}
.v-choice button.active{background:var(--dark);color:white;border-color:var(--dark)}
.v-qr{width:190px;height:190px;margin:12px auto;border:1px dashed var(--gold);border-radius:12px;display:grid;place-items:center;padding:10px;font-size:12px;text-align:center}
.v-qr img{width:100%;height:100%;object-fit:contain}
.v-music-toggle{position:fixed;right:16px;bottom:16px;z-index:60;width:46px;height:46px;border-radius:50%;border:0;background:var(--dark);color:var(--gold);box-shadow:0 8px 24px rgba(0,0,0,.3)}
.v-rsvp-form{padding:18px 20px}
.v-rsvp-form input,.v-rsvp-form textarea{width:100%;padding:10px;border:1px solid rgba(27,58,47,.3);border-radius:8px;background:#fff;color:var(--dark);margin:6px 0 12px}
.v-wishes{display:grid;gap:8px;margin-top:12px;max-height:180px;overflow:auto}
.v-wish{background:#fff;border:1px solid rgba(201,169,110,.5);border-radius:9px;padding:10px;font-size:12px}
.v-wish b{display:block;margin-bottom:4px}
.v-error{font-size:12px;color:#b42318;margin-top:8px}
.v-reveal{opacity:0;transform:translateY(12px);transition:opacity .6s,transform .6s}
.v-reveal.v-visible{opacity:1;transform:none}
@media(max-width:1050px){.v-panels{gap:16px}.v-panel{width:300px}}
@media(max-width:760px){.velure{padding:24px 12px 40px}.v-panels{flex-direction:column;align-items:center}.v-panel{width:100%;max-width:340px;min-height:0}.v-left{min-height:640px}.v-middle,.v-right{min-height:620px}}
@media(prefers-reduced-motion:reduce){.v-panel,.v-reveal{transition:none}.v-reveal{opacity:1;transform:none}}
`;

function formatDateParts(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: "--  •  --  •  ----", weekday: "" };
  return {
    date: new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date).replaceAll("/", "  •  "),
    weekday: new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Ho_Chi_Minh",
      weekday: "long",
    }).format(date).toUpperCase(),
  };
}

function stamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function VelureTemplate({ data, preview }: TemplateProps) {
  const W = useMemo(() => toVelureW(data), [data]);
  const enabled = (key: string) => data.sections[key] !== false;
  const photos = data.media.photos.map((photo) => photo.url);
  const groomPhoto = data.media.groom_url || photos[0];
  const bridePhoto = data.media.bride_url || photos[1] || photos[0];
  const musicUrl = data.media.music_url ?? "";

  const [modal, setModal] = useState<null | "rsvp" | "gift" | number>(null);
  const [rsvp, setRsvp] = useState({ name: "", attend: "yes", guests: "1" });
  const [rsvpDone, setRsvpDone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useScrollReveal(root, ".v-reveal");

  const { wishes, send: sendWish, sending, error } = useWishes(data, preview);
  const [wishName, setWishName] = useState("");
  const [wishText, setWishText] = useState("");

  const dateParts = formatDateParts(W.date);
  const eventDate = useMemo(() => new Date(W.date), [W.date]);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const update = () => setRemaining(Math.max(0, eventDate.getTime() - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  const countdown = [
    Math.floor(remaining / 86400000),
    Math.floor((remaining % 86400000) / 3600000),
    Math.floor((remaining % 3600000) / 60000),
    Math.floor((remaining % 60000) / 1000),
  ];

  const openRsvp = () => {
    setRsvpDone(false);
    setModal("rsvp");
  };

  const submitRsvp = () => {
    if (!rsvp.name.trim()) return;
    // TODO: Kết nối endpoint RSVP khi backend hỗ trợ.
    setRsvpDone(true);
  };

  const submitWish = async () => {
    if (!wishName.trim() || !wishText.trim()) return;
    const ok = await sendWish(wishName.trim(), wishText.trim());
    if (ok) {
      setWishName("");
      setWishText("");
    }
  };

  const toggleMusic = async () => {
    const element = audio.current;
    if (!element) return;
    if (playing) {
      element.pause();
      setPlaying(false);
    } else {
      try {
        await element.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const mapUrl = W.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([W.venue, W.address].filter(Boolean).join(", "))}`;
  const [giftIndex, setGiftIndex] = useState(0);
  const gift = W.gifts[giftIndex];
  const monogram = `${W.groom.short?.charAt(0) || "S"} / ${W.bride.short?.charAt(0) || "D"}`;
  const rootStyle = {
    "--dark": DEFAULTS.dark,
    "--darker": DEFAULTS.darker,
    "--cream": DEFAULTS.cream,
    "--gold": DEFAULTS.gold,
    "--soft-gold": DEFAULTS.softGold,
    "--muted": DEFAULTS.muted,
    "--sage": DEFAULTS.sage,
  } as React.CSSProperties;

  return (
    <div ref={root} className={`velure ${heading.variable} ${body.variable} ${script.variable}`} style={rootStyle}>
      <style>{CSS}</style>
      {musicUrl && <audio ref={audio} src={musicUrl} loop preload="none" />}

      <header className="v-brand">
        <h1>VELURE</h1>
        <p>DIGITAL INVITATIONS</p>
      </header>

      <main className="v-panels">
        {/* PANEL 1 — BÌA THIỆP */}
        <section className="v-panel v-left">
          <div className="v-left-top">
            <div className="v-monogram">{monogram}</div>
            <p className="v-subtitle">WE&apos;RE GETTING MARRIED</p>
            <h2 className="v-names">
              {W.groom.short}
              <span className="v-amp">&amp;</span>
              {W.bride.short}
            </h2>
            <div className="v-divider" />
            <p className="v-date">{dateParts.date}</p>
            <p className="v-day">{dateParts.weekday}</p>
          </div>

          <div className="v-photo">
            {groomPhoto ? <img src={groomPhoto} alt={`${W.groom.full} & ${W.bride.full}`} /> : <div className="v-photo-placeholder">Our wedding day</div>}
          </div>

          {musicUrl && (
            <div className="v-music">
              <p className="v-song">Wedding soundtrack</p>
              <p className="v-artist">{playing ? "Now playing" : "A song for our day"}</p>
              <div className="v-progress" />
              <button className="v-play" onClick={toggleMusic}>{playing ? "PAUSE MUSIC" : "PLAY MUSIC DURING YOUR VISIT"}</button>
            </div>
          )}
          {!musicUrl && <div style={{ flex: 1 }} />}
        </section>

        {/* PANEL 2 — THÔNG TIN NGÀY CƯỚI */}
        <section className="v-panel v-middle">
          <div className="v-middle-body">
            <h2 className="v-section-title">THE BIG DAY</h2>
            <div className="v-gold-line" />

            <div className="v-event">
              <div className="v-event-icon">✦</div>
              <div className="v-event-info">
                <h3>{LABELS.ceremony.toUpperCase()}</h3>
                <p className="v-time">{W.ceremonyTime}</p>
                <p className="v-place">{W.ceremonyPlace || "Thông tin lễ cưới sẽ được cập nhật."}</p>
                {W.ceremonyPlace && <a className="v-btn" href={mapUrl} target="_blank" rel="noreferrer">VIEW LOCATION</a>}
              </div>
            </div>

            <div className="v-event">
              <div className="v-event-icon">✧</div>
              <div className="v-event-info">
                <h3>{LABELS.reception.toUpperCase()}</h3>
                <p className="v-time">{W.partyTime}</p>
                <p className="v-place">{W.venue || W.address ? <>{W.venue}{W.venue && W.address && <br />}{W.address}</> : "Thông tin địa điểm tiệc cưới sẽ được cập nhật."}</p>
                {(W.venue || W.address) && <a className="v-btn" href={mapUrl} target="_blank" rel="noreferrer">VIEW LOCATION</a>}
              </div>
            </div>

            {enabled("schedule") && W.schedule.length > 0 && (
              <>
                <h2 className="v-section-title" style={{ marginTop: 8 }}>TIMELINE</h2>
                <div className="v-gold-line" />
                <div className="v-timeline">
                  {W.schedule.map((item, index) => (
                    <div className="v-timeline-item v-reveal" key={`${item.time}-${index}`}>
                      <span className="v-timeline-dot" />
                      <div className="v-timeline-content">
                        <span className="v-timeline-time">{item.time}</span>
                        <span className="v-timeline-event">{item.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {enabled("dresscode") && (W.dress || W.dressColors.length > 0) && (
              <div className="v-dress">
                <h4>DRESS CODE</h4>
                {W.dress && <p>{W.dress}</p>}
                {W.dressColors.length > 0 && (
                  <div className="v-colors">
                    {W.dressColors.map((color, index) => <span key={`${color}-${index}`} className="v-color" style={{ background: color }} />)}
                  </div>
                )}
              </div>
            )}
          </div>

          {enabled("gifts") && W.gifts.length > 0 && (
            <div className="v-gift-band">
              <h4>A GIFT OF LOVE</h4>
              <p>Your presence is the greatest gift.<br />If you wish to give a token of love,<br />a contribution to our future means the world to us.</p>
              <button onClick={() => { setGiftIndex(0); setModal("gift"); }}>VIEW GIFT DETAILS →</button>
            </div>
          )}
        </section>

        {/* PANEL 3 — RSVP VÀ THÔNG TIN KHÁCH */}
        <section className="v-panel v-right">
          <div className="v-rsvp-head">
            <h2>RSVP</h2>
            <p>KINDLY CONFIRM YOUR ATTENDANCE</p>
            <button className="v-rsvp-btn" onClick={openRsvp}>YES, I&apos;LL BE THERE!</button>
          </div>

          <div className="v-guest-info">
            <h3>GUEST INFORMATION</h3>
            <div className="v-gold-line" />
            {W.guestTime && (
              <div className="v-info-item">
                <h4>🕰️ GIỜ ĐÓN KHÁCH</h4>
                <p>{W.guestTime}</p>
              </div>
            )}
            {W.venue && (
              <div className="v-info-item">
                <h4>📍 ĐỊA ĐIỂM</h4>
                <p>{W.venue}{W.address ? `, ${W.address}` : ""}</p>
              </div>
            )}
            {W.ceremonyPlace && (
              <div className="v-info-item">
                <h4>💍 LỄ THÀNH HÔN</h4>
                <p>{W.ceremonyPlace}</p>
              </div>
            )}
            {enabled("guestbook") && (
              <div className="v-info-item">
                <h4>💌 GỬI LỜI CHÚC</h4>
                <div className="v-rsvp-form">
                  <input value={wishName} onChange={(event) => setWishName(event.target.value)} placeholder="Tên của bạn" maxLength={150} />
                  <textarea value={wishText} onChange={(event) => setWishText(event.target.value)} placeholder="Lời chúc dành cho cô dâu chú rể" rows={3} maxLength={1000} />
                  <button className="v-btn" onClick={submitWish} disabled={sending}>{sending ? "SENDING..." : "SEND WISH"}</button>
                  {error && <p className="v-error" role="alert">{error}</p>}
                </div>
                {wishes.length > 0 && (
                  <div className="v-wishes">
                    {wishes.map((wish, index) => (
                      <div className="v-wish" key={`${wish.at}-${index}`}>
                        <b>{wish.name} · {stamp(wish.at)}</b>
                        <span>{wish.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="v-quote">
            <p className="script">In all the world, there is no<br />heart for me like yours.</p>
            <p className="normal">In all the world, there is no<br />love for you like mine.</p>
          </div>
          <div className="v-thanks">
            <h4>THANK YOU!</h4>
            <p>{W.closing || "We are grateful to have you in our lives and can't wait to celebrate together."}</p>
          </div>
          <div className="v-bottom-photo">
            {bridePhoto ? <img src={bridePhoto} alt={`${W.bride.full} & ${W.groom.full}`} /> : null}
          </div>
          <div className="v-signoff">With love, {W.groom.short} &amp; {W.bride.short}</div>
        </section>
      </main>

      {musicUrl && (
        <button className="v-music-toggle" onClick={toggleMusic} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>{playing ? "Ⅱ" : "♫"}</button>
      )}

      {modal !== null && (
        <div className="v-modal" role="presentation" onClick={() => setModal(null)}>
          <div className="v-modal-box" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            {modal === "rsvp" && (
              rsvpDone ? (
                <>
                  <h3>CẢM ƠN BẠN!</h3>
                  <p style={{ textAlign: "center" }}>Cảm ơn {rsvp.name}! Gia đình đã nhận được phản hồi của bạn.</p>
                  <div className="v-modal-actions"><button className="v-btn" onClick={() => setModal(null)}>ĐÓNG</button></div>
                </>
              ) : (
                <>
                  <h3>{LABELS.rsvp}</h3>
                  <label>Họ và tên<input value={rsvp.name} onChange={(event) => setRsvp({ ...rsvp, name: event.target.value })} /></label>
                  <div className="v-choice">
                    <button className={rsvp.attend === "yes" ? "active" : ""} onClick={() => setRsvp({ ...rsvp, attend: "yes" })}>Mình sẽ đến</button>
                    <button className={rsvp.attend === "no" ? "active" : ""} onClick={() => setRsvp({ ...rsvp, attend: "no" })}>Mình bận</button>
                  </div>
                  {rsvp.attend === "yes" && (
                    <label>Số người tham dự
                      <select value={rsvp.guests} onChange={(event) => setRsvp({ ...rsvp, guests: event.target.value })}>
                        {[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number} người</option>)}
                      </select>
                    </label>
                  )}
                  <div className="v-modal-actions"><button className="v-btn" onClick={submitRsvp}>GỬI XÁC NHẬN</button></div>
                </>
              )
            )}

            {modal === "gift" && gift && (
              <>
                <h3>GIFT OF LOVE</h3>
                {W.gifts.length > 1 && (
                  <div className="v-choice">
                    {W.gifts.map((item, index) => (
                      <button key={`${item.who}-${index}`} className={giftIndex === index ? "active" : ""} onClick={() => setGiftIndex(index)}>{item.who}</button>
                    ))}
                  </div>
                )}
                <div className="v-qr">{gift.qr ? <img src={gift.qr} alt="Mã QR chuyển khoản" /> : "Chưa có mã QR"}</div>
                <p style={{ textAlign: "center", fontWeight: 700 }}>{gift.bank}</p>
                <p style={{ textAlign: "center", marginTop: 6 }}>{gift.accountNo}</p>
                <p style={{ textAlign: "center", fontSize: 13, marginTop: 4 }}>{gift.accountName}</p>
                <div className="v-modal-actions"><button className="v-btn" onClick={() => setModal(null)}>ĐÓNG</button></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
