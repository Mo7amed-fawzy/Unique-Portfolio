import { notFound } from 'next/navigation';
import { App } from '../../App';
import { PageTransition } from '../../motion/PageTransition';

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== 'ar' && lang !== 'en') notFound();
  return <PageTransition><App language={lang} /></PageTransition>;
}
