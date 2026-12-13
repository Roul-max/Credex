import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://tokentrim.dev';

async function getReportMeta(id: string) {
  try {
    const res = await fetch(`${API}/api/report/${id}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = await getReportMeta(id);

  const savings = data
    ? `$${Math.round(data.total_annual_savings_usd).toLocaleString()}/yr`
    : 'Free LLM Cost Analysis';

  const desc = data
    ? `Current spend: $${Math.round(data.total_current_monthly_usd).toLocaleString()}/mo → Optimised: $${Math.round(data.total_optimized_monthly_usd).toLocaleString()}/mo`
    : 'See how much you could save on your LLM API bill.';

  const ogImage = `${API}/api/og/${id}`;

  return {
    title: `TokenTrim — ${savings} potential savings`,
    description: desc,
    openGraph: {
      title: `TokenTrim — ${savings} potential savings`,
      description: desc,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      url: `${APP_URL}/r/${id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `TokenTrim — ${savings} potential savings`,
      description: desc,
      images: [ogImage],
    },
  };
}

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/report/${id}`);
}
