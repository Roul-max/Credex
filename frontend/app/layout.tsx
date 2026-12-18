import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TokenTrim — Free LLM Cost Optimizer',
  description: 'Find out exactly how much you could save on your LLM API bill. Free, instant, no login required.',
  openGraph: {
    title: 'TokenTrim — Free LLM Cost Optimizer',
    description: 'Find out exactly how much you could save on your LLM API bill. Free, instant, no login required.',
    type: 'website',
    url: 'https://credexxx.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TokenTrim — Free LLM Cost Optimizer',
    description: 'Find out exactly how much you could save on your LLM API bill.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body suppressHydrationWarning style={{ fontFamily: 'var(--font-inter), -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
