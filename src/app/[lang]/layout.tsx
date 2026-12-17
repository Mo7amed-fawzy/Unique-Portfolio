import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { ThemeScript } from '../../components/ThemeScript';
import '../../styles.css';
import '../../motion/motion.css';
import '../../motion/page-transitions.css';
import '../../components/portfolio.css';
import '../../components/clients.css';
import '../../motion/presentation.css';
import '../../motion/storytelling.css';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return [{ lang: 'ar' }, { lang: 'en' }];
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { lang } = await params;
  const arabic = lang === 'ar';
  return {
    title: arabic
      ? 'UNIQUE — بصمة لا تُنسى'
      : 'UNIQUE — Stand Out. Stay Unique.',
    description: arabic
      ? 'يونيك استوديو إبداعي للهوية البصرية وتصاميم السوشيال ميديا والموشن جرافيك. نصنع لعلامتك حضورًا يشبهها ويبقى في الذاكرة.'
      : 'An independent creative studio for brand identity, social media design, and motion graphics. Distinctive design that leaves a mark.',
    icons: { icon: '/favicon.png' },
    openGraph: {
      images: [{ url: '/assets/hero.webp', width: 1800, height: 1005 }],
      locale: arabic ? 'ar_EG' : 'en_US',
      type: 'website',
    },
    alternates: { languages: { ar: '/ar', en: '/en' } },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { lang } = await params;
  if (lang !== 'ar' && lang !== 'en') notFound();
  return (
    <html
      lang={lang}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
