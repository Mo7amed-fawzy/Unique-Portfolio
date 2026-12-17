import { notFound } from 'next/navigation';
import { App } from '../../App';

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== 'ar' && lang !== 'en') notFound();
  return <App language={lang} />;
}
