'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { cons } from '@/lib/marca';

type Paso = { k: string; t: string; sig: string; href?: string; tour?: boolean; hecho: boolean };
const OCULTA = 'practica_oculta';

/** Tarjeta del Dashboard «Configure su práctica»: avance de los primeros pasos y botón al siguiente */
export default function Practica() {
  const [pasos, setPasos] = useState<Paso[] | null>(null);
  const [oculta, setOculta] = useState(true);
  const [ver, setVer] = useState(false);

  async function cargar() {
    try { if (localStorage.getItem(OCULTA)) return; } catch { /* */ }
    setOculta(false);
    const sb = crearClienteNavegador();
    const m = await miConsultorio().catch(() => null);
    if (!m) return;
    const { data: u } = await sb.auth.getUser();
    const meta = u.user?.user_metadata || {};
    const cuenta = async (t: string) => { const { count, error } = await sb.from(t).select('id', { count: 'exact', head: true }); return error ? 0 : count || 0; };
    const [nPac, nCit, nPag] = await Promise.all([cuenta('pacientes'), cuenta('citas'), m.rol === 'recepcion' ? Promise.resolve(1) : cuenta('pagos')]);
    const c = cons();
    const L: Paso[] = [];
    if (m.rol === 'admin') L.push({ k: 'datos', t: 'Datos del consultorio', sig: 'Ponga su logo, domicilio y teléfono (salen en recibos e informes)', href: '/equipo', hecho: !!(c.telefono || c.domicilio) });
    if (m.rol !== 'recepcion') L.push({ k: 'cedula', t: 'Cédula profesional', sig: 'Registre su cédula (sale en recibos y documentos)', href: '/configuracion', hecho: !!m.cedula });
    L.push({ k: 'paciente', t: 'Primer paciente', sig: 'Registre a su primer paciente', href: '/pacientes/nuevo', hecho: nPac > 0 });
    L.push({ k: 'cita', t: 'Primera cita', sig: 'Agende la primera sesión de su paciente', href: '/agenda', hecho: nCit > 0 });
    if (m.rol !== 'recepcion') L.push({ k: 'pago', t: 'Primer cobro', sig: 'Registre un pago y emita su recibo', href: '/finanzas/pagos', hecho: nPag > 0 });
    L.push({ k: 'tour', t: 'Recorrido básico', sig: 'Haga el recorrido de 1 minuto', tour: true, hecho: !!(meta.tutorial === 'visto' || meta.guias?.basico) });
    setPasos(L);
  }
  useEffect(() => { cargar(); const f = () => cargar(); window.addEventListener('guias:cambio', f); return () => window.removeEventListener('guias:cambio', f); }, []);

  if (oculta || !pasos) return null;
  const hechos = pasos.filter((p) => p.hecho).length;
  if (hechos === pasos.length) return null;
  const pc = Math.round((100 * hechos) / pasos.length);
  const sig = pasos.find((p) => !p.hecho)!;
  const cerrar = () => { try { localStorage.setItem(OCULTA, '1'); } catch { /* */ } setOculta(true); };
  return (
    <div className="practica" data-tour="practica">
      <button className="practica-x" aria-label="Ocultar" title="Ocultar esta tarjeta" onClick={cerrar}>✕</button>
      <span className="practica-ico">🚀</span>
      <div className="practica-txt">
        <b>Configure su práctica</b>
        <div>Siguiente: {sig.sig} · <button className="enlace-btn" style={{ padding: 0, fontSize: 13 }} onClick={() => setVer(!ver)}>{ver ? 'ocultar pasos' : 'ver pasos'}</button></div>
      </div>
      <div className="practica-barra" aria-label={`${hechos} de ${pasos.length} pasos`}>{pasos.map((p) => <i key={p.k} className={p.hecho ? 'on' : ''} />)}<b>{pc} %</b></div>
      {sig.tour ? <button className="boton chico" style={{ width: 'auto' }} onClick={() => window.dispatchEvent(new CustomEvent('tutorial:iniciar', { detail: 'basico' }))}>Continuar →</button>
        : <Link className="boton chico" style={{ width: 'auto' }} href={sig.href!}>Continuar →</Link>}
      {ver && <div className="practica-lista">{pasos.map((p) => <span key={p.k} className={p.hecho ? 'hecho' : ''}>{p.hecho ? '✔' : '○'} {p.t}</span>)}</div>}
    </div>
  );
}
