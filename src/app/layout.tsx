import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import './globals.css';
import { siteUrl } from '@/lib/site-url';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

const siteUrlValue = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrlValue),
  title: {
    default: 'BelgianBreaches — Belgium Cyber Threat Monitor',
    template: '%s — BelgianBreaches',
  },
  description:
    'Cyberincidents, ransomware claims and data breaches affecting Belgian organisations. An independent monitoring platform.',
  applicationName: 'BelgianBreaches',
  openGraph: {
    type: 'website',
    siteName: 'BelgianBreaches',
    title: 'BelgianBreaches — Belgium Cyber Threat Monitor',
    description:
      'Cyberincidents, ransomware claims and data breaches affecting Belgian organisations.',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#07080a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
