import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  DM_Mono,
  Instrument_Serif,
  Source_Serif_4,
  Space_Grotesk,
} from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./landing-mocks.css";
import "./hub.css";
import { ToastProvider } from "@/components/hub/ui";
import { SessionProvider } from "@/lib/session";

const display = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const accent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-accent",
  display: "swap",
});
const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});
const ui = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ChoirHub — your choir, in one place",
  description:
    "Rehearsal times, songs and practice tracks for your part, attendance and notices for the whole choir.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${accent.variable} ${sans.variable} ${mono.variable} ${ui.variable}`}
    >
      <head>
        {/* Show the landing page intro once per session, before first paint. See components/Loader.tsx. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var s=sessionStorage;if(location.pathname==="/"&&!s.getItem("pf-loader-seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){s.setItem("pf-loader-seen","1");document.documentElement.dataset.loader="on"}}catch(e){}',
          }}
        />
      </head>
      <body>
        <SessionProvider>
          <ToastProvider>{children}</ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
