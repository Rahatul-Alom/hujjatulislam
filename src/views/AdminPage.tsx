'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, useAppNavigate } from '../context/LanguageContext';
import { AdminSidebar, AdminView, ADMIN_VIEW_LABEL } from '../components/admin/AdminSidebar';
import { DashboardOverview } from '../components/admin/DashboardOverview';
import { PostManagement } from '../components/admin/PostManagement';
import { PostEditor } from '../components/admin/PostEditor';
import { CategoryManagement } from '../components/admin/CategoryManagement';
import { MediaManagement } from '../components/admin/MediaManagement';
import { CommentModeration } from '../components/admin/CommentModeration';
import { QAManagement } from '../components/admin/QAManagement';
import { HadisLibraryManager } from '../components/admin/HadisLibraryManager';
import { AboutPageEditor } from '../components/admin/AboutPageEditor';
import { AiTelegramSettings } from '../components/admin/AiTelegramSettings';
import { UserManagement } from '../components/admin/UserManagement';
import { AnalyticsDashboard } from '../components/admin/AnalyticsDashboard';
import { AdminSettings } from '../components/admin/AdminSettings';
// hidden from the dashboard for now (files kept): নিরাপত্তা, রিলিজ ও ডেপ্লয়
// import { SecurityVerification } from '../components/admin/SecurityVerification';
// import { DeploymentGuide } from '../components/admin/DeploymentGuide';
import { Post } from '../types/database';
import {
  testSupabaseConnection,
  isSupabaseConfigured,
  ConnectionTestResult,
  saveSupabaseConfig,
  clearSupabaseConfig,
  canEditConnectionInBrowser,
} from '../lib/supabase';
import { Menu } from 'lucide-react';
import { ShieldAlert, ArrowLeft, Shield, Database, RefreshCw, X, CheckCircle2, AlertCircle, Key, Save, Trash2 } from 'lucide-react';

