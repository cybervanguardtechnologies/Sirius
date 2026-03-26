'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';

interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

const ROLE_LABELS: Record<string, { label: string; className: string }> = {
  ADMIN: { label: 'Admin', className: 'bg-purple-50 text-purple-700' },
  GESTOR: { label: 'Gestor', className: 'bg-blue-50 text-blue-700' },
  ANALISTA: { label: 'Analista', className: 'bg-green-50 text-green-700' },
  APROVADOR: { label: 'Aprovador', className: 'bg-yellow-50 text-yellow-700' },
  AUDITOR: { label: 'Auditor', className: 'bg-orange-50 text-orange-700' },
  VIEWER: { label: 'Visualizador', className: 'bg-gray-100 text-gray-600' },
};

export default function UsersPage() {
  const [data, setData] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', roles: ['ANALISTA'] });
  const [creating, setCreating] = useState(false);
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (roleFilter) params.set('role', roleFilter);
      if (activeFilter) params.set('is_active', activeFilter);
      const result = await api.get<{ data: User[]; total: number }>(`/users?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, roleFilter, activeFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('asc'); }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/users', newUser);
      setShowCreateModal(false);
      setNewUser({ name: '', email: '', roles: ['ANALISTA'] });
      load();
    } catch (err: any) {
      alert(err.message || 'Erro ao criar usuário');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (user: User) => {
    try {
      await api.patch(`/users/${user.id}`, { is_active: !user.is_active });
      load();
    } catch (err: any) {
      alert(err.message || 'Erro ao atualizar usuário');
    }
  };

  const columns = [
    { key: 'name', label: 'Nome', sortable: true, render: (r: User) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary-100 text-primary-900 rounded-full flex items-center justify-center text-xs font-bold">
          {r.name?.[0] ?? 'U'}
        </div>
        <span className="font-medium text-primary-900">{r.name}</span>
      </div>
    )},
    { key: 'email', label: 'E-mail', sortable: true, render: (r: User) => <span className="text-sm">{r.email}</span> },
    { key: 'roles', label: 'Perfis', render: (r: User) => (
      <div className="flex gap-1 flex-wrap">
        {r.roles?.map((role) => {
          const cfg = ROLE_LABELS[role] ?? { label: role, className: 'bg-gray-100 text-gray-600' };
          return <span key={role} className={`badge ${cfg.className}`}>{cfg.label}</span>;
        })}
      </div>
    )},
    { key: 'is_active', label: 'Ativo', render: (r: User) => (
      <button
        onClick={(e) => { e.stopPropagation(); handleToggleActive(r); }}
        className={`w-10 h-5 rounded-full transition-colors relative ${r.is_active ? 'bg-green-500' : 'bg-gray-300'}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow ${r.is_active ? 'left-5' : 'left-0.5'}`} />
      </button>
    )},
    { key: 'last_login_at', label: 'Último Login', sortable: true, render: (r: User) => (
      r.last_login_at
        ? <span className="text-xs">{new Date(r.last_login_at).toLocaleString('pt-BR')}</span>
        : <span className="text-gray-300 text-xs">Nunca</span>
    )},
    { key: 'created_at', label: 'Criado em', sortable: true, render: (r: User) => (
      <span className="text-xs">{new Date(r.created_at).toLocaleDateString('pt-BR')}</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Usuários</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} usuários`}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>+ Novo Usuário</button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-md"
            placeholder="Buscar por nome ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os perfis</option>
            <option value="ADMIN">Admin</option>
            <option value="GESTOR">Gestor</option>
            <option value="ANALISTA">Analista</option>
            <option value="APROVADOR">Aprovador</option>
            <option value="AUDITOR">Auditor</option>
            <option value="VIEWER">Visualizador</option>
          </select>
          <select className="input w-auto" value={activeFilter} onChange={(e) => { setActiveFilter(e.target.value); setPage(1); }}>
            <option value="">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
          <button className="btn btn-primary" onClick={() => { setPage(1); load(); }}>Buscar</button>
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCreateModal(false)}>
          <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-primary-900 mb-4">Novo Usuário</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="label">Nome</label>
                <input className="input" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Nome completo" required />
              </div>
              <div>
                <label className="label">E-mail</label>
                <input className="input" type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="email@empresa.com" required />
              </div>
              <div>
                <label className="label">Perfil</label>
                <select className="input" value={newUser.roles[0]} onChange={(e) => setNewUser({ ...newUser, roles: [e.target.value] })}>
                  <option value="ANALISTA">Analista</option>
                  <option value="GESTOR">Gestor</option>
                  <option value="APROVADOR">Aprovador</option>
                  <option value="AUDITOR">Auditor</option>
                  <option value="ADMIN">Admin</option>
                  <option value="VIEWER">Visualizador</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>{creating ? 'Criando...' : 'Criar Usuário'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
