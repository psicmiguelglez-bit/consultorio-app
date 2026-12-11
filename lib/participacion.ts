// Estrellas de participación del buzón de sugerencias (SQL 19).
// Puntos: enviada 1 · aceptada 3 · ya hecha 5 · revisada/descartada 1.
export type Nivel = { estrellas: number; min: number; nombre: string; beneficio: string };

// BENEFICIOS: pendientes de que el Mtro. González los confirme. Mientras BENEFICIOS_ACTIVOS sea false
// la pantalla solo dice que habrá beneficios, sin prometer ninguno.
export const BENEFICIOS_ACTIVOS = false;
export const NIVELES: Nivel[] = [
  { estrellas: 1, min: 1, nombre: 'Participante', beneficio: 'Reconocimiento en la plataforma.' },
  { estrellas: 2, min: 5, nombre: 'Colaborador', beneficio: 'Acceso anticipado a las funciones nuevas.' },
  { estrellas: 3, min: 12, nombre: 'Aliado de Brújula', beneficio: '15 % de descuento en su suscripción.' },
  { estrellas: 4, min: 25, nombre: 'Co-creador', beneficio: '1 mes gratis cada año.' },
  { estrellas: 5, min: 45, nombre: 'Consejo clínico', beneficio: '2 meses gratis al año y su nombre en los créditos.' },
];

export function nivelDe(puntos: number) {
  let actual: Nivel | null = null;
  for (const n of NIVELES) if (puntos >= n.min) actual = n;
  const sig = NIVELES.find((n) => puntos < n.min) || null;
  const base = actual?.min || 0;
  const avance = sig ? Math.round(((puntos - base) / (sig.min - base)) * 100) : 100;
  return { actual, sig, avance, faltan: sig ? sig.min - puntos : 0 };
}

export const ESTADOS: Record<string, { t: string; c: string }> = {
  nueva: { t: 'Recibida', c: '#64748b' },
  revisada: { t: 'Leída', c: '#0369a1' },
  aceptada: { t: 'Aceptada ⭐', c: '#b45309' },
  hecha: { t: 'Ya está en la plataforma ✅', c: '#15803d' },
  descartada: { t: 'No por ahora', c: '#94a3b8' },
};
export const TIPOS: Record<string, string> = { mejora: '💡 Idea de mejora', error: '🐞 Algo no funciona', opinion: '💬 Opinión' };
