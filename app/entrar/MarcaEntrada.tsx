'use client';
import { useEffect, useState } from 'react';
import { MARCA } from '@/lib/marca';

/** Encabezado de la entrada: Brújula Clínica para psicólogos independientes (llegan con invitación o
 *  ya entraron antes en esta computadora); el Centro para su propio equipo. */
export default function MarcaEntrada({ invitacion }: { invitacion: boolean }) {
  const [brujula, setBrujula] = useState(invitacion);
  useEffect(() => { try { if (!invitacion) setBrujula(localStorage.getItem('marca') === 'brujula'); } catch { /* */ } }, [invitacion]);
  return brujula ? (
    <div className="marca">
      <img src={MARCA.icono} alt="" />
      <div><b>{MARCA.nombre}</b><small>{MARCA.lema}</small></div>
    </div>
  ) : (
    <div className="marca">
      <img src="/logo.png" alt="" />
      <div><b>Centro Psicológico Aquí y Ahora</b><small>Sistema de gestión clínica</small></div>
    </div>
  );
}
