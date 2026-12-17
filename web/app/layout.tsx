import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains-mono" });

const TITLE = "Invoice Control — Maker/Checker Verification Demo";
const DESCRIPTION =
  "An interactive demo of the maker/checker pattern: one process decides an invoice verdict, and a second independently re-derives it from raw data to catch disagreements.";

/**
 * Absolute base for Open Graph URLs.
 * Vercel injects these at build time; localhost fallback is dev-only.
 */
const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL ?? null;
const metadataBase = productionUrl
  ? new URL(`https://${productionUrl}`)
  : new URL(`http://localhost:${process.env.PORT ?? 3000}`);

export const metadata: Metadata = {
  metadataBase,
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Invoice Control",
  keywords: ["maker checker", "separation of duties", "invoice approval", "independent verification", "four eyes principle", "Next.js"],
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Invoice Control",
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Invoice Control maker/checker demo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme'); if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';} document.documentElement.dataset.theme=t;}catch(e){}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
