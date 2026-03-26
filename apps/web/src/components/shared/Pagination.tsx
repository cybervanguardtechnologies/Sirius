'use client';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, total, limit, onPageChange }: PaginationProps) {
  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
      <span className="text-sm text-gray-500">
        Mostrando {start}–{end} de {total.toLocaleString('pt-BR')} registros
      </span>
      <div className="flex gap-1">
        <button className="btn btn-secondary !py-1.5 !px-3 text-xs" disabled={page <= 1} onClick={() => onPageChange(1)}>«</button>
        <button className="btn btn-secondary !py-1.5 !px-3 text-xs" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>‹</button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let p = page - 2 + i;
          if (p < 1) p = i + 1;
          if (p > totalPages) p = totalPages - (4 - i);
          if (p < 1 || p > totalPages) return null;
          return (
            <button key={p} onClick={() => onPageChange(p)} className={`btn !py-1.5 !px-3 text-xs ${p === page ? 'btn-primary' : 'btn-secondary'}`}>
              {p}
            </button>
          );
        })}
        <button className="btn btn-secondary !py-1.5 !px-3 text-xs" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>›</button>
        <button className="btn btn-secondary !py-1.5 !px-3 text-xs" disabled={page >= totalPages} onClick={() => onPageChange(totalPages)}>»</button>
      </div>
    </div>
  );
}
