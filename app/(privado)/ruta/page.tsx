import { Suspense } from 'react';
import RutaClinica from '@/components/RutaClinica';

export default function Ruta() {
  return <Suspense fallback={<p className="mutado">Cargando…</p>}><RutaClinica /></Suspense>;
}
