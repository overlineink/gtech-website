import { AdminLoginForm } from '@/components/admin/forms';

export const metadata = { title: 'Entrar no painel', robots: { index: false } };

export default function AdminEntrar() {
  return <main className="flex min-h-screen items-center justify-center bg-white p-5"><AdminLoginForm /></main>;
}
