'use client';
import { useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';

export type DatosForm = { id: string; nombre: string; domicilio: string; telefono: string; responsable: string; logo: string | null };

/** Reduce la imagen a un logo pequeño (máx. 320 px) para guardarlo junto con el consultorio */
async function logoPequeno(archivo: File): Promise<string> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise<HTMLImageElement>((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('No se pudo leer la imagen.')); i.src = url; });
    const k = Math.min(1, 320 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}

/** Formulario con nombre, domicilio, teléfono, responsable y logo del consultorio (solo administrador) */
export default function DatosConsultorio({ inicial, alGuardar, textoBoton = 'Guardar datos' }: { inicial: DatosForm; alGuardar?: (d: DatosForm) => void; textoBoton?: string }) {
  const [d, setD] = useState<DatosForm>(inicial);
  const [msj, setMsj] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const cambia = (k: keyof DatosForm) => (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value });

  async function elegirLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { setMsj('Elija una imagen (PNG o JPG).'); return; }
    try { setD({ ...d, logo: await logoPequeno(f) }); setMsj(''); } catch (er) { setMsj((er as Error).message); }
  }
  async function guardar() {
    if (!d.nombre.trim()) { setMsj('Escriba el nombre del consultorio.'); return; }
    setOcupado(true); setMsj('');
    const fila = { nombre: d.nombre.trim(), domicilio: d.domicilio.trim() || null, telefono: d.telefono.trim() || null, responsable: d.responsable.trim() || null, logo: d.logo };
    const { error } = await crearClienteNavegador().from('consultorios').update(fila).eq('id', d.id);
    setOcupado(false);
    if (error) { setMsj(/column/.test(error.message) ? 'Falta correr el SQL 12 en Supabase.' : error.message); return; }
    setMsj('✅ Guardado');
    alGuardar?.(d);
  }

  return (
    <div className="datos-cons">
      <div className="rejilla">
        <div><label>Nombre del consultorio *</label><input value={d.nombre} onChange={cambia('nombre')} placeholder="Consultorio Psic. …" /></div>
        <div><label>Psicólogo(a) responsable</label><input value={d.responsable} onChange={cambia('responsable')} placeholder="Mtra. / Mtro. …" /></div>
        <div><label>Domicilio</label><input value={d.domicilio} onChange={cambia('domicilio')} placeholder="Calle, número, colonia, ciudad" /></div>
        <div><label>Teléfono</label><input value={d.telefono} onChange={cambia('telefono')} placeholder="10 dígitos" inputMode="tel" /></div>
      </div>
      <label>Logo (opcional)</label>
      <div className="logo-fila">
        <div className="logo-caja">{d.logo ? <img src={d.logo} alt="Logo" /> : <span>Sin logo</span>}</div>
        <div>
          <input type="file" accept="image/*" onChange={elegirLogo} />
          {d.logo && <button type="button" className="boton sec chico" onClick={() => setD({ ...d, logo: null })}>Quitar logo</button>}
          <p className="mutado" style={{ fontSize: 12, margin: '4px 0 0' }}>Sale en recibos, constancias y documentos impresos.</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 12 }}>
        <button className="boton" disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : textoBoton}</button>
        <span className={msj.startsWith('✅') ? 'mutado' : 'error'} style={{ margin: 0 }}>{msj}</span>
      </div>
    </div>
  );
}
