"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { demoPath, type PublicTemplate } from "../catalog";
import TemplateArt from "../list-templates/TemplateArt";
import { Steps, RsvpSection, SwitchSection, Faq, Footer } from "../sections";

function SafeImg({ src, className, alt = "" }: { src: string; className?: string; alt?: string }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Ảnh có thể lỗi trước khi React hydrate, nên check lại một lần sau khi mount.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setBad(true);
  }, []);

  if (bad) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} className={className} onError={() => setBad(true)} />;
}

export default function HomePage() {
  // Mẫu thật lấy từ cùng API với trang danh sách mẫu.
  const [items, setItems] = useState<PublicTemplate[] | null>(null);

  useEffect(() => {
    fetch("/api/public/templates")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: { items: PublicTemplate[] }) => setItems(d.items))
      .catch(() => setItems([]));
  }, []);

  // Ảnh trong điện thoại: ảnh xem trước của mẫu đầu tiên có ảnh, không có thì /home/hero-1.jpg, không có nữa thì hiện thiệp dựng bằng code.
  const shot = items?.find((t) => t.thumbnail_url)?.thumbnail_url ?? "/home/hero-1.jpg";

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="hero-txt">
          <h1>Thiệp cưới online, nhập một lần, gửi cho mọi khách mời</h1>
          <p className="lede">Bạn điền thông tin một lần, hệ thống tạo một đường link. Gửi qua Zalo hay Messenger, khách mở trên điện thoại là xem được thiệp, bản đồ và gửi lời chúc.</p>
          <div className="cta">
            <Link href="/list-templates" className="btn lg">Tạo thiệp ngay</Link>
            <a href="/list-templates" className="btn ghost lg">Xem mẫu</a>
          </div>
          <p className="fine">Tạo miễn phí · Thử 3 ngày · Đẹp mới thanh toán</p>
        </div>

        <div className="device" aria-hidden>
          <div className="device-screen">
            <div className="invite">
              <span className="tc-seal lg">囍</span>
              <p className="eyebrow">Thân mời</p>
              <p className="nm">Minh Tuấn</p>
              <p className="and">và</p>
              <p className="nm">Ngọc Anh</p>
              <p className="when">17 tháng 1, 2027</p>
            </div>
            <SafeImg key={shot} src={shot} className="shot" />
          </div>
        </div>
      </section>

      {/* MẪU THIỆP */}
      <section id="mau" className="sec alt">
        <div className="wrap">
          <div className="sec-head">
            <h2>Mẫu thiệp cưới online</h2>
            <p className="dim">Mỗi mẫu một chất liệu và một không khí. Rê chuột vào mẫu để xem hết chiều dài thiệp.</p>
          </div>

          {items === null && <p className="dim">Đang tải</p>}
          {items?.length === 0 && <p className="dim">Chưa có mẫu nào để hiển thị.</p>}
          {items && items.length > 0 && (
            <ul className="row">
              {items.map((t, i) => (
                <li key={t.id} className="tcard">
                  {t.has_demo ? (
                    <Link href={demoPath(t.code)} target="_blank" rel="noreferrer" aria-label={`Xem demo ${t.name}`}>
                      <TemplateArt item={t} index={i} />
                      <p className="tcard-name">{t.name}</p>
                      {t.tags.length > 0 && <p className="tcard-sub">{t.tags.join(" · ")}</p>}
                    </Link>
                  ) : (
                    <div className="tcard-static">
                      <TemplateArt item={t} index={i} />
                      <p className="tcard-name">{t.name}</p>
                      <p className="tcard-sub">Chưa có demo</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="more"><a href="/list-templates" className="btn ghost">Xem tất cả mẫu</a></div>
        </div>
      </section>

      <Steps />
      <RsvpSection alt />
      <SwitchSection />
      <Faq alt />
      <Footer />
    </main>
  );
}