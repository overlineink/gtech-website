'use client';
import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { Icon } from './icons';

export function MobileMenu({ items }: { items: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <>
      <button type="button" aria-label="Menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="btn w-12 bg-ink px-0 text-white">
        <Icon name={open ? 'x' : 'menu'} size={20} strokeWidth={2.2} />
      </button>
      {open && (
        <nav id={id} aria-label="Menu" className="absolute inset-x-0 top-[117px] z-40 flex flex-col bg-white px-5 pb-6 pt-2 shadow-[0_18px_30px_rgba(11,13,20,.15)]">
          {items.map((m) => (
            <Link key={m.label} href={m.href} onClick={() => setOpen(false)} className="flex min-h-[52px] items-center justify-between border-b border-line font-display text-[17px] font-medium text-ink">
              {m.label}<span aria-hidden="true">→</span>
            </Link>
          ))}
          <Link href="/instalacao" onClick={() => setOpen(false)} className="btn-primary mt-4">Pedir instalação</Link>
        </nav>
      )}
    </>
  );
}
