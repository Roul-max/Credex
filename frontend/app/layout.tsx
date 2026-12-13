import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TokenTrim — Free LLM Cost Optimizer',
  description: 'Find out exactly how much you could save on your LLM API bill. Free, instant, no login required.',
  openGraph: {
    title: 'TokenTrim — Free LLM Cost Optimizer',
    description: 'Find out exactly how much you could save on your LLM API bill. Free, instant, no login required.',
    type: 'website',
    url: 'https://tokentrim.dev',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TokenTrim — Free LLM Cost Optimizer',
    description: 'Find out exactly how much you could save on your LLM API bill.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
