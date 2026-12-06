import Link from 'next/link';

const MODULOS: Record<string, { t: string; i: string; d: string; mientras?: { href: string; t: string } }> = {
  estatus: { t: 'Estatus de citas', i: '⚙️', d: 'Cambiar el estatus de citas de hoy y de días anteriores en una sola lista.', mientras: { href: '/agenda', t: 'Mientras tanto, márquelas desde la Agenda o las Alertas del Dashboard' } },
  movil: { t: 'Agenda móvil', i: '📱', d: 'Vista para el celular: agenda del día y horarios libres.', mientras: { href: '/agenda', t: 'Mientras tanto, la Agenda también abre en el celular' } },
  pruebas: { t: 'Pruebas del paciente', i: '✏️', d: 'Aplicación y calificación de pruebas neuropsicológicas por paciente.' },
  ruta: { t: 'Ruta clínica 6-18', i: '🧭', d: 'Ruta de evaluación sesión por sesión para 6 a 18 años.' },
  guia: { t: 'Guía de sesiones', i: '📚', d: 'Guía de trabajo por sesión.' },
  diagnostico: { t: 'Diagnóstico neuropsicológico', i: '🩺', d: 'Integración de resultados y diagnóstico (TDAH, TEA, DI, lenguaje).' },
};

export default async function Proximamente({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const m = MODULOS[modulo] || { t: 'Módulo', i: '🛠', d: '' };
  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <div className="card-header"><h3>{m.i} {m.t}</h3><span className="badge-count">Próximamente</span></div>
      <div className="card-body">
        <p style={{ marginTop: 0 }}>{m.d}</p>
        <p className="mutado">Este módulo ya funciona en el sistema de Google y se está pasando a la nueva plataforma.</p>
        {m.mientras && <Link href={m.mientras.href} className="boton sec chico">{m.mientras.t}</Link>}
      </div>
    </div>
  );
}
