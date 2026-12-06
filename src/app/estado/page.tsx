import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { StatusSubscribe } from '@/components/forms/status-subscribe';
import { STATE_STYLE, StateChip } from '@/components/status-ui';
import { getZones } from '@/lib/catalog';
import { formatDate, formatDateTime, formatTime, relativeMinutes } from '@/lib/format';
import { PageHero } from '@/components/page-hero';
import { INCIDENT_STATUS_LABEL, STATE_LABEL, getNetworkStatus } from '@/lib/status';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Estado da rede — incidentes e manutenções',
  description: 'Estado em tempo real da internet G Tecnologia por zona: incidentes em curso, manutenções programadas e disponibilidade dos últimos 90 dias.',
  alternates: { canonical: '/estado' },
  openGraph: { url: '/estado' },
};

const pct = (v: number) => `${v.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

export default async function EstadoPage({ searchParams }: { searchParams: Promise<{ zona?: string }> }) {
  const { zona } = await searchParams;
  const [st, zones] = await Promise.all([getNetworkStatus(zona), getZones()]);
  const covered = zones.filter((z) => z.status !== 'soon');
  const scope = st.zoneFilter ? ` em ${st.zoneFilter.name}` : '';
  const first = st.active[0];

  const banner = st.overall === 'ok'
    ? { cls: 'bg-ok-bg text-ok-fg', dot: 'bg-ok-bar', icon: 'check' as const, t: `Tudo normal${scope}`, d: 'Sem falhas nem manutenções em curso.' }
    : st.overall === 'maintenance'
      ? { cls: 'bg-mnt-bg text-mnt-fg', dot: 'bg-mnt-bar', icon: 'wrench' as const, t: `Manutenção em curso${scope}`, d: 'Pode haver cortes curtos durante a janela anunciada.' }
      : { cls: st.overall === 'outage' ? 'bg-down-bg text-down-fg' : 'bg-warn-bg text-warn-fg', dot: st.overall === 'outage' ? 'bg-down-bar' : 'bg-warn-bar', icon: st.overall === 'outage' ? 'x' as const : 'alert' as const,
          t: first ? first.title : `${STATE_LABEL[st.overall]}${scope}`, d: `${st.active.length > 1 ? `${st.active.length} incidentes em curso. ` : 'Os restantes serviços funcionam normalmente. '}${first?.eta ? `Previsão de resolução: ${first.eta.replace(/[[\]]/g, '')}.` : ''}` };

  return (
    <Shell current="Estado da rede">
      <PageHero kicker="Transparência total" title="Estado da rede" lede={<p>Incidentes, manutenções e disponibilidade por zona. Atualizado {relativeMinutes(st.generatedAt)} · {formatDateTime(st.generatedAt)}.</p>} />
      <section className="wrap flex flex-col gap-6 pt-10">
        <div className="flex flex-wrap items-end justify-end gap-4">
          <StatusSubscribe zones={covered.map(({ slug, name }) => ({ slug, name }))} defaultZone={st.zoneFilter?.slug} />
        </div>

        <div role="status" className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl px-7 py-6 ${banner.cls}`}>
          <div className="flex items-center gap-4">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${banner.dot}`}><Icon name={banner.icon} size={22} strokeWidth={3} /></span>
            <div><p className="font-display text-[22px] font-semibold">{banner.t}</p><p className="text-[15px]">{banner.d}</p></div>
          </div>
          {first && <a href="#incidentes" className="font-semibold text-inherit underline">Ver incidente</a>}
        </div>

        <nav aria-label="Filtrar por zona" className="flex flex-wrap gap-2">
          <Link href="/estado" className="pill" aria-current={!st.zoneFilter ? 'page' : undefined}>Todas</Link>
          {covered.map((z) => (
            <Link key={z.slug} href={`/estado?zona=${z.slug}`} className="pill" aria-current={st.zoneFilter?.slug === z.slug ? 'page' : undefined}>{z.name}</Link>
          ))}
        </nav>
      </section>

      <section className="wrap pt-5">
        <ul className="overflow-hidden rounded-3xl border-[1.5px] border-line">
          {st.services.map((x) => (
            <li key={x.service.id} className="flex flex-col gap-3 border-b border-line px-6 py-5 last:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div><h2 className="font-display text-lg font-semibold">{x.service.name}</h2><p className="text-sm text-muted">{x.zoneNames.join(', ')}</p></div>
                <StateChip state={x.state} />
              </div>
              <div className="flex h-[34px] items-end gap-[2px]" role="img" aria-label={`${x.service.name}: ${pct(x.uptime)} disponível nos últimos 90 dias. ${x.bars.filter((b) => b.state !== 'ok').map((b) => `${b.label}: ${STATE_LABEL[b.state]}`).join('; ') || 'Sem ocorrências.'}`}>
                {x.bars.map((b) => <span key={b.key} title={`${b.label}: ${STATE_LABEL[b.state]}`} className={`flex-1 rounded-[2px] ${STATE_STYLE[b.state].bar} ${STATE_STYLE[b.state].h}`} />)}
              </div>
              <div className="flex justify-between text-[13px] text-muted"><span>há 90 dias</span><span><b className="text-ink">{pct(x.uptime)}</b> disponível</span><span>hoje</span></div>
            </li>
          ))}
          {st.services.length === 0 && <li className="p-7 text-muted">Ainda não temos serviços nesta zona. <Link href="/cobertura">Ver cobertura</Link></li>}
        </ul>
        <ul className="flex flex-wrap gap-5 px-1 py-3.5 text-sm text-ink-2" aria-label="Legenda">
          {(['ok', 'maintenance', 'degraded', 'outage'] as const).map((k) => (
            <li key={k} className="flex items-center gap-1.5"><span className={`w-3 rounded-[2px] ${STATE_STYLE[k].bar} ${STATE_STYLE[k].h}`} />{STATE_LABEL[k]}</li>
          ))}
          <li className="text-muted">A altura da barra indica a gravidade.</li>
        </ul>
      </section>

      <section id="incidentes" className="wrap flex scroll-mt-4 flex-wrap gap-5 pb-20 pt-8">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-5">
          {st.active.length === 0 && <div className="card p-7 text-muted">Sem incidentes em curso{scope}.</div>}
          {st.active.map((i) => (
            <article key={i.id} className="card flex flex-col gap-4 p-7">
              <div className="flex flex-wrap justify-between gap-2.5"><h2 className="text-[22px] font-semibold">{i.title}</h2><StateChip state={i.severity} /></div>
              <ol className="flex flex-col">
                {i.updates.map((u, n) => (
                  <li key={u.id} className="flex gap-3.5">
                    <div className="flex w-3.5 flex-col items-center"><span className={`mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full ${n === 0 ? 'bg-warn-bar' : 'bg-mnt-bar'}`} />{n < i.updates.length - 1 && <span className="w-0.5 flex-1 bg-line" />}</div>
                    <div className="pb-4"><p className="text-[15px]"><b>{INCIDENT_STATUS_LABEL[u.status]}</b> <span className="text-muted">· {formatTime(u.createdAt)}</span></p><p className="text-[15px] text-ink-2">{u.message}</p></div>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
        <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-5">
          {st.upcoming.map((m) => (
            <article key={m.id} className="card flex flex-col gap-2.5 p-7">
              <StateChip state="maintenance" className="self-start" />
              <h2 className="text-[19px] font-semibold">{m.title}</h2>
              <p className="text-[15px] text-ink-2">{formatDate(m.startsAt, { weekday: 'long', day: 'numeric', month: 'long' })} · {formatTime(m.startsAt)}–{formatTime(m.endsAt)}. {m.description}</p>
            </article>
          ))}
          <div className="card flex flex-col gap-3 p-7">
            <h2 className="text-[19px] font-semibold">Histórico recente</h2>
            {st.history.length === 0 && <p className="text-muted">Sem incidentes nos últimos 90 dias.</p>}
            {st.history.map((h) => (
              <p key={h.id} className="flex justify-between gap-2.5 border-t border-line pt-2.5 text-[15px]"><span>{h.title}</span><span className="whitespace-nowrap text-muted">{formatDate(h.startedAt, { day: 'numeric', month: 'short' })}</span></p>
            ))}
          </div>
        </div>
      </section>
    </Shell>
  );
}
