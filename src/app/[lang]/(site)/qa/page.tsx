import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang, localePath } from '../../../../lib/i18n';
import { translations, type Language } from '../../../../lib/translations';
import { buildMetadata, breadcrumbJsonLd, plainText, truncate } from '../../../../lib/seo';
import { JsonLd } from '../../../../components/seo/JsonLd';
import { api } from '../../../../lib/api';
import { QAPage } from '../../../../views/QAPage';

export const revalidate = 300; // new answers appear within 5 minutes (the "load more" list is always live)

const DESC: Record<Language, string> = {
  bn: 'পবিত্র কুরআন শরীফ ও পবিত্র সুন্নাহ শরীফ উনাদের আলোকে দ্বীনি প্রশ্নের উত্তর। আপনার সুওয়াল পাঠান এবং প্রকাশিত সুওয়াল-জওয়াব পড়ুন।',
  ar: 'أجوبة الأسئلة الشرعية في ضوء القرآن والسنة. أرسل سؤالك واقرأ الأسئلة والأجوبة المنشورة.',
  en: 'Answers to religious questions in the light of the Quran and Sunnah. Send your question and read published answers.',
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return buildMetadata({ lang, path: '/qa', title: translations[lang].nav.qa, description: DESC[lang] });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = translations[lang];
  const { items, total } = await api.getPublishedQuestions(10, 0);

  const faq = items.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((q) => ({
          '@type': 'Question',
          name: truncate(plainText(q.question), 300),
          acceptedAnswer: { '@type': 'Answer', text: truncate(plainText(q.answer), 1500) },
        })),
      }
    : null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t.nav.home, path: localePath(lang, '/') },
            { name: t.nav.qa, path: localePath(lang, '/qa') },
          ]),
          ...(faq ? [faq] : []),
        ]}
      />
      <QAPage initial={items} total={total} />
    </>
  );
}
