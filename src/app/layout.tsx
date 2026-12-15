import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baby Ideas",
  description: "One simple play idea for right now, matched to what your baby is doing.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fffbeb",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-amber-100 text-stone-800 antialiased">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-amber-50 shadow-sm">
          <main className="flex flex-1 flex-col px-5 py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
