import type { Metadata, Viewport } from "next";
import { Inter, PT_Serif } from "next/font/google";
import { company } from "@/config/company";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const ptSerif = PT_Serif({
  variable: "--font-pt-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: "Listing Studio", template: "%s | Listing Studio" },
  description: `Listing copy for ${company.name} agents.`,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#071c5d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${ptSerif.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
