import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/layout/nav-bar";
import Footer from "@/components/layout/footer";
import { APP_NAME } from "@/lib/config";
import { ToastProvider } from "@/components/ui/toast-provider";

export const metadata: Metadata = {
  title: `${APP_NAME} | Find your next favorite`,
  description: "Discover products, get recommendations, and shop with confidence.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900 antialiased">
        <ToastProvider>
          <NavBar />
          <main className="mx-auto max-w-7xl space-y-12 px-5 py-8 sm:px-8 lg:space-y-14 lg:py-12">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
