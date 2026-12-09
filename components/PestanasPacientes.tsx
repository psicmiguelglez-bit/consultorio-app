import Link from 'next/link';

/** Pestañas del grupo Pacientes (como en el sistema original) */
export default function PestanasPacientes({ activa, id }: { activa: 'buscar' | 'citas' | 'resumen' | 'historial'; id?: string }) {
  const t = [
    { k: 'buscar', t: '🔍 Buscar paciente', href: '/pacientes' },
    { k: 'citas', t: '📋 Citas del paciente', href: id ? '/pacientes/' + id : '/pacientes?ir=citas' },
    { k: 'resumen', t: '🗓️ Resumen de citas', href: id ? '/pacientes/' + id + '/resumen' : '/pacientes?ir=resumen' },
    { k: 'historial', t: '🏥 Historial clínico', href: id ? '/pacientes/' + id + '/historial' : '/pacientes?ir=historial' },
  ];
  return (
    <div className="grp-tabs no-imprimir">
      {t.map((x) => <Link key={x.k} href={x.href} className={activa === x.k ? 'activo' : ''}>{x.t}</Link>)}
    </div>
  );
}
