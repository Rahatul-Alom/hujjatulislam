'use client';
import { AdminPage } from '../../../views/AdminPage';
import { useAppNavigate } from '../../../context/LanguageContext';

export default function Client() {
  const nav = useAppNavigate();
  return <AdminPage onExitAdmin={() => nav('/')} />;
}
