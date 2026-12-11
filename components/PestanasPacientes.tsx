'use client';
import Link from 'next/link';
import { useCons } from '@/components/ConsDatos';

/** Pestañas del grupo Pacientes (como en el sistema original). «🏫 Escuela» solo en el Centro (portal de escuelas). */
export default function PestanasPacientes({ activa, id }: { activa: 'buscar' | 'citas' | 'resumen' | 'historial' | 'medicamentos' | 'escuela'; id?: string }) {
  const c = useCons();
  const t = [
    { k: 'buscar', t: '🔍 Buscar paciente', href: '/pacientes' },
    { k: 'citas', t: '📋 Citas del paciente', href: id ? '/pacientes/' + id : '/pacientes?ir=citas' },
    { k: 'resumen', t: '🗓️ Resumen de citas', href: id ? '/pacientes/' + id + '/resumen' : '/pacientes?ir=resumen' },
    { k: 'historial', t: '🏥 Historial clínico', href: id ? '/pacientes/' + id + '/historial' : '/pacientes?ir=historial' },
    { k: 'medicamentos', t: '💊 Medicamentos', href: id ? '/pacientes/' + id + '/medicamentos' : '/pacientes?ir=medicamentos' },
    ...(c.centro || activa === 'escuela' ? [{ k: 'escuela', t: '🏫 Escuela', href: id ? '/pacientes/' + id + '/escuela' : '/pacientes?ir=escuela' }] : []),
  ];
  return (
    <div className="grp-tabs no-imprimir">
      {t.map((x) => <Link key={x.k} href={x.href} className={activa === x.k ? 'activo' : ''}>{x.t}</Link>)}
    </div>
  );
}
