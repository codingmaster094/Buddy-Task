import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import { APP_CONFIG } from "@/config/app";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  metadataBase: new URL(APP_CONFIG.url),
  title: {
    default: "Task Buddy — Small breaks. Big difference.",
    template: "%s | Task Buddy",
  },
  description:
    "A calm desktop and mobile reminder buddy that pops up to remind you to drink water, eat lunch, take tea breaks, rest your eyes, and check emails.",
  manifest: "/manifest.json",
  openGraph: {
    title: "Task Buddy — Small breaks. Big difference.",
    description:
      "Friendly animated character popups for water, meals, tea, rest, and custom reminders on Windows and Web.",
    url: APP_CONFIG.url,
    siteName: "Task Buddy",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Task Buddy — Small breaks. Big difference.",
    description:
      "Friendly animated character popups for water, meals, tea, rest, and custom reminders.",
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: APP_CONFIG.name,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Windows, Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    softwareVersion: APP_CONFIG.version,
    url: APP_CONFIG.url,
  };

  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
