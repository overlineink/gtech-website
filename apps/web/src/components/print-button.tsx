'use client';
export function PrintButton() {
  return <button type="button" className="btn-outline print:hidden" onClick={() => window.print()}>Imprimir / guardar PDF</button>;
}
