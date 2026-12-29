import type { Metadata, Viewport } from "next";
import { Inter } from 'next/font/google'
import { ThemeProvider } from "@/providers/theme_provider";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next"
import { headers } from "next/headers";

import "@radix-ui/themes/styles.css";
import "../styles/globals.css";
import { Theme } from "@radix-ui/themes";
import Script from "next/script";
import { MotionProvider } from "@/components/ui/motion";

// Police de secours : sur les appareils Apple, la police système (SF Pro) est utilisée en priorité.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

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
    { media: '(prefers-color-scheme: light)', color: '#fbfbfd' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  colorScheme: 'light dark',
};

export default async function RootLayout({ children }: { readonly children: React.ReactNode }) {
  const headersList = await headers();
  const locale = headersList.get('X-NEXT-INTL-LOCALE') ?? 'en';

  return (
    <html lang={locale} suppressHydrationWarning className={inter.variable}>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Theme accentColor="blue" grayColor="gray" radius="large" scaling="100%" className="bg-background">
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
