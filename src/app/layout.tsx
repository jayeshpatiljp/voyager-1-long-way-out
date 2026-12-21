import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

const SITE_URL = "https://voyager-1-long-way-out.vercel.app";

export const viewport: Viewport = {
  themeColor: "#080a0d",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VOYAGER 1 — The Long Way Out | Interactive 3D Space Documentary",
    template: "%s | VOYAGER 1 — The Long Way Out",
  },
  description:
    "An independent interactive 3D space documentary about NASA's Voyager 1 mission: its 1977 launch, planetary encounters, Pale Blue Dot, heliopause crossing, Golden Record, and interstellar trajectory.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "VOYAGER 1 — The Long Way Out",
    title: "VOYAGER 1 — The Long Way Out",
    description:
      "An interstellar journey. A message from Earth. Explore NASA's Voyager 1 mission in interactive 3D.",
    images: [
      {
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00029/PIA00029.jpg?fit=clip&w=1800",
        width: 1800,
        height: 1200,
        alt: "Voyager 1 photograph of Jupiter and its Great Red Spot (NASA / JPL-Caltech)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VOYAGER 1 — The Long Way Out",
    description:
      "An independent interactive 3D documentary about NASA's Voyager 1 mission into interstellar space.",
    images: [
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00029/PIA00029.jpg?fit=clip&w=1800",
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VOYAGER 1 — The Long Way Out",
    url: SITE_URL,
    description:
      "An independent educational 3D space documentary about NASA's Voyager 1 mission.",
    about: {
      "@type": "Thing",
      name: "Voyager 1",
      sameAs: "https://science.nasa.gov/mission/voyager/voyager-1/",
    },
  };

  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${dmMono.variable} ${playfair.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://assets.science.nasa.gov" />
        <link rel="preconnect" href="https://science.nasa.gov" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#080a0d] text-[#e9e5db] antialiased selection:bg-[#d5b578]/30 selection:text-[#e9e5db]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="grain-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
