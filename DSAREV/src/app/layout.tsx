import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { TopNav } from "@/components/TopNav";
import { ClientOnly } from "@/components/ClientOnly";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DSA REV — revision-first Java DSA tracker",
  description:
    "Revision-first practice platform for your Java solutions repo — automatically synced, with a built-in editor that runs Java locally and stats that show what to revise next.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClientOnly>
          <Suspense
            fallback={
              <div className="h-14 shrink-0 border-b border-line bg-background/80" />
            }
          >
            <TopNav />
          </Suspense>
          <div className="flex-1 flex flex-col">{children}</div>
        </ClientOnly>
      </body>
    </html>
  );
}
