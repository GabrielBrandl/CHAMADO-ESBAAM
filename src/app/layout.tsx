import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: BRAND.fullName,
  description: BRAND.tagline,
  icons: {
    icon: [{ url: "/logo-uniesbam.png", type: "image/png" }],
    apple: "/logo-uniesbam.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
