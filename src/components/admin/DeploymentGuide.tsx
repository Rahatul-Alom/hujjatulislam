'use client';

import React, { useState } from 'react';
import {
  Rocket,
  Check,
  Copy,
  ExternalLink,
  Shield,
  Database,
  Globe,
  Server,
  Terminal,
} from 'lucide-react';

export const DeploymentGuide: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const envSnippet = `NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."`;

  const gitSnippet = `git add .
git commit -m "feat: production ready Islamic publication platform"
git push origin main`;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Banner */}
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-stone-900 flex items-center gap-2">
          <Rocket className="w-6 h-6 text-emerald-800" />
          <span>Phase 6: রিলিজ ও ডেপ্লয়মেন্ট গাইড (Vercel + Supabase)</span>
        </h1>
        <p className="text-xs text-stone-500 font-sans">
          Step-by-step production launch instructions, DNS domain configuration, and security readiness.
        </p>
      </div>

      {/* Step 1: Supabase Provisioning */}
      <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-xs">
              1
            </span>
            <h2 className="font-editorial text-lg font-bold text-stone-900">
              Supabase প্রজেক্ট ও ডেটাবেস সেটআপ
            </h2>
          </div>
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold flex items-center gap-1"
          >
            <span>Supabase Dashboard</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <ol className="list-decimal list-inside text-xs text-stone-600 space-y-2 leading-relaxed">
          <li>
            <strong>Supabase Dashboard</strong> এ নতুন প্রজেক্ট তৈরি করুন (নাম: <code>al-bayan-platform</code>, নিকটবর্তী অঞ্চল: <code>Singapore / Frankfurt</code>)।
          </li>
          <li>
            <strong>SQL Editor</strong> এ যান এবং রিপোজিটরির <code>/supabase/schema.sql</code> ফাইলটি চালিয়ে সব টেবিল ও RLS রুলস সক্রিয় করুন।
          </li>
          <li>
            <code>/supabase/storage.sql</code> চালিয়ে <code>post-covers</code>, <code>media-library</code>, এবং <code>avatars</code> স্টোরেজ বাকেট তৈরি করুন।
          </li>
          <li>
            <code>/supabase/seed.sql</code> চালিয়ে বাংলা, আরবি ও ইংরেজি ডেমো পোস্ট ও ক্যাটাগরি পপুলেট করুন।
          </li>
        </ol>
      </div>

      {/* Step 2: Environment Variables */}
      <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-xs">
              2
            </span>
            <h2 className="font-editorial text-lg font-bold text-stone-900">
              এনভায়রনমেন্ট ভেরিয়েবল কনফিগারেশন
            </h2>
          </div>
          <button
            onClick={() => copyToClipboard(envSnippet, 'env')}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
          >
            {copiedKey === 'env' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'env' ? 'কপি হয়েছে!' : 'কপি করুন'}</span>
          </button>
        </div>

        <pre className="p-4 bg-stone-900 text-emerald-300 font-mono text-xs rounded-sm overflow-x-auto leading-relaxed">
          {envSnippet}
        </pre>
        <p className="text-[12.5px] text-stone-500">
          * <code>SUPABASE_SERVICE_ROLE_KEY</code> কখনো ক্লায়েন্ট সাইডে যুক্ত করবেন না। শুধুমাত্র <code>anon</code> পাবলিক কি ব্যবহার করুন।
        </p>
      </div>

      {/* Step 3: Vercel Deployment */}
      <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-xs">
              3
            </span>
            <h2 className="font-editorial text-lg font-bold text-stone-900">
              Vercel এ সরাসরি ডিপ্লয়মেন্ট
            </h2>
          </div>
          <a
            href="https://vercel.com/new"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold flex items-center gap-1"
          >
            <span>Vercel Dashboard</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <ol className="list-decimal list-inside text-xs text-stone-600 space-y-2 leading-relaxed">
          <li>
            কোডবেস GitHub এ পুশ করুন:
            <pre className="mt-1 p-2.5 bg-stone-100 rounded-sm font-mono text-[12.5px] text-stone-800">
              {gitSnippet}
            </pre>
          </li>
          <li>
            <strong>vercel.com/new</strong> এ গিয়ে আপনার Git রিপোজিটরি ইমপোর্ট করুন।
          </li>
          <li>
            Build Command: <code>npm run build</code> এবং Output Directory: <code>dist</code> নিশ্চিত করুন।
          </li>
          <li>
            Environment Variables এ <code>NEXT_PUBLIC_SUPABASE_URL</code> এবং <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> পেস্ট করে <strong>Deploy</strong> এ ক্লিক করুন।
          </li>
        </ol>
      </div>

      {/* Step 4: Custom Domain & DNS */}
      <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-xs">
            4
          </span>
          <h2 className="font-editorial text-lg font-bold text-stone-900">
            কাস্টম ডোমেইন ও DNS কনফিগারেশন
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-stone-50 rounded-xs border border-stone-200 space-y-1">
            <span className="font-semibold text-stone-900 block">Root Domain (`@` বা apex)</span>
            <p className="font-mono text-[12.5px] text-stone-700">Type: A</p>
            <p className="font-mono text-[12.5px] text-stone-700">Name: @</p>
            <p className="font-mono text-[12.5px] text-emerald-900 font-bold">Value: 76.76.21.21</p>
          </div>

          <div className="p-4 bg-stone-50 rounded-xs border border-stone-200 space-y-1">
            <span className="font-semibold text-stone-900 block">Subdomain (`www` বা `read`)</span>
            <p className="font-mono text-[12.5px] text-stone-700">Type: CNAME</p>
            <p className="font-mono text-[12.5px] text-stone-700">Name: www</p>
            <p className="font-mono text-[12.5px] text-emerald-900 font-bold">Value: cname.vercel-dns.com</p>
          </div>
        </div>

        <p className="text-[12.5px] text-stone-500">
          Vercel স্বয়ংক্রিয়ভাবে ফ্রি Let's Encrypt SSL/TLS সার্টিফিকেট ইস্যু করবে।
        </p>
      </div>

      {/* Step 5: Portability Guarantee */}
      <div className="p-6 bg-emerald-950 text-stone-100 rounded-sm shadow-2xs space-y-3">
        <h3 className="font-editorial text-lg font-bold flex items-center gap-2">
          <Server className="w-5 h-5 text-emerald-400" />
          <span>জিরো ভেন্ডর লক-ইন ও ভবিষ্যৎ হোস্টিং স্বাধীনতা</span>
        </h3>
        <p className="text-xs text-stone-300 leading-relaxed">
          এই প্ল্যাটফর্মটি সম্পূর্ণ ওপেন-স্ট্যান্ডার্ড রিলেশনাল আর্কিটেকচারের উপর ভিত্তি করে তৈরি। ভবিষ্যতে চাইলে যেকোনো সময় কোনো কোড পরিবর্তন ছাড়াই AWS RDS, Neon, Cloudflare Pages, Docker বা নিজস্ব লিনাক্স সার্ভারে স্থানান্তরিত করতে পারবেন।
        </p>
      </div>
    </div>
  );
};
