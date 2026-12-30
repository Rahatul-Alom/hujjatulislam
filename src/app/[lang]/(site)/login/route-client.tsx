'use client';
import { LoginPage } from '../../../../views/LoginPage';
import { useAppNavigate } from '../../../../context/LanguageContext';

export default function Client() {
  const nav = useAppNavigate();
  return <LoginPage onNavigate={nav} />;
}
