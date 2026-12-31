'use client';

import React from 'react';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  FolderTree,
  Image as ImageIcon,
  MessageSquare,
  Users,
  BarChart3,
  Settings,
  ArrowLeft,
  LogOut,
  Shield,
  Rocket,
  MessageCircleQuestion,
  BookOpen,
  Info,
  Bot,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandMark } from '../layout/BrandMark';

export type AdminView =
  | 'dashboard'
  | 'posts'
  | 'post_new'
  | 'post_edit'
  | 'categories'
  | 'media'
  | 'comments'
  | 'qa'
  | 'hadith'
  | 'about'
  | 'users'
  | 'analytics'
  | 'settings'
  | 'ai'
  | 'security'
  | 'deployment';

type Item = { id: AdminView; label: string; icon: React.ComponentType<{ className?: string }> };

export const ADMIN_GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'প্রধান',
    items: [
      { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
      { id: 'analytics', label: 'ভিজিটর অ্যানালিটিক্স', icon: BarChart3 },
    ],
  },
  {
    title: 'কনটেন্ট',
    items: [
      { id: 'posts', label: 'সকল প্রবন্ধ', icon: FileText },
      { id: 'post_new', label: 'নতুন প্রবন্ধ', icon: PlusCircle },
      { id: 'categories', label: 'বিভাগসমূহ', icon: FolderTree },
      { id: 'media', label: 'মিডিয়া লাইব্রেরি', icon: ImageIcon },
      { id: 'hadith', label: 'হাদীছ শরীফ সংকলন', icon: BookOpen },
      { id: 'about', label: 'আমাদের সম্পর্কে', icon: Info },
    ],
  },
  {
    title: 'পাঠক ও কমিউনিটি',
    items: [
      { id: 'qa', label: 'সুওয়াল-জওয়াব', icon: MessageCircleQuestion },
      { id: 'comments', label: 'মন্তব্য', icon: MessageSquare },
      { id: 'users', label: 'ব্যবহারকারী', icon: Users },
    ],
  },
  {
    title: 'সিস্টেম',
    items: [
      { id: 'settings', label: 'ওয়েবসাইট সেটিংস', icon: Settings },
      { id: 'ai', label: 'AI ও টেলিগ্রাম', icon: Bot },
      // hidden from the dashboard for now (screens are kept in the code, see AdminPage.tsx)
      // { id: 'security', label: 'নিরাপত্তা', icon: Shield },
      // { id: 'deployment', label: 'রিলিজ ও ডেপ্লয়', icon: Rocket },
    ],
  },
];

/** Bengali title for each view (used in the top bar) */
export const ADMIN_VIEW_LABEL: Record<AdminView, string> = {
  ...(Object.fromEntries(ADMIN_GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.label]))) as Record<AdminView, string>),
  post_edit: 'প্রবন্ধ সম্পাদনা',
};

interface AdminSidebarProps {
  currentView: AdminView;
  onSelectView: (view: AdminView) => void;
  onExitAdmin: () => void;
  /** shown on small screens, where the sidebar is a drawer */
  onClose?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentView, onSelectView, onExitAdmin, onClose }) => {
  const { profile, user, signOut } = useAuth();
  const name = profile?.full_name || user?.email || 'Admin';

  return (
    <aside className="w-72 max-w-[85vw] h-full overflow-y-auto md:h-auto md:min-h-screen md:overflow-visible bg-gradient-to-b from-emerald-950 via-emerald-950 to-[#04261d] text-emerald-50 flex flex-col shrink-0 shadow-2xl md:shadow-none">
      {/* brand */}
      <div className="flex items-center gap-3 px-5 h-[4.5rem] border-b border-white/10 shrink-0">
        <BrandMark />
        <div className="min-w-0 flex-1">
          <p className="font-editorial text-lg font-bold leading-tight">হুজ্জাতুল ইসলাম</p>
          <p className="text-[11.5px] text-amber-300/90 tracking-wide">অ্যাডমিন প্যানেল</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className="md:hidden p-2 -me-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5">
        {ADMIN_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[11.5px] font-semibold uppercase tracking-wider text-emerald-300/50">{group.title}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id || (item.id === 'posts' && currentView === 'post_edit');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] transition-colors ${
                    active ? 'bg-white text-emerald-950 font-semibold shadow-lg shadow-black/20' : 'text-emerald-100/75 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-gradient-to-br from-emerald-600 to-emerald-800 text-amber-200' : 'bg-white/[0.06] text-emerald-200/80 group-hover:text-amber-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="truncate">{item.label}</span>
                  {item.id === 'post_new' && !active && (
                    <span className="ms-auto text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-amber-400 text-emerald-950">+</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* footer */}
      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        <button
          type="button"
          onClick={onExitAdmin}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-emerald-100/80 hover:text-white hover:bg-white/[0.07] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          ওয়েবসাইটে ফিরুন
        </button>
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.06] ring-1 ring-white/10">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-300/60" />
          ) : (
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-emerald-950 flex items-center justify-center font-bold">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{name}</p>
            <p className="text-[11.5px] text-amber-300/90 flex items-center gap-1">
              <Shield className="w-3 h-3" /> সুপার অ্যাডমিন
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              signOut();
              onExitAdmin();
            }}
            title="লগআউট"
            aria-label="লগআউট"
            className="p-2 rounded-lg text-emerald-100/70 hover:text-rose-300 hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
