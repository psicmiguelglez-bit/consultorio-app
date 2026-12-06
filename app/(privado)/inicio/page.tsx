import Link from 'next/link';

const MODULOS = [
  { t: 'Pacientes', d: 'Ingreso, actualizar y búsqueda', paso: 2, href: '/pacientes' },
  { t: 'Agenda', d: 'Día y semana, agendar, mover y estatus', paso: 3, href: '/agenda' },
  { t: 'Dashboard', d: 'Resumen del día y de la semana', paso: 4 },
  { t: 'Finanzas', d: 'Ingresos, reporte mensual', paso: 4 },
  { t: 'Documentos', d: 'Consentimientos y avisos', paso: 5 },
  { t: 'Historial clínico', d: 'Expediente del paciente', paso: 5 },
  { t: 'Alta de paciente', d: 'Cierre del proceso y seguimiento', paso: 5 },
];

export default function Inicio() {
  return (
    <>
      <h1 style={{ margin: 0 }}>Bienvenido</h1>
      <p style={{ color: 'var(--acero)', marginTop: 6 }}>
        Plataforma piloto. Los módulos se irán activando paso a paso; mientras tanto siga usando su sistema actual.
      </p>
      <div className="tarjetas">
        {MODULOS.map((m) =>
          m.href ? (
            <Link key={m.t} href={m.href} className="tarjeta lista">
              <b>{m.t}</b>
              <span>{m.d}</span>
              <div className="etiqueta ok">Disponible</div>
            </Link>
          ) : (
            <div key={m.t} className="tarjeta pronto">
              <b>{m.t}</b>
              <span>{m.d}</span>
              <div className="etiqueta">Paso {m.paso}</div>
            </div>
          ),
        )}
      </div>
    </>
  );
}
