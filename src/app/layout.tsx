import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, Inter, Vazirmatn } from 'next/font/google';
import './globals.css';
import Providers from '@/components/providers';
import AnalyticsTracker from '@/components/analytics-tracker';

const display = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display', display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const fa = Vazirmatn({ subsets: ['arabic'], variable: '--font-fa', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Amanj Moezzi — Backend Engineer · Node.js & System Architecture', template: '%s · Amanj Moezzi' },
  description: 'Portfolio of Amanj Moezzi (آمانج معزی), a backend engineer specializing in Node.js, Express, MongoDB and scalable system architecture.',
  keywords: ['Amanj Moezzi', 'آمانج معزی', 'Backend Engineer', 'Node.js', 'Express', 'MongoDB', 'System Architecture'],
  authors: [{ name: 'Amanj Moezzi' }],
  creator: 'Amanj Moezzi',
  openGraph: {
    type: 'website', locale: 'en_US', alternateLocale: ['fa_IR'], url: siteUrl,
    siteName: 'Amanj Moezzi',
    title: 'Amanj Moezzi — Backend Engineer',
    description: 'Node.js · Express · MongoDB · System architecture that survives success.',
  },
  twitter: { card: 'summary_large_image', title: 'Amanj Moezzi — Backend Engineer', description: 'Node.js · Express · MongoDB · System architecture.' },
  robots: { index: true, follow: true },
  icons: { icon: '/icon' },
};

export const viewport: Viewport = { themeColor: '#07080d', width: 'device-width', initialScale: 1 };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Amanj Moezzi',
  alternateName: 'آمانج معزی',
  jobTitle: 'Senior Backend Engineer',
  url: siteUrl,
  knowsAbout: ['Node.js', 'Express', 'MongoDB', 'System Architecture', 'Distributed Systems', 'Redis', 'Kafka'],
  email: 'hello@amanjmoezi.dev',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className="dark">
      <body id="top" className={`${display.variable} ${sans.variable} ${fa.variable} grain`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[120] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-white focus:text-sm focus:font-semibold">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AnalyticsTracker />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
