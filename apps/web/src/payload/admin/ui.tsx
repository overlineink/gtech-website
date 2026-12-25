import type { RequestRow } from './requests';
import { ago } from './requests';

const BADGE: Record<string, string> = { Novo: 'gt-badge gt-badge--new', Agendado: 'gt-badge gt-badge--scheduled', Instalado: 'gt-badge gt-badge--ok', Cancelado: 'gt-badge' };

export function RequestsTable({ rows, empty = 'Ainda não chegaram pedidos.' }: { rows: RequestRow[]; empty?: string }) {
  if (!rows.length) return <p className="gt-muted">{empty}</p>;
  return (
    <table className="gt-table">
      <thead><tr><th>Pedido</th><th>Telemóvel</th><th>Recebido</th><th>Estado</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td><span className="gt-req"><span className={`gt-avatar gt-avatar--${r.kind}`}>{r.kind === 'instalacao' ? 'IN' : 'AV'}</span><span><b>{r.title}</b><small>{r.detail}</small></span></span></td>
            <td>{r.phone}</td>
            <td>{ago(r.createdAt)}</td>
            <td><span className={BADGE[r.status] ?? 'gt-badge'}>{r.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
