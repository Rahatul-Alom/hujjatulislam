'use client';
import { ProfilePage } from '../../../../views/ProfilePage';
import { useAppNavigate } from '../../../../context/LanguageContext';

export default function Client() {
  const nav = useAppNavigate();
  return <ProfilePage onNavigate={nav} />;
}
