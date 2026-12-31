import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata = {
  title: "TaskFlow — Simple Task Management",
  description: "Aplikasi manajemen task sederhana dengan Next.js, FastAPI, PostgreSQL, dan AI Assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#F7F8FC] text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
