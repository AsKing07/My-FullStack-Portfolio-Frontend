import type { Metadata, Viewport } from "next";
import { Mona_Sans } from 'next/font/google'
import { ThemeProvider } from "@/providers/theme_provider";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next"
import { headers } from "next/headers";

import "@radix-ui/themes/styles.css";
import "../styles/globals.css";
import { Theme } from "@radix-ui/themes";
import Script from "next/script";
import { MotionProvider } from "@/components/ui/motion";

// Titrage : Mona Sans (axe de largeur pour les titres élargis). La lecture reste en police système.
const mona = Mona_Sans({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-mona', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://charbelsnn.com'),

  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
    shortcut: '/logo.png',
  },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f5f7' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d11' },
  ],
  colorScheme: 'light dark',
};

export default async function RootLayout({ children }: { readonly children: React.ReactNode }) {
  const headersList = await headers();
  const locale = headersList.get('X-NEXT-INTL-LOCALE') ?? 'en';

  return (
    <html lang={locale} suppressHydrationWarning className={mona.variable}>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Theme accentColor="indigo" grayColor="slate" radius="large" scaling="100%" className="bg-background">
            <MotionProvider>
              {children}
            </MotionProvider>
            <Analytics />
            <Toaster position="top-center" closeButton duration={4000} />
          </Theme>
        </ThemeProvider>
        <Script
          src={process.env.NEXT_PUBLIC_FONT_AWESOME_KIT_URL}
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