interface AdminPageProps {
  onExitAdmin: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onExitAdmin }) => {
  const { user, profile, isAdmin, isLoading, isDemoMode, toggleDemoAdmin } = useAuth();
  const { t, language } = useLanguage();
  const nav = useAppNavigate();
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [navOpen, setNavOpen] = useState(false); // sidebar drawer on small screens

  // Connection testing state
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<ConnectionTestResult | null>(null);
  const [inputUrl, setInputUrl] = useState('');
  const [inputKey, setInputKey] = useState('');
  const [showConfigForm, setShowConfigForm] = useState(false);

  const checkConnection = async () => {
    setTestingConnection(true);
    const res = await testSupabaseConnection();
    setConnectionResult(res);
    if (res.url && !res.url.includes('demo-placeholder')) {
      setInputUrl(res.url);
    }
    setTestingConnection(false);
  };

  useEffect(() => {
    if (isAdmin) checkConnection();
  }, [isAdmin]);

  // While the session / profile is still loading, never flash the dashboard (or the "denied" page)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center gap-3 text-sm text-stone-500" role="status">
        <RefreshCw className="w-5 h-5 animate-spin text-emerald-900" aria-hidden="true" />
        <span>{t.common.loading}</span>
      </div>
    );
  }

  // Only admins may know the dashboard exists: everyone else gets an ordinary "page not found".
  // (UX only — the real enforcement is Row Level Security in the database.)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="anim-fade-up max-w-md w-full text-center space-y-5">
          <p className="font-editorial text-7xl font-bold text-emerald-900/15">404</p>
          <h1 className="font-editorial text-2xl font-bold text-stone-900">{({ bn: 'পাতাটি পাওয়া যায়নি', ar: 'الصفحة غير موجودة', en: 'Page not found' } as const)[language]}</h1>
          <div className="flex flex-col gap-2 items-center">
            <button
              onClick={onExitAdmin}
              className="px-5 py-2.5 bg-emerald-800 text-white rounded-xl text-sm font-semibold hover:bg-emerald-900 transition-colors"
            >
              {t.auth.backToSite}
            </button>
            {isDemoMode && (
              <button onClick={toggleDemoAdmin} className="text-xs text-stone-500 underline">
                Switch Account to Administrator (demo)
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setCurrentView('post_edit');
  };

  const handleNewPost = () => {
    setEditingPost(null);
    setCurrentView('post_new');
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-stone-50 via-white to-emerald-50/40">
      {/* Sidebar */}
      <div className={`${navOpen ? 'fixed inset-0 z-50 flex' : 'hidden'} md:static md:flex md:z-auto`}>
        <AdminSidebar
          currentView={currentView}
          onSelectView={(v) => {
            setNavOpen(false);
            if (v === 'post_new') handleNewPost();
            else setCurrentView(v);
          }}
          onExitAdmin={onExitAdmin}
          onClose={() => setNavOpen(false)}
        />
        {navOpen && <button aria-label="Close menu" className="flex-1 bg-black/40 md:hidden anim-fade-in" onClick={() => setNavOpen(false)} />}
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Strip */}
        <header className="h-[4.5rem] sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-stone-200/80 flex items-center justify-between px-3 sm:px-6 lg:px-8 shrink-0 gap-2">
          <div className="flex items-center gap-2 text-sm text-stone-500 min-w-0">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 -ms-1 rounded-md text-stone-700 hover:bg-stone-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[12.5px] text-stone-400 hidden sm:block">অ্যাডমিন প্যানেল</p>
              <h1 className="font-editorial text-lg sm:text-xl font-bold text-emerald-950 truncate leading-tight">{ADMIN_VIEW_LABEL[currentView]}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database Live Status Badge */}
            {/* <button
              onClick={() => {
                setDbModalOpen(true);
                checkConnection();
              }}
              title="Click to view live Supabase connection status"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors ${
                connectionResult?.connected
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${
                connectionResult?.connected ? 'bg-emerald-600 animate-pulse' : 'bg-amber-600'
              }`} />
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {connectionResult?.connected
                  ? `Supabase Live (${connectionResult.latencyMs}ms)`
                  : testingConnection
                    ? 'Checking…'
                    : isSupabaseConfigured
                      ? 'Supabase Offline'
                      : 'Supabase Demo Mode'}
              </span>
            </button> */}


            <button
              onClick={onExitAdmin}
              title="ওয়েবসাইটে ফিরুন"
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-full transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span className="hidden sm:inline">ওয়েবসাইট</span>
            </button>
          </div>
        </header>

        {/* Database Diagnostic Modal */}
        {dbModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs">
            <div className="bg-white border border-stone-200 rounded-md shadow-xl w-full max-w-md p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-800" />
                  <h3 className="font-editorial text-lg font-bold text-stone-900">
                    Supabase কানেকশন স্ট্যাটাস
                  </h3>
                </div>
                <button
                  onClick={() => setDbModalOpen(false)}
                  className="text-stone-400 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                {/* Result Pill */}
                <div className={`p-4 rounded-sm border space-y-2 ${
                  connectionResult?.connected
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5">
                      {connectionResult?.connected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>সফলভাবে লাইভ কানেক্টেড! (Connected)</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-700" />
                          <span>ডেমো / অফলাইন মোডে চলছে (Demo Mode)</span>
                        </>
                      )}
                    </span>
                    {connectionResult?.latencyMs && (
                      <span className="font-mono text-[12.5px] bg-white/80 px-2 py-0.5 rounded border">
                        {connectionResult.latencyMs} ms
                      </span>
                    )}
                  </div>

                  <p className="text-[12.5px] leading-relaxed opacity-90">
                    {connectionResult?.connected
                      ? `Supabase এর লাইভ PostgreSQL ডেটাবেসের সাথে সংযুক্ত। ডাটাবেজে মোট ${connectionResult.postCount ?? 0} টি পোস্ট পাওয়া গেছে।`
                      : (connectionResult?.error || 'লোকাল এনভায়রনমেন্টে Supabase URL পাওয়া যায়নি।')}
                  </p>
                </div>

                {/* Target URL */}
                <div className="p-3 bg-stone-50 rounded-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] text-stone-500 font-medium block">
                      বর্তমান প্রজেক্ট ইউআরএল (Target API URL):
                    </span>
                    {canEditConnectionInBrowser && (
                    <button
                      type="button"
                      onClick={() => setShowConfigForm(!showConfigForm)}
                      className="text-[12.5px] text-emerald-900 font-semibold hover:underline flex items-center gap-1"
                    >
                      <Key className="w-3 h-3" />
                      <span>{showConfigForm ? 'কনফিগ লুকান' : 'API কি পরিবর্তন করুন'}</span>
                    </button>
                    )}
                  </div>
                  <code className="text-emerald-900 font-mono break-all text-[12.5px] block">
                    {connectionResult?.url || 'https://demo-placeholder.supabase.co'}
                  </code>
                </div>

                {/* Optional UI Credentials Editor */}
                {canEditConnectionInBrowser && showConfigForm && (
                  <div className="p-3 bg-emerald-50/50 border border-emerald-200/80 rounded-xs space-y-2.5">
                    <span className="font-semibold text-stone-800 text-[12.5px] block">
                      সরাসরি Supabase API কি সংরক্ষণ করুন:
                    </span>
                    <div>
                      <label className="text-[11.5px] text-stone-500 block mb-0.5">Project URL (e.g. https://xxx.supabase.co)</label>
                      <input
                        type="url"
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        placeholder="https://your-project.supabase.co"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:border-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11.5px] text-stone-500 block mb-0.5">Anon Public Key</label>
                      <input
                        type="password"
                        value={inputKey}
                        onChange={(e) => setInputKey(e.target.value)}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:border-emerald-800"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!inputUrl || !inputKey) {
                            alert('URL এবং Anon Key উভয়ই প্রয়োজন');
                            return;
                          }
                          saveSupabaseConfig(inputUrl, inputKey);
                        }}
                        className="px-3 py-1.5 bg-emerald-950 text-white rounded text-xs font-semibold hover:bg-emerald-900 flex items-center gap-1"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>সংরক্ষণ ও কানেক্ট করুন</span>
                      </button>

                      <button
                        type="button"
                        onClick={clearSupabaseConfig}
                        className="text-[12.5px] text-stone-500 hover:text-rose-700 flex items-center gap-1"
                        title="রিসেট"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>রিসেট</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Checklist guide */}
                <div className="space-y-1 text-stone-600 text-[12.5px] leading-relaxed">
                  <p className="font-semibold text-stone-800">কানেকশন ও ডেটাবেজ নিশ্চিতকরণ:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>লোকাল <code>.env</code> ফাইলে <code>NEXT_PUBLIC_SUPABASE_URL</code> এবং <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> নিশ্চিত করুন।</li>
                    <li>Supabase ড্যাশবোর্ডে <code>supabase/seed.sql</code> বা আপনার নিজস্ব পোস্ট ও ক্যাটাগরি যুক্ত থাকলে তা সরাসরি প্রদর্শিত হবে।</li>
                    <li>যে বিভাগে কোনো পোস্ট থাকবে না, সেখানে স্বয়ংক্রিয়ভাবে <strong>'এই বিভাগে কোন পোস্ট নেই'</strong> বার্তা প্রদর্শিত হবে।</li>
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <button
                  onClick={checkConnection}
                  disabled={testingConnection}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
                  <span>{testingConnection ? 'পরীক্ষা চলছে...' : 'পুনরায় টেস্ট করুন (Ping)'}</span>
                </button>

                <button
                  onClick={() => setDbModalOpen(false)}
                  className="px-4 py-1.5 bg-emerald-900 text-white font-semibold text-xs rounded-md hover:bg-emerald-800"
                >
                  ঠিক আছে
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic View Body */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {currentView === 'dashboard' && (
            <DashboardOverview
              onNavigateView={setCurrentView}
              onEditPost={handleEditPost}
            />
          )}

          {currentView === 'posts' && (
            <PostManagement
              onNewPost={handleNewPost}
              onEditPost={handleEditPost}
            />
          )}

          {(currentView === 'post_new' || currentView === 'post_edit') && (
            <PostEditor
              postToEdit={currentView === 'post_edit' ? editingPost : null}
              onBack={() => setCurrentView('posts')}
              onSaveSuccess={() => setCurrentView('posts')}
            />
          )}

          {currentView === 'categories' && <CategoryManagement />}
          {currentView === 'media' && <MediaManagement />}
          {currentView === 'qa' && <QAManagement />}
          {currentView === 'hadith' && <HadisLibraryManager />}
          {currentView === 'about' && <AboutPageEditor />}
          {currentView === 'ai' && <AiTelegramSettings />}
          {currentView === 'comments' && <CommentModeration />}
          {currentView === 'users' && <UserManagement />}
          {currentView === 'analytics' && <AnalyticsDashboard />}
          {currentView === 'settings' && <AdminSettings />}
          {/* hidden for now: */}
          {/* {currentView === 'security' && <SecurityVerification />} */}
          {/* {currentView === 'deployment' && <DeploymentGuide />} */}
        </main>
      </div>
    </div>
  );
};

