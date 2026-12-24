/* Theme ĐỎ HỶ toàn thiệp cho mẫu Tạp Chí. Đặt cùng thư mục với file template.
   Đỏ son #A90F19 · Đỏ đậm #7F0710 · Vàng kim #E8B64C · Vàng nhạt #FFE3A3 · Kem #FFF1D6 */

export const RED_CSS = `
/* ---- Biến màu ---- */
.tc .tcc-root{--tx-ink:#FFF1D6;--tx-soft:#F7CFA6;--tx-card:#8E0912;--tx-line:rgba(232,182,76,.45);--tx-bg:#8E0912;--tx-on-accent:#7F0710;--tx-accent:#E8B64C!important;--tx-gold:#E8B64C!important;background-color:#A90F19}
.tc .tcs-shell{--tbg:#9E0B14!important}
.tc .tck{--dk-bg:#E8B64C!important;--dk-fg:#7F0710!important;--dk-ring:#FFE3A3!important;--dk-border:1.5px solid #FFE3A3!important}

/* ---- Màn mở, bìa, ảnh nền, trang cuối ---- */
.tc .tcc-gate{color:#FFF1D6;background-color:#A90F19;background-image:radial-gradient(ellipse at 50% 42%,#C9151F,#7F0710 90%)}
.tc .tcc-gate:before{border-color:#E8B64C}
.tc .tcc-cover{background:#7F0710}
.tc .tcc-coverShade{background:linear-gradient(180deg,rgba(127,7,16,.55),transparent 30%,transparent 47%,rgba(127,7,16,.9))}
.tc .tcc-coverNames h1 i,.tc .tcc-finaleNames i{color:#FFE3A3}
.tc .tcc-photoInterlude .tcx-bleed-ov{background:linear-gradient(180deg,rgba(127,7,16,.2),rgba(127,7,16,.75))!important}
.tc .tcc-finale .tcl-fin-ov{background:linear-gradient(180deg,rgba(127,7,16,.1) 20%,rgba(127,7,16,.93))}

/* ---- Nền các trang ---- */
.tc .tcc-root .tcc-page{background-color:#A90F19;border-bottom-color:rgba(232,182,76,.45)}
.tc .tcc-root .tcc-familiesPage,.tc .tcc-root .tcc-celebration,.tc .tcc-root .tcc-giftPage{background-color:#8E0912}

/* ---- Chữ ---- */
.tc .tcc-root :is(.tcl-h h2,.tcc-gateNames,.tcc-familiesPage .tcl-fam-side b,.tcc-familiesPage .tcl-pname,.tcc-storyItem h3,.tcc-ceremonies .tcl-cer h3,.tcc-calendar .tcl-cal-head b,.tcc-venue h3,.tcc-program b,.tcc-pullQuote,.tcl-sheet h3){color:#FFE3A3}
.tc .tcc-root :is(.tcl-kick,.tcc-gateIssue,.tcc-gateNames i,.tcc-dropCap,.tcc-eyebrow,.tcc-signatureLine,.tcc-pullQuote>span,.tcc-familiesPage .tcl-fam-label,.tcc-familiesPage .tcl-role,.tcc-guestLine b,.tcc-ceremonies .tcl-cer-time,.tcc-ceremonies .tcl-cer-date b,.tcc-countdown b,.tcc-program time,.tcc-guestbook .tcl-msg){color:#E8B64C}
.tc .tcc-root :is(.tcc-gateDate,.tcc-folio,.tcc-letterCopy,.tcc-familiesPage .tcl-fam-side small,.tcc-guestLine,.tcc-albumNote,.tcc-ceremonies .tcl-cer-date span,.tcc-countdown span,.tcc-venue p,.tcc-program span){color:#F7CFA6}
.tc .tcc-root .tcc-folio{border-bottom-color:#E8B64C}

/* ---- Khung ảnh viền vàng ---- */
.tc .tcc-root :is(.tcc-gatePhoto,.tcc-coverPhoto,.tcc-album .tcl-af-it,.tcc-familiesPage .tcl-pp){border-color:#FFE3A3}
.tc .tcc-root .tcc-portrait{background:#FFE3A3}
.tc .tcc-root .tcc-portrait figcaption{color:#7F0710}
.tc .tcc-root .tcc-familiesPage .tcl-amp{background:#8E0912;border-color:#E8B64C;color:#FFE3A3}

/* ---- Các thẻ ---- */
.tc .tcc-root :is(.tcc-ceremonies .tcl-cer,.tcc-countdown>div,.tcc-calendar,.tcc-venue,.tcc-giftBox,.tcc-guestbook,.tcc-giftBox .tcl-gift-card,.tcc-program i){background:#7F0710;border-color:#E8B64C}
.tc .tcc-root .tcc-calendar .tcl-cal-d.on{background:#E8B64C;color:#7F0710}
.tc .tcc-root .tcc-calendarMark{color:#7F0710}

/* ---- Nút: nền vàng, chữ đỏ ---- */
.tc .tcc-root :is(.tcc-openButton,.tcc-venue .tcl-btn,.tcc-guestbook .tcl-btn,.tcc-giftBox .tcl-tabs button.on){background:#E8B64C;border-color:#E8B64C;color:#7F0710!important}
.tc .tcc-root .tcc-venue .tcl-btn.tcl-ghost{background:transparent;color:#FFE3A3!important}

/* ---- Hộp viết lời chúc ---- */
.tc .tcc-root .tcl-sheet-in{background:#8E0912}
.tc .tcc-root .tcl-err{color:#FFD9CC}
`;
