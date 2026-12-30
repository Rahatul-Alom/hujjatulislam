import type { Metadata } from 'next';
import { NOINDEX } from '../../../../lib/seo';
import Client from './route-client';

export const metadata: Metadata = { ...NOINDEX, title: 'register' };

export default function Page() {
  return <Client />;
}
