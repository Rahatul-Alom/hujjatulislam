/**
 * Hujjatul Islam Platform: Database TypeScript Definitions
 * Reflects normalized PostgreSQL schema from /supabase/schema.sql
 */

export type UserRole = 'user' | 'admin';
export type PostStatus = 'draft' | 'published' | 'scheduled';
export type CommentStatus = 'pending' | 'approved' | 'rejected';
export type SupportedLanguage = 'bn' | 'ar' | 'en';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  translations?: Record<SupportedLanguage, CategoryTranslation>;
}

export interface CategoryTranslation {
  id: string;
  category_id: string;
  language_code: SupportedLanguage;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Post {
  id: string;
  slug: string;
  /** random 12-digit public number used in links: /post/<public_id> */
  public_id?: number | null;
  /** optional social-share image (falls back to featured_image) */
  og_image?: string | null;
  /** true = hidden from search engines and the sitemap */
  noindex?: boolean;
  category_id: string;
  author_id: string;
  featured_image: string;
  status: PostStatus;
  is_featured: boolean;
  view_count: number;
  like_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author?: Profile;
  category?: Category & { name?: string };
  translations?: Record<SupportedLanguage, PostTranslation>;
  tags?: Tag[];
  user_has_liked?: boolean;
}

export interface PostTranslation {
  id: string;
  post_id: string;
  language_code: SupportedLanguage;
  title: string;
  excerpt: string;
  content: string;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords?: string | null;
  reading_time_min: number;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  slug: string;
  name_bn: string;
  name_ar: string;
  name_en: string;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  status: CommentStatus;
  created_at: string;
  user?: Profile;
}

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface SiteSettings {
  general: {
    site_name: string;
    site_tagline: string;
    contact_email: string;
    contact_phone: string;
    footer_text: string;
  };
  seo: {
    default_meta_title: string;
    default_meta_description: string;
    og_image: string;
    keywords: string[];
  };
  social: {
    facebook?: string;
    twitter?: string;
    youtube?: string;
    telegram?: string;
  };
  features: {
    comments_enabled: boolean;
    likes_enabled: boolean;
    user_registration_enabled: boolean;
    maintenance_mode: boolean;
  };
}

export interface MediaItem {
  id: string;
  filename: string;
  file_url: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string | null;
  created_at: string;
}

/** A published সুওয়াল-জওয়াব entry as the public sees it (no phone / address). */
export interface PublicQuestion {
  id: string;
  /** null when the asker chose not to show their name */
  asker: string | null;
  question: string;
  answer: string;
  language: SupportedLanguage;
  published_at: string | null;
}

export type QuestionStatus = 'pending' | 'published' | 'archived';

/** Full question row (admins only). */
export interface QuestionRow {
  id: string;
  name: string;
  phone: string;
  address: string;
  question: string;
  language: SupportedLanguage;
  hide_name: boolean;
  status: QuestionStatus;
  answer: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
