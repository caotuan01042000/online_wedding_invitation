import Image from "next/image";
import Link from "next/link";

// Các khối dùng chung cho trang chủ và trang danh sách mẫu.
const STEPS = [
  { n: 1, t: "Chọn mẫu", d: "Thiệp đậm chất Việt Nam, đổi mẫu lúc nào cũng được" },
  { n: 2, t: "Liên hệ với admin qua messenger hoặc Zalo", d: "Chọn liên hệ với admin qua messenger hoặc Zalo để nhập thông tin và tạo mẫu theo yêu cầu" },
  { n: 3, t: "Gửi thiệp", d: "Chia sẻ link qua Zalo, Messenger ngay lập tức" },
];

const FAQ = [
  ["Thiệp cưới online được sử dụng như thế nào?", "Bạn nhập thông tin một lần, hệ thống tạo ra một đường link. Gửi link cho khách, khách mở trên điện thoại để xem thiệp, xem bản đồ và gửi lời chúc."],
  ["Tôi có cần biết lập trình hay thiết kế không?", "Không. Bạn chỉ điền form và chọn mẫu, phần giao diện đã có sẵn."],
  ["Tôi cần chuẩn bị những thông tin gì?", "Tên và thông tin gia đình hai bên, giờ lễ, giờ tiệc, địa điểm, ảnh cưới, tài khoản nhận mừng cưới nếu có."],
  ["Có chỉnh sửa được sau khi xuất bản không?", "Có. Link thiệp giữ nguyên, khách luôn xem được bản mới nhất."],
];

const RSVP = [
  { name: "Gia đình cô Lan", st: "ok", label: "Có đến", n: 4 },
  { name: "Anh Hoàng Nam", st: "ok", label: "Có đến", n: 2 },
  { name: "Chị Thu Hà", st: "ok", label: "Có đến", n: 1 },
  { name: "Anh Minh Quân", st: "no", label: "Không đến", n: 0 },
  { name: "Bác Tư", st: "", label: "Chưa trả lời", n: 0 },
];

const cls = (alt?: boolean) => `sec${alt ? " alt" : ""}`;

export function Steps({ alt }: { alt?: boolean }) {
  return (
    <section id="buoc" className={cls(alt)}>
      <div className="wrap">
        <div className="sec-head">
          <h2>Làm thiệp cưới điện tử và quản lý khách mời</h2>
          <p className="dim">Giữ nét đẹp truyền thống, tiện lợi như thời hiện đại.</p>
        </div>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="tc-seal" aria-hidden>{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="after-steps">
          <Link href="/#" className="btn lg">Bắt đầu tạo thiệp</Link>
        </div>
      </div>
    </section>
  );
}

export function RsvpSection({ alt }: { alt?: boolean }) {
  return (
    <section className={cls(alt)}>
      <div className="wrap split">
        <div>
          <span className="soon">Sắp có</span>
          <h2>Biết ai sẽ đến, tiệc cưới nhẹ tênh</h2>
          <p className="dim">Gửi lời mời thật trang trọng, rồi yên tâm chuẩn bị. Khỏi phải lục tin nhắn đếm ai đi ai không.</p>
          <ul className="ticks">
            <li>Khách xác nhận có đến hay không, kèm số người đi cùng</li>
            <li>Khách gửi lời chúc ngay trên thiệp</li>
            <li>Xem tổng số khách và danh sách phản hồi trong nháy mắt</li>
            <li>Xuất danh sách ra CSV</li>
          </ul>
        </div>
        <div className="panel" aria-hidden>
          <div className="panel-head"><h3>Phản hồi của khách</h3><span>Minh họa</span></div>
          <ul className="rsvp-list">
            {RSVP.map((r) => (
              <li key={r.name}>
                <span>{r.name}</span>
                <span className={`st ${r.st}`}>{r.label}</span>
                <span className="n">{r.n || ""}</span>
              </li>
            ))}
          </ul>
          <p className="panel-foot"><b>7</b> người dự tiệc</p>
        </div>
      </div>
    </section>
  );
}

function Mini({ ink }: { ink?: boolean }) {
  return (
    <div className={`invite sm${ink ? " ink" : ""}`}>
      <span className="tc-seal sm" aria-hidden>囍</span>
      <p className="eyebrow">Thân mời</p>
      <p className="nm">Minh Tuấn</p>
      <p className="and">và</p>
      <p className="nm">Ngọc Anh</p>
      <p className="when">17 tháng 1, 2027</p>
    </div>
  );
}

export function SwitchSection({ alt }: { alt?: boolean }) {
  return (
    <section className={cls(alt)}>
      <div className="wrap split">
        <div>
          <h2>Đổi mẫu không cần nhập lại thông tin</h2>
          <p className="dim">Chọn mẫu khác bất cứ lúc nào. Tên, ngày giờ, địa điểm và ảnh cưới đều được giữ nguyên, chỉ có thiết kế thay đổi.</p>
          <ul className="ticks">
            <li>Mọi thông tin đã nhập được giữ nguyên</li>
            <li>Đổi bao nhiêu lần cũng được</li>
            <li>Link thiệp đã gửi không đổi, khách vẫn xem được bản mới nhất</li>
          </ul>
          <div className="cta">
            <Link href="/Ê" className="btn">Tạo thiệp</Link>
            <a href="/list-templates" className="btn ghost">Xem tất cả mẫu</a>
          </div>
        </div>
        <div className="pair" aria-hidden>
          <figure><div className="frame"><Mini /></div><figcaption>Mẫu giấy kem</figcaption></figure>
          <figure><div className="frame"><Mini ink /></div><figcaption>Mẫu xanh đậm</figcaption></figure>
        </div>
      </div>
    </section>
  );
}

export function Faq({ alt }: { alt?: boolean }) {
  return (
    <section id="faq" className={cls(alt)}>
      <div className="wrap">
        <div className="sec-head"><h2>Câu hỏi thường gặp</h2></div>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="brand">
          <Image
            src="/logo7.webp"
            alt="Tri Kỷ - Thiệp cưới online"
            width={260}
            height={150}
            priority
            className="logo-img"
          />
          <p>Thiệp cưới online cho gia đình Việt, không cần kỹ năng thiết kế.</p>
        </div>
        <small>© {new Date().getFullYear()} Tri Kỷ</small>
      </div>
    </footer>
  );
}
