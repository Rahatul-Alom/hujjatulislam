'use client';

import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Machine-translates (Google) the text on the page that is still in another language after a language switch:
 * article titles and excerpts, category names, questions and answers, comments, hadis notes …
 * - English / Arabic pages: Bengali text is translated (Arabic text is left as is: it is the Quran / hadis original)
 * - Bengali pages: English text inside elements marked lang="en" (an article that exists only in English)
 * The site's own interface text is already translated and saved translations are always preferred, so only
 * what is still foreign is sent. Text nodes are changed in place (never replaced), which keeps React working.
 * Skip a part of the page with data-no-autotranslate (or translate="no").
 */
const BN = /[\u0980-\u09FF]/;
const LATIN_WORD = /[A-Za-z]{2,}/;
const SKIP = 'script,style,noscript,textarea,input,select,option,code,pre,kbd,svg,[contenteditable="true"],[translate="no"],.notranslate,[data-no-autotranslate]';

type Rec = { orig: string; shown: string };
const records = new WeakMap<Text, Rec>();
const translated = new Set<Text>();
const memo = new Map<string, string>(); // `${lang}|${text}` → translation (this tab only, in memory)
const failed = new Set<string>();

function wanted(node: Text, lang: string): boolean {
  const text = node.nodeValue || '';
  if (text.trim().length < 2) return false;
  const el = node.parentElement;
  if (!el || el.closest(SKIP)) return false;
  if (lang === 'bn') {
    const holder = el.closest('[lang]');
    return Boolean(holder && holder !== document.documentElement && holder.getAttribute('lang') === 'en' && LATIN_WORD.test(text) && !BN.test(text));
  }
  return BN.test(text);
}

async function translateBatch(texts: string[], lang: string): Promise<(string | null)[]> {
  const todo = texts.filter((t) => !memo.has(`${lang}|${t}`) && !failed.has(`${lang}|${t}`));
  for (let i = 0; i < todo.length; ) {
    // keep each request inside the server's limits (60 items, 12k characters)
    const chunk: string[] = [];
    let size = 0;
    while (i < todo.length && chunk.length < 60 && size + todo[i].length <= 11000) {
      size += todo[i].length;
      chunk.push(todo[i++]);
    }
    if (!chunk.length) {
      failed.add(`${lang}|${todo[i++]}`); // a single text that is too long
      continue;
    }
    try {
      const res = await fetch('/api/translate/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: lang, texts: chunk }),
      });
      const json = await res.json().catch(() => ({}));
      const list: string[] = Array.isArray(json?.texts) ? json.texts : [];
      chunk.forEach((t, k) => (list[k] ? memo.set(`${lang}|${t}`, list[k]) : failed.add(`${lang}|${t}`)));
    } catch {
      chunk.forEach((t) => failed.add(`${lang}|${t}`));
    }
  }
  return texts.map((t) => memo.get(`${lang}|${t}`) ?? null);
}

export function AutoTranslate() {
  const { language } = useLanguage();

  useEffect(() => {
    if (typeof window === 'undefined' || /\/admin(\/|$)/.test(window.location.pathname)) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let running = false;
    let again = false;

    // put back anything translated for another language
    for (const node of [...translated]) {
      const rec = records.get(node);
      if (rec && node.isConnected && node.nodeValue === rec.shown) node.nodeValue = rec.orig;
      translated.delete(node);
    }

    const run = async () => {
      if (running) {
        again = true;
        return;
      }
      running = true;
      try {
        for (const node of [...translated]) if (!node.isConnected) translated.delete(node);
        const nodes: Text[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const node = n as Text;
          const rec = records.get(node);
          if (rec && node.nodeValue === rec.shown && translated.has(node)) continue; // already done
          if (wanted(node, language)) nodes.push(node);
        }
        // the browser tab title (e.g. an article that exists only in Bengali)
        if (language !== 'bn' && BN.test(document.title)) {
          const title = document.title;
          translateBatch([title], language).then(([tr]) => {
            if (tr && !stopped && document.title === title) document.title = tr;
          });
        }
        if (!nodes.length) return;
        // keep the surrounding spaces, translate the words
        const parts = nodes.map((node) => {
          const v = node.nodeValue || '';
          const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
          return { node, before: m[1], core: m[2], after: m[3], value: v };
        });
        const unique = [...new Set(parts.map((p) => p.core))];
        const result = await translateBatch(unique, language);
        if (stopped) return;
        const map = new Map(unique.map((t, i) => [t, result[i]]));
        for (const p of parts) {
          const tr = map.get(p.core);
          if (!tr || !p.node.isConnected || p.node.nodeValue !== p.value) continue; // changed meanwhile
          const shown = `${p.before}${tr}${p.after}`;
          records.set(p.node, { orig: p.value, shown });
          p.node.nodeValue = shown;
          translated.add(p.node);
        }
      } finally {
        running = false;
        if (again && !stopped) {
          again = false;
          schedule();
        }
      }
    };

    const schedule = (ms = 250) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(run, ms);
    };

    // new content (client-side navigation, "load more", comments …) is picked up as it appears
    const observer = new MutationObserver((list) => {
      let changed = false;
      for (const m of list) {
        if (m.type === 'characterData') {
          const node = m.target as Text;
          const rec = records.get(node);
          if (rec && node.nodeValue === rec.shown) continue; // our own change
          translated.delete(node);
        }
        changed = true;
      }
      if (changed) schedule();
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    schedule(language === 'bn' ? 400 : 150);

    return () => {
      stopped = true;
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [language]);

  return null;
}
