'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { hora12, sumarDias } from '@/lib/fechas';
import { hoyISO } from '@/lib/opciones';

type C = { hora_inicio: string; costo: number | null; paciente_id: string; pacientes: { nombre_completo: string; fuente: string | null } | null };

// Mismo formato que el sistema actual: «• hora – Nombre · Sesión N · $costo · Fuente»
export default function AgendaRecepcion({ onCerrar }: { onCerrar: () => void }) {
  const [fecha, setFecha] = useState(sumarDias(hoyISO(), 1));
  const [texto, setTexto] = useState('Cargando…');
  const [tel, setTel] = useState('');
  useEffect(() => { try { setTel(localStorage.getItem('tel_recepcion') || ''); } catch {} }, []);
  useEffect(() => {
    (async () => {
      const sb = crearClienteNavegador();
      const { data } = await sb.from('citas').select('hora_inicio, costo, paciente_id, pacientes(nombre_completo, fuente)')
        .eq('fecha', fecha).neq('estatus', 'CANCELADA').order('hora_inicio');
      const L = (data as unknown as C[]) || [];
      const ids = [...new Set(L.map((c) => c.paciente_id))];
      const cuenta: Record<string, number> = {};
      if (ids.length) {
        const { data: r } = await sb.from('citas').select('paciente_id').in('paciente_id', ids).eq('estatus', 'REALIZADA').lt('fecha', fecha);
        ((r as { paciente_id: string }[]) || []).forEach((x) => { cuenta[x.paciente_id] = (cuenta[x.paciente_id] || 0) + 1; });
      }
      const d = new Date(fecha + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
      setTexto(L.length
        ? `Agenda del ${d}:\n\n` + L.map((c) => `• ${hora12(c.hora_inicio)} – ${c.pacientes?.nombre_completo} · Sesión ${(cuenta[c.paciente_id] || 0) + 1}${Number(c.costo) ? ' · $' + Number(c.costo) : ''}${c.pacientes?.fuente ? ' · ' + c.pacientes.fuente : ''}`).join('\n')
        : `Agenda del ${d}: sin citas.`);
    })();
  }, [fecha]);
  const num = tel.replace(/\D/g, '');
  const wa = `https://wa.me/${num.length === 10 ? '52' + num : num}?text=${encodeURIComponent(texto)}`;
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>📤 Agenda a recepción</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <div className="rejilla">
          <div><label>Día</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
          <div><label>WhatsApp de recepción</label><input value={tel} onChange={(e) => { setTel(e.target.value); try { localStorage.setItem('tel_recepcion', e.target.value); } catch {} }} placeholder="10 dígitos" /></div>
        </div>
        <label>Mensaje</label>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} style={{ minHeight: 180 }} />
        <div className="acciones" style={{ position: 'static' }}>
          <a className={'boton chico btn-wa'} href={num ? wa : undefined} target="_blank" rel="noreferrer" onClick={(e) => { if (!num) { e.preventDefault(); alert('Escriba el WhatsApp de recepción'); } }}>Enviar por WhatsApp</a>
          <button className="boton sec chico" onClick={() => navigator.clipboard?.writeText(texto)}>Copiar</button>
        </div>
      </div>
    </div>
  );
}
