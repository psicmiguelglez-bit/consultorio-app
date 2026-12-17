// Reconocer al mismo paciente aunque el ID o el nombre se hayan escrito con errores pequeños
import { sinAcentos } from '@/lib/opciones';

/** «PAT-20260331-0001», «20260331-0001», «pat 20260331 0001» → «202603310001» */
export function normId(s: string) {
  return sinAcentos(s || '').replace(/^\s*(id\s*[:#-]?\s*)?/, '').replace(/^pat(?=[\s_-]*\d)/, '').replace(/[^0-9a-z]/g, '');
}

const pal = (s: string) => sinAcentos(s).replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 1);

function lev(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// una letra de más, de menos o cambiada (solo en palabras de 3+ letras, y con la misma inicial)
const casi = (a: string, b: string) => a === b || (a.length >= 3 && b.length >= 3 && a[0] === b[0] && lev(a, b) <= 1);

/**
 * ¿Es la misma persona? Exacto, o con errores pequeños:
 * apellidos pegados («RAMIREZQUINTERO»), una letra distinta («Bautista/Baustista», «Lia/Lya»), un apellido de menos.
 * Pide al menos 2 palabras exactas, o 1 exacta si el nombre más corto tiene 3 o más palabras.
 */
export function mismoNombreFlexible(a: string, b: string) {
  const A = pal(a), B = pal(b);
  if (A.length < 2 || B.length < 2) return false;
  if (A.join('') === B.join('')) return true;   // mismas letras, espacios distintos
  const [corto, largo] = A.length <= B.length ? [A, B] : [B, A];
  // se juntan pares de palabras del largo por si en el corto vienen pegadas
  const largoX = [...largo, ...largo.slice(0, -1).map((w, i) => w + largo[i + 1])];
  let exactas = 0;
  for (const w of corto) {
    if (largoX.includes(w)) { exactas++; continue; }
    if (!largoX.some((x) => casi(w, x))) return false;
  }
  return exactas >= 2 || (exactas >= 1 && corto.length >= 3);
}
