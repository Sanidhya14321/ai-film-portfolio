import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans-face" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: { default: "Sanidhya Vats, video designer", template: "%s, a film by Sanidhya Vats" },
  description: "Product films, launch videos, explainers and social ads by Sanidhya Vats.",
  openGraph: { images: ["/films/salt.jpg"] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={sans.variable}><body>{children}</body></html>;
}
