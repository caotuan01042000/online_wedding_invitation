import { Be_Vietnam_Pro, Newsreader } from "next/font/google";
import "./globals.css";

// Giao diện: Be Vietnam Pro (vẽ cho tiếng Việt). Tiêu đề lớn: Newsreader.
const ui = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const head = Newsreader({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500"],
  variable: "--font-newsreader",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${ui.variable} ${head.variable}`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}