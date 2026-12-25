"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Me {
  username: string;
  full_name: string | null;
  role: "admin" | "user";
}

export default function Header() {
  const [me, setMe] = useState<Me | null>(null);
  const [loaded, setLoaded] = useState(false); // tránh nháy nút trước khi biết là admin
  const [menu, setMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch("/api/auth/me");

        if (res.ok) {
          const data = await res.json();
          setMe(data);
        }
      } catch (err) {
        console.error("Không thể lấy thông tin user:", err);
      } finally {
        setLoaded(true);
      }
    };

    fetchMe();
  }, []);

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const isAdmin = me?.role === "admin";
  const close = () => setMenu(false);

  return (
    <header className="top">
      <Link href="/" className="logo" onClick={close}>
          <Image
            src="/logo7.webp"
            alt="Tri Kỷ - Thiệp cưới online"
            width={260}
            height={150}
            priority
            className="logo-img"
          />
      </Link>

      <nav id="main-nav" className={menu ? "open" : ""}>
        <a href="/list-templates" onClick={close}>Mẫu thiệp</a>
        <a href="#buoc" onClick={close}>Cách làm</a>
        <a href="#faq" onClick={close}>Hỏi đáp</a>
      </nav>

      {/* Admin đăng nhập thì ẩn cả cụm: Xin chào / Đăng xuất */}
      {loaded && !isAdmin && (
        <div className="who">
          {me ? (
            <>
              <span className="hello">Xin chào, {me.full_name || me.username}</span>
              <button className="btn ghost sm" onClick={logout}>Đăng xuất</button>
            </>
          ) : (
            ''
          )}
        </div>
      )}

      <button
        className="menu-btn"
        aria-label={menu ? "Đóng menu" : "Mở menu"}
        aria-expanded={menu}
        aria-controls="main-nav"
        onClick={() => setMenu(!menu)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
          {menu ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 14h14" />}
        </svg>
      </button>
    </header>
  );
}