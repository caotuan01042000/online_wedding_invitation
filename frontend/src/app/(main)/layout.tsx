import ContactButtons from "@/components/ContactButtons";
import Header from "@/components/Header";
import "@/styles/main.css";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mk">
      <Header />
      {children}
      <ContactButtons />
    </div>
  );
}