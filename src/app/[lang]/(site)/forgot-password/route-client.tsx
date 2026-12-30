'use client';
import { PasswordRecoveryPage } from '../../../../views/PasswordRecoveryPage';
import { useAppNavigate } from '../../../../context/LanguageContext';

export default function Client() {
  const nav = useAppNavigate();
  return <PasswordRecoveryPage mode="request" onNavigate={nav} />;
}
