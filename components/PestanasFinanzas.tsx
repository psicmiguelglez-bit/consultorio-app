import Link from 'next/link';

/** Pestañas del grupo Finanzas y reportes (como en el sistema original) */
export default function PestanasFinanzas({ activa }: { activa: 'finanzas' | 'pagos' | 'recibos' | 'reportes' | 'comparativo' }) {
  const t = [
    { k: 'finanzas', t: '💰 Finanzas', href: '/finanzas' },
    { k: 'pagos', t: '💵 Pagos y adeudos', href: '/finanzas/pagos' },
    { k: 'recibos', t: '🧾 Recibos', href: '/finanzas/recibos' },
    { k: 'reportes', t: '📈 Reportes', href: '/finanzas/reportes' },
    { k: 'comparativo', t: '📆 Comparativo de días', href: '/finanzas/comparativo' },
  ];
  return (
    <div className="grp-tabs no-imprimir">
      {t.map((x) => <Link key={x.k} href={x.href} className={activa === x.k ? 'activo' : ''}>{x.t}</Link>)}
    </div>
  );
}
