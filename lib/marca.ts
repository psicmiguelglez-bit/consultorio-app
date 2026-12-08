/** Marca de la plataforma y datos del consultorio que la usa.
 *  La plataforma se llama Brújula Clínica; cada consultorio ve SU nombre y SU logo
 *  en pantallas, recibos, documentos y mensajes de WhatsApp. */
export const MARCA = {
  nombre: 'Brújula Clínica',
  lema: 'Gestión clínica para psicólogos',
  icono: '/brujula.svg',
};

export type DatosCons = { nombre: string; domicilio: string; telefono: string; responsable: string; logo: string | null; centro?: boolean };

const VACIO: DatosCons = { nombre: 'Consultorio', domicilio: '', telefono: '', responsable: '', logo: null };

type Ventana = { __CONS?: DatosCons; DOCS_CENTRO?: { nombre: string; dom: string; tel: string; resp: string } };

/** Los guarda en la ventana para que los usen impresiones, PDF, WhatsApp y la Ruta (scripts clásicos) */
export function fijarCons(d: Partial<DatosCons>) {
  if (typeof window === 'undefined') return;
  const c: DatosCons = { ...VACIO, ...Object.fromEntries(Object.entries(d).filter(([, v]) => v != null && v !== '')) } as DatosCons;
  const w = window as unknown as Ventana;
  w.__CONS = c;
  w.DOCS_CENTRO = { nombre: c.nombre, dom: c.domicilio, tel: c.telefono, resp: c.responsable };
}

export function cons(): DatosCons {
  if (typeof window === 'undefined') return VACIO;
  return (window as unknown as Ventana).__CONS || VACIO;
}

/** URL completa del logo del consultorio (o '' si no tiene) — para ventanas de impresión */
export function logoAbs(): string {
  const l = cons().logo;
  if (!l) return '';
  if (/^data:|^https?:/.test(l)) return l;
  return (typeof location !== 'undefined' ? location.origin : '') + l;
}

/** <img> del logo para encabezados HTML impresos ('' si no hay logo) */
export function logoImg(clase = 'logo'): string {
  const u = logoAbs();
  return u ? `<img class="${clase}" src="${u}" alt="">` : '';
}

/** Encabezado de texto para impresiones: «NOMBRE» y debajo domicilio · teléfono */
export function lineaDir(): string {
  const c = cons();
  return [c.domicilio, c.telefono ? 'Tel. ' + c.telefono : ''].filter(Boolean).join(' · ');
}

/** Guarda en este navegador qué marca mostrar en la pantalla de entrada */
export function recordarMarca(plataforma: boolean) {
  try { localStorage.setItem('marca', plataforma ? 'brujula' : 'propia'); } catch { /* */ }
}
