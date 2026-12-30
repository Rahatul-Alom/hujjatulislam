import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '96px 16px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 48, fontWeight: 700 }}>404</h1>
      <p>Page not found · পৃষ্ঠাটি পাওয়া যায়নি · الصفحة غير موجودة</p>
      <p style={{ marginTop: 16 }}><Link href="/" style={{ textDecoration: 'underline' }}>Hujjatul Islam</Link></p>
    </div>
  );
}
