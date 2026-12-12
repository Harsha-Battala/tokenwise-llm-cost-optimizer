import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const description =
  "TokenWise finds the models that meet your quality bar and the pricing levers you are missing: prompt caching, batch pricing and routing. Then it shows your real monthly and annual savings.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "TokenWise â€” Make Every Token Count",
    template: "%s | TokenWise",
  },
  description,
  applicationName: "TokenWise",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "TokenWise",
    title: "TokenWise â€” Make Every Token Count",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenWise â€” Make Every Token Count",
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

