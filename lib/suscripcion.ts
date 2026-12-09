// Suscripción a la plataforma (SQL 15 · 0014_suscripciones.sql)
export type EstadoSus = 'cortesia' | 'prueba' | 'al_corriente' | 'por_vencer' | 'gracia' | 'solo_lectura';
export type MiSus = {
  estado: EstadoSus; plan: string; vence: string | null; dias: number | null; fin_gracia: string | null;
  psicologos: number; precio_mensual: number; cuota_mensual: number; cuota_anual: number; datos_pago: string;
};

export const ESTADO_SUS: Record<EstadoSus, { t: string; color: string; fondo: string }> = {
  cortesia: { t: 'Cortesía', color: '#475569', fondo: '#f1f5f9' },
  prueba: { t: 'En prueba', color: '#1d4ed8', fondo: '#eff6ff' },
  al_corriente: { t: 'Al corriente', color: '#2f7a47', fondo: '#e9f6ec' },
  por_vencer: { t: 'Por vencer', color: '#9a6700', fondo: '#fff7e6' },
  gracia: { t: 'Vencido · en gracia', color: '#c2410c', fondo: '#fff1e8' },
  solo_lectura: { t: 'Solo lectura', color: '#b91c1c', fondo: '#fdecec' },
};
export const PLAN_SUS: Record<string, string> = { prueba: 'Prueba', mensual: 'Mensual', anual: 'Anual', cortesia: 'Cortesía' };

export const pesos = (n: number) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fechaSus = (iso: string | null | undefined) => { if (!iso) return '—'; const [a, m, d] = iso.slice(0, 10).split('-'); return `${Number(d)} ${MESES[Number(m) - 1]} ${a}`; };
