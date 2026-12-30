'use client';
import { RegisterPage } from '../../../../views/RegisterPage';
import { useAppNavigate } from '../../../../context/LanguageContext';

export default function Client() {
  const nav = useAppNavigate();
  return <RegisterPage onNavigate={nav} />;
}
