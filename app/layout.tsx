import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { publicConfig } from '../lib/signup.mjs';
import './globals.css';

const manrope = localFont({ src: '../public/fonts/Manrope-Variable.ttf', variable: '--font-manrope', display: 'swap', weight: '200 800' });
const mono = localFont({ src: '../public/fonts/IBMPlexMono-Regular.ttf', variable: '--font-mono', display: 'swap', weight: '400' });
export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const { origin, available } = publicConfig();
  const title = 'Lommi — Good food. Better company.';
  const description = 'Meet the kitchen companion we’re building. Your phone, a robotic arm, and Lommi OS: thoughtful cooking guidance, music, and a clearer picture of every meal.';
  const index = available && process.env.VERCEL_ENV !== 'preview';
  return { title: { default: title, template: '%s · Lommi' }, description,
    ...(origin ? { metadataBase: new URL(origin), alternates: { canonical: '/' } } : {}),
    robots: { index, follow: index },
    openGraph: { title, description, type: 'website', siteName: 'Lommi', ...(origin ? { url: origin, images: [{ url: '/images/lommi-open-graph.png', width: 1200, height: 630, alt: 'Lommi. Good food. Better company.' }] } : {}) },
    twitter: { card: 'summary_large_image', title, description, ...(origin ? { images: ['/images/lommi-open-graph.png'] } : {}) },
    icons: { icon: [{ url: '/favicon.ico' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${manrope.variable} ${mono.variable}`}><body><a className="skip-link" href="#main">Skip to content</a>{children}</body></html>;
}
