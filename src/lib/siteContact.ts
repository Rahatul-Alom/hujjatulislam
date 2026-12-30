'use client';

import { useEffect, useState } from 'react';
import { api } from './api';

export interface SiteContact {
  phone: string;
  email: string;
}

/** The old template placeholders are not real contacts: treat them as unset. */
function clean(g: any): SiteContact {
  const phone = String(g?.contact_phone || '').trim();
  const email = String(g?.contact_email || '').trim();
  return {
    phone: /1800\s*000000/.test(phone) ? '' : phone,
    email: /albayan/i.test(email) ? '' : email,
  };
}

let cached: Promise<SiteContact> | null = null;

/** Phone and e-mail from Admin → ওয়েবসাইট সেটিংস (general.contact_phone / contact_email). */
export function useSiteContact(): SiteContact {
  const [contact, setContact] = useState<SiteContact>({ phone: '', email: '' });
  useEffect(() => {
    if (!cached) cached = api.getSiteSetting('general').then(clean).catch(() => ({ phone: '', email: '' }));
    let alive = true;
    cached.then((c) => alive && setContact(c));
    return () => {
      alive = false;
    };
  }, []);
  return contact;
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
