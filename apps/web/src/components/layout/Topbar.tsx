'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';

export default function Topbar() {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <input
          type="text"
          className="input"
          placeholder="Buscar por nome, CPF, CNPJ, e-mail..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-500">
          {user?.roles?.[0] ?? 'Usuário'}
        </span>
        <div className="w-8 h-8 bg-primary-100 text-primary-900 rounded-full flex items-center justify-center text-sm font-bold">
          {user?.name?.[0] ?? 'U'}
        </div>
      </div>
    </header>
  );
}
