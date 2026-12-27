import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SiteAnalyticsTracker } from "@/components/analytics/site-analytics-tracker";
import { MotionProvider } from "@/components/motion/motion-provider";
import { CssChunkGuard } from "@/components/system/css-chunk-guard";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#07140D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aestrajets.com"),
  title: {
    default: "Aestra Jets | Connecting Aviation's Finest",
    template: "%s | Aestra Jets",
  },
  description:
    "Connecting Aviation's Finest. Verified pilots. Verified crew. Global standards. Aestra Jets is a private aviation workforce marketplace connecting verified aviation professionals with discerning operators worldwide.",
  applicationName: "Aestra Jets",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  appleWebApp: {
    capable: true,
    title: "Aestra Jets",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "Aestra Jets | Connecting Aviation's Finest",
    description:
      "Private aviation workforce marketplace connecting verified pilots, cabin crew, and aviation specialists with discerning operators.",
    siteName: "Aestra Jets",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aestra Jets | Connecting Aviation's Finest",
    description:
      "On-demand verified pilots, cabin crew, and aviation specialists for private aviation.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable}`}
      style={{ backgroundColor: "#07140d", color: "#f2eee3" }}
    >
      <body
        className="min-h-screen bg-forest-deep text-ivory font-sans antialiased selection:bg-gold-antique/30 selection:text-gold-champagne"
        style={{ backgroundColor: "#07140d", color: "#f2eee3", margin: 0 }}
      >
        <CssChunkGuard />
        <MotionProvider>
          <SiteAnalyticsTracker />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
