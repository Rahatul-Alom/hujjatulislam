import { SiteShell } from '../../../components/layout/SiteShell';
import type { NavCategory } from '../../../components/layout/Header';
import { api } from '../../../lib/api';
import type { Language } from '../../../lib/translations';

/** Categories for the header menu (আক্বীদাহ, ফিক্বহ …) — fetched on the server so the links are in the HTML. */
async function navCategories(): Promise<NavCategory[]> {
  try {
    const cats = await api.getCategories('bn');
    return cats.map((c) => ({
      id: String(c.id),
      slug: c.slug,
      name: Object.fromEntries(
        Object.entries(c.translations || {}).map(([l, tr]) => [l as Language, (tr as { name?: string })?.name || '']),
      ),
    }));
  } catch {
    return [];
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categories = await navCategories();
  return <SiteShell categories={categories}>{children}</SiteShell>;
}
