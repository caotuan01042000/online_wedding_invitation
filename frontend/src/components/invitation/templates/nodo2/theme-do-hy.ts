/* Theme ĐỎ HỶ toàn thiệp cho mẫu thiệp Nơ Đỏ. Đặt cùng thư mục với file template.
   Đỏ son #B3121B · Đỏ đậm #7F0710 · Vàng kim #E8B64C · Vàng nhạt #FFE3A3 · Kem #FFF1D6 */

export const RED_DEFAULTS = { primary: "#B3121B", deep: "#7F0710" };

export const RED_CSS = `
/* ---- Biến màu chung ---- */
.nd .ndc-root{--cream:#FFF6E8;--rose:#F2C4B5;--gold:#9A6A12;--tx-ink:#4A1512;--tx-soft:#8C4A40;--tx-card:#FFFBF4;--tx-line:#F1D3B8;--tx-on-accent:#FFF6E8;--ib-bubble:#FFE3DC;--ib-bubble-fg:#7F0710;--ib-heart:#D7192A}
.nd .nds-shell{--tbg:#9E0B14!important}
.nd .ndk{--dk-ring:#E8B64C!important;--dk-border:1.5px solid #F3D48A!important}

/* ---- Màn mở thiệp và ảnh bìa: nền đỏ, chữ vàng ---- */
.nd .ndc-gate,.nd .ndc-cover{background:radial-gradient(120% 80% at 50% 35%,#C9151F 0,var(--wine) 45%,var(--wine-d) 100%)}
.nd .ndc-cover{border-bottom:3px solid #E8B64C}
.nd .ndc-gTo,.nd .ndc-gDate,.nd .ndc-coverK{color:#FFE9BD}
.nd .ndc-gTo b,.nd .ndc-gNames,.nd .ndc-open+.ndl-hint,.nd .ndc-coverNames,.nd .ndc-ticker span{color:#FFE3A3}
.nd .ndc-gNames em,.nd .ndc-coverNames em{color:#E8B64C}
.nd .ndc-coverDate{color:#FFE3A3;text-shadow:0 2px 8px rgba(60,0,4,.45)}
.nd .ndc-coverFrame:after{border-color:#E8B64C}
.nd .ndc-coverPh{box-shadow:0 18px 32px -16px rgba(50,0,4,.7)}
.nd .ndl-art:focus-visible{outline-color:#FFE3A3}

/* ---- Thân thiệp ---- */
.nd .ndc-tint{background:linear-gradient(180deg,rgba(201,21,31,0),rgba(201,21,31,.09) 20%,rgba(201,21,31,.09) 80%,rgba(201,21,31,0))}
.nd .ndc-arch{box-shadow:0 16px 28px -16px rgba(127,7,16,.55),0 0 0 2px #E8B64C}
.nd .ndc-letter{box-shadow:0 0 0 2px #E8B64C,0 10px 24px -10px rgba(127,7,16,.45)}
.nd .ndc-letterNames em{color:#B8860B}
.nd .ndl-cer,.nd .ndl-cal{border-color:#E8B64C}

/* ---- Hồi âm, mừng cưới ---- */
.nd .ndc-form{box-shadow:0 26px 40px -26px rgba(127,7,16,.55),inset 0 0 0 6px #FFFBF4,inset 0 0 0 7px #E8B64C}
.nd .ndc-formSeal{background:radial-gradient(circle at 35% 30%,#E5323D,#8E0912);color:#FFE3A3}
.nd .ndc-form .ndl-choice button.on{background:linear-gradient(160deg,#D7192A,#8E0912);color:#FFE3A3}
.nd .ndc-envLabel{color:#FFE3A3;border:1px solid #E8B64C}
.nd .ndc-spark{color:#D79A1E}

/* ---- Trang kết ---- */
.nd .ndc-fin .ndl-fin-ov{background:linear-gradient(180deg,var(--cream) 0,rgba(255,246,232,.6) 12%,rgba(255,246,232,0) 30%,rgba(127,7,16,0) 45%,rgba(127,7,16,.92) 100%)}
.nd .ndc-finK{color:#FFE3A3}
.nd-lb{background:rgba(48,3,7,.95)}

/* ---- Làm ảnh nơ, phong bì tươi hơn ---- */
.nd .ndc-bow,.nd .ndc-coverBow,.nd .ndc-formBow{filter:saturate(1.35) brightness(1.08) drop-shadow(0 6px 8px rgba(50,0,4,.35))}
.nd .ndc-env,.nd .ndc-envImg{filter:saturate(1.3) brightness(1.06) drop-shadow(0 18px 22px rgba(50,0,4,.35))}

/* ================= ĐỎ TOÀN THIỆP ================= */
.nd .ndc-root{--wine:#FFE3A3!important;--wine-d:#7F0710!important;--tx-accent:#E8B64C!important;--ib-accent:#E8B64C!important;--cream:#8E0912;--rose:rgba(232,182,76,.55);--gold:#E8B64C;--tx-ink:#FFF1D6;--tx-soft:#F7CFA6;--tx-card:#8E0912;--tx-line:rgba(232,182,76,.45);--tx-on-accent:#7F0710;--ib-on-accent:#7F0710;background:var(--paper,none) center top/100% auto repeat-y,#A90F19;background-blend-mode:multiply}
.nd .ndk{--dk-bg:#E8B64C!important;--dk-fg:#7F0710!important}
.nd .ndc-gate,.nd .ndc-cover{background:radial-gradient(120% 80% at 50% 35%,#C9151F 0,#A90F19 45%,#7F0710 100%)}
.nd .ndc-tint{background:linear-gradient(180deg,rgba(70,0,6,0),rgba(70,0,6,.28) 20%,rgba(70,0,6,.28) 80%,rgba(70,0,6,0))}
.nd .ndc-music{color:#7F0710}

/* Chỗ vẫn nền sáng thì chữ phải đỏ đậm */
.nd .ndc-letterNames,.nd .ndc-keepNote{color:#7F0710}
.nd .ndb-card-from{color:#9E0B14}
.nd .ndc-arch{background:#FFE9BD}

/* Lịch trình, hồi âm, mừng cưới */
.nd .ndc-prog.ndl-prog>li{background:#8E0912;border-color:#E8B64C}
.nd .ndc-prog.ndl-prog>li:nth-child(2n){background:#7F0710}
.nd .ndc-form{background:#8E0912;border-color:#E8B64C;box-shadow:0 26px 40px -26px rgba(40,0,3,.8),inset 0 0 0 6px #8E0912,inset 0 0 0 7px #E8B64C}
.nd .ndc-form .ndl-choice button{background:#7F0710;color:#FFE3A3}
.nd .ndc-form .ndl-choice button.on{background:linear-gradient(160deg,#FFE3A3,#E8B64C);color:#7F0710}
.nd .ndc-envLabel{color:#7F0710}
.nd .ndc-spark{color:#FFE3A3}
.nd .ndl-err{color:#FFD9CC}
.nd .ndc-fin .ndl-fin-ov{background:linear-gradient(180deg,#A90F19 0,rgba(169,15,25,.6) 12%,rgba(169,15,25,0) 30%,rgba(127,7,16,0) 45%,rgba(127,7,16,.92) 100%)}
`;