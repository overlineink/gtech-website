/* eslint-disable @next/next/no-img-element */
export function Logo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <img src="/logo.png" alt="G Tecnologia" style={{ height: 40, width: 'auto' }} />
      <span style={{ background: '#E3F7FC', color: '#0B6E82', fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 6 }}>CMS</span>
    </span>
  );
}

export function Icon() {
  return <img src="/icon.svg" alt="" style={{ height: 22, width: 22 }} />;
}
