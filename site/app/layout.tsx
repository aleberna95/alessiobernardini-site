import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import StructuredData from "@/components/StructuredData";
import { PostHogProvider } from "@/components/analytics/PostHogProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F7F9",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://alessiobernardini.dev"),
  title: {
    default: "Alessio Bernardini — Full Stack Developer",
    template: "%s — Alessio Bernardini",
  },
  description:
    "Full Stack Developer ad Ascoli Piceno. Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "full stack developer",
    "sviluppo software",
    "Ascoli Piceno",
    "agritech",
    "fintech",
    "mobilità elettrica",
  ],
  authors: [{ name: "Alessio Bernardini", url: "https://alessiobernardini.dev" }],
  creator: "Alessio Bernardini",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Alessio Bernardini — Full Stack Developer",
    description:
      "Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso.",
    url: "https://alessiobernardini.dev",
    siteName: "Alessio Bernardini",
    locale: "it_IT",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Alessio Bernardini — Full Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Alessio Bernardini — Full Stack Developer",
    description:
      "Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://eu.i.posthog.com" />
        <link rel="preconnect" href="https://eu-assets.i.posthog.com" crossOrigin="" />
      </head>
      <body>
        <StructuredData />
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
