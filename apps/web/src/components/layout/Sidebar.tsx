'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import clsx from 'clsx';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: '□' },
  { label: 'KYC — Clientes', href: '/kyc', icon: '◇' },
  { label: 'KYE — Colaboradores', href: '/kye', icon: '△' },
  { label: 'KYS — Fornecedores', href: '/kys', icon: '○' },
  { label: 'Documentos', href: '/documents', icon: '▭' },
  { label: 'Importações', href: '/imports', icon: '↑' },
  { label: 'Auditoria', href: '/audit', icon: '⊡' },
  { label: 'Relatórios', href: '/reports', icon: '▤' },
  { label: 'LGPD', href: '/privacy', icon: '◈' },
  { label: 'Usuários', href: '/users', icon: '◎' },
  { label: 'Configurações', href: '/settings', icon: '⚙' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <aside className="w-64 bg-primary-900 text-white flex flex-col h-screen fixed left-0 top-0 z-40">
      <div className="p-5 border-b border-primary-800">
        <h1 className="text-lg font-bold tracking-tight">Sirius</h1>
        <p className="text-xs text-primary-300 mt-0.5">KYC · KYE · KYS Platform</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive ? 'bg-white/15 text-white' : 'text-primary-200 hover:bg-white/10 hover:text-white',
              )}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-primary-800">
        <div className="text-sm font-medium truncate">{user?.name ?? 'Usuário'}</div>
        <div className="text-xs text-primary-300 truncate">{user?.email}</div>
        <button onClick={logout} className="mt-2 text-xs text-primary-300 hover:text-white transition-colors">
          Sair
        </button>
      </div>
    </aside>
  );
}
