import type { Metadata } from "next";
import { EB_Garamond, Inter, Amiri, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import "../styles/design-system.css";
import "../styles/theme.css";
import { ThemeWrapper } from "./theme-wrapper";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-eb-garamond",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

// Urdu translation in the reader. Not preloaded: only fetched when Urdu is on the page.
const urdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-urdu",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "The Quran Guide — Your Quran Companion",
  description: "Read, understand, and live the Holy Quran with surah insights, word-by-word translation, and audio recitation.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${ebGaramond.variable} ${amiri.variable} ${urdu.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("tqg-theme");if(/^(light|sepia)$/.test(t))document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body>
        <ThemeWrapper>{children}</ThemeWrapper>
      </body>
    </html>
  );
}
