import type { Metadata, Viewport } from "next";
import { BabyProvider } from "@/components/baby-provider";
import { FeedbackButton } from "@/components/feedback-button";
import { ServiceWorker } from "@/components/service-worker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baby ideas",
  description: "One simple play idea for right now, using things you already have at home.",
  appleWebApp: { capable: true, title: "Baby ideas", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fffbeb",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-amber-100 text-slate-800 antialiased">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-amber-50 shadow-sm">
          <main className="flex flex-1 flex-col p-5">
            <BabyProvider>{children}</BabyProvider>
            <ServiceWorker />
          </main>
          <FeedbackButton />
        </div>
      </body>
    </html>
  );
}
