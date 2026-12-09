'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { ESTADO_SUS, PLAN_SUS, pesos, fechaSus, type MiSus } from '@/lib/suscripcion';

type Pago = { id: string; fecha: string; monto: number; metodo: string; plan: string; meses: number; vence_despues: string | null };

/** Mi cuenta → Mi suscripción: estado, cuota, datos para pagar e historial (solo el administrador del consultorio). */
export default function MiSuscripcion() {
  const [s, setS] = useState<MiSus | null>(null);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    (async () => {
      const m = await miConsultorio().catch(() => null);
      if (!m) return;
      setAdmin(m.rol === 'admin');
      const sb = crearClienteNavegador();
      const [a, b] = await Promise.all([
        sb.rpc('mi_suscripcion', { cid: m.consultorio_id }),
        sb.from('pagos_plataforma').select('id, fecha, monto, metodo, plan, meses, vence_despues').eq('consultorio_id', m.consultorio_id).order('fecha', { ascending: false }),
      ]);
      if (!a.error) setS(a.data as MiSus);
      setPagos((b.data as Pago[]) || []);
    })();
  }, []);
  if (!s || s.estado === 'cortesia' || !admin) return null;
  const e = ESTADO_SUS[s.estado];
  return (
    <div className="card" style={{ marginBottom: 16, maxWidth: 720 }}>
      <div className="card-header"><h3>Mi suscripción</h3></div>
      <div className="card-body">
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
          <span className="sus-chip" style={{ color: e.color, background: e.fondo, fontSize: 13 }}>{e.t}</span>
          <span>Plan: <b>{PLAN_SUS[s.plan] || s.plan}</b></span>
          <span>{s.plan === 'prueba' ? 'Prueba hasta' : 'Vence'}: <b>{fechaSus(s.vence)}</b></span>
        </div>
        <table className="tabla compacta" style={{ marginBottom: 10 }}><tbody>
          <tr><td>Psicólogos en su cuenta</td><td className="num"><b>{s.psicologos}</b></td></tr>
          <tr><td>Pago mensual ({pesos(s.precio_mensual)} por psicólogo)</td><td className="num"><b>{pesos(s.cuota_mensual)}</b></td></tr>
          <tr><td>Pago anual (12 meses por el precio de 10)</td><td className="num"><b>{pesos(s.cuota_anual)}</b></td></tr>
        </tbody></table>
        {s.datos_pago ? <><label>Cómo pagar</label><div className="sus-datos">{s.datos_pago}</div></> : null}
        {pagos.length > 0 && (
          <>
            <label style={{ marginTop: 8 }}>Mis pagos</label>
            <table className="tabla compacta"><thead><tr><th>Fecha</th><th>Plan</th><th>Forma</th><th className="num">Monto</th><th>Cubre hasta</th></tr></thead>
              <tbody>{pagos.map((p) => <tr key={p.id}><td>{fechaSus(p.fecha)}</td><td>{PLAN_SUS[p.plan]} · {p.meses} mes(es)</td><td>{p.metodo}</td><td className="num">{pesos(p.monto)}</td><td>{fechaSus(p.vence_despues)}</td></tr>)}</tbody>
            </table>
          </>
        )}
        <p className="mutado" style={{ fontSize: 13, marginBottom: 0 }}>Recepción no cuenta para el cobro. Si su pago vence, tiene 10 días de gracia; después la plataforma queda en solo lectura, pero sus expedientes nunca se borran ni se ocultan.</p>
      </div>
    </div>
  );
}
