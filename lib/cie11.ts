'use client';
/**
 * Buscador oficial de la CIE-11 (OMS · Embedded Coding Tool 1.8), en español.
 * Se carga una sola vez desde el CDN de la OMS; cada buscador de la página tiene su número (iNo).
 * CIE-11 © OMS · Licencia CC BY-ND 3.0 IGO (no se modifican los códigos).
 */
export type Cie11Sel = { code: string; title: string; uri: string };
type ECTGlobal = { Handler: { configure: (s: object, c?: object) => void; bind: (ino: string) => void; clear: (ino: string) => void } };

const JS = 'https://icdcdn.who.int/embeddedct/icd11ect-1.8.js', CSS = 'https://icdcdn.who.int/embeddedct/icd11ect-1.8.css';
const oyentes = new Map<string, (s: Cie11Sel) => void>();
let carga: Promise<ECTGlobal> | null = null;

export function cie11Navegador(code: string) {
  return 'https://icd.who.int/browse/2026-01/mms/es#' + encodeURIComponent(code);
}

export function cargarCie11(): Promise<ECTGlobal> {
  if (carga) return carga;
  carga = new Promise((resolver, rechazar) => {
    const w = window as unknown as { ECT?: ECTGlobal };
    const listo = () => {
      const ECT = w.ECT;
      if (!ECT) { rechazar(new Error('No cargó el buscador de la OMS')); return; }
      ECT.Handler.configure(
        { apiServerUrl: 'https://id.who.int', apiSecured: true, language: 'es', autoBind: false, popupMode: false, wordsAvailable: true, chaptersAvailable: true, flexisearchAvailable: true, height: '420px' },
        {
          getNewTokenFunction: async () => {
            const r = await fetch('/api/cie11/token', { cache: 'no-store' });
            const j = await r.json();
            if (!r.ok) throw new Error(j.error || 'Sin token');
            return j.token as string;
          },
          selectedEntityFunction: (s: { iNo: string; code: string; title?: string; selectedText?: string; linearizationUri?: string; foundationUri?: string }) => {
            const f = oyentes.get(String(s.iNo));
            if (f) f({ code: s.code || '', title: String(s.title || s.selectedText || '').replace(/<[^>]+>/g, ''), uri: s.linearizationUri || s.foundationUri || '' });
            try { ECT.Handler.clear(String(s.iNo)); } catch { /* */ }
          },
        },
      );
      resolver(ECT);
    };
    if (!document.querySelector(`link[href="${CSS}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS; document.head.appendChild(l); }
    if (w.ECT) { listo(); return; }
    const s = document.createElement('script'); s.src = JS; s.async = true;
    s.onload = listo; s.onerror = () => { carga = null; rechazar(new Error('No se pudo cargar el buscador de la OMS (revise su internet).')); };
    document.body.appendChild(s);
  });
  return carga;
}

export function escucharCie11(ino: string, f: (s: Cie11Sel) => void) { oyentes.set(ino, f); return () => { oyentes.delete(ino); }; }
