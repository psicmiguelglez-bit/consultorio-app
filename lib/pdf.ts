'use client';
// PDF en blanco y negro, formato convencional (hoja carta), con el logo del consultorio.
import { jsPDF } from 'jspdf';
import { cons, logoAbs, lineaDir } from '@/lib/marca';

export type SeccionPDF = { t: string; texto?: string | null };
export type DocPDF = {
  titulo: string;
  subtitulo?: string;
  filas: [string, string | number | null | undefined][];
  secciones: SeccionPDF[];
  firma?: string;          // nombre del psicólogo
  cedula?: string | null;  // cédula profesional (opcional; si no hay, queda la línea para escribirla a mano)
  pie?: string;
};

// Las fuentes estándar del PDF no traen todos los signos: se cambian por equivalentes
const limpio = (s: unknown) => String(s ?? '')
  .replace(/[—–]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/•/g, '-')
  .replace(/[^\u0000-ÿ\n]/g, '').replace(/\r/g, '');

let logoCache: string | null | undefined;
async function logoGris(): Promise<string | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    const img = new Image();
    const u = logoAbs(); if (!u) { logoCache = null; return null; }
    img.src = u;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const g = 0.299 * d.data[i] + 0.587 * d.data[i + 1] + 0.114 * d.data[i + 2];
      d.data[i] = d.data[i + 1] = d.data[i + 2] = g;
    }
    x.putImageData(d, 0, 0);
    logoCache = c.toDataURL('image/jpeg', 0.9);
  } catch { logoCache = null; }
  return logoCache;
}

export async function crearPDF(doc: DocPDF): Promise<Blob> {
  const pdf = new jsPDF({ unit: 'mm', format: 'letter' });
  const W = 215.9, H = 279.4, M = 18, ancho = W - 2 * M;
  let y = M;

  // Encabezado
  const logo = await logoGris();
  if (logo) { try { pdf.addImage(logo, 'JPEG', M, y - 2, 16, 16); } catch { /* */ } }
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12.5);
  pdf.text(limpio(cons().nombre.toUpperCase()), W / 2, y + 3, { align: 'center' });
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5);
  pdf.text(limpio(lineaDir()), W / 2, y + 8, { align: 'center' });
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13.5);
  pdf.text(limpio(doc.titulo.toUpperCase()), W / 2, y + 15, { align: 'center' });
  y += 18;
  if (doc.subtitulo) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.text(limpio(doc.subtitulo), W / 2, y + 1, { align: 'center' }); y += 5; }
  pdf.setLineWidth(0.5); pdf.line(M, y, W - M, y); y += 5;

  const salto = (alto: number) => { if (y + alto > H - 20) { pdf.addPage(); y = M; } };

  // Tabla de datos
  pdf.setLineWidth(0.25);
  const kW = ancho * 0.32;
  pdf.setFontSize(10.5);
  for (const [k, v] of doc.filas) {
    pdf.setFont('helvetica', 'normal');
    const lv = pdf.splitTextToSize(limpio(v == null || v === '' ? '-' : v), ancho - kW - 4);
    const alto = Math.max(1, lv.length) * 4.6 + 3;
    salto(alto);
    pdf.rect(M, y, kW, alto); pdf.rect(M + kW, y, ancho - kW, alto);
    pdf.setFont('helvetica', 'bold'); pdf.text(limpio(k), M + 2, y + 4.8);
    pdf.setFont('helvetica', 'normal'); pdf.text(lv, M + kW + 2, y + 4.8);
    y += alto;
  }
  y += 5;

  // Secciones de texto en recuadro
  for (const s of doc.secciones) {
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10.5);
    salto(14);
    pdf.text(limpio(s.t.toUpperCase()), M, y + 3); y += 5;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10.5);
    const lineas: string[] = pdf.splitTextToSize(limpio(s.texto && String(s.texto).trim() ? s.texto : '-'), ancho - 6);
    // El recuadro puede partirse entre hojas
    let i = 0;
    while (i < lineas.length) {
      const caben = Math.max(1, Math.floor((H - 20 - y - 4) / 4.8));
      if (caben < 2 && i === 0) { pdf.addPage(); y = M; continue; }
      const parte = lineas.slice(i, i + caben);
      const alto = parte.length * 4.8 + 4;
      pdf.rect(M, y, ancho, alto);
      pdf.text(parte, M + 3, y + 5.5);
      y += alto; i += parte.length;
      if (i < lineas.length) { pdf.addPage(); y = M; }
    }
    y += 5;
  }

  // Firma
  if (doc.firma !== undefined) {
    salto(30); y += 18;
    pdf.setLineWidth(0.3); pdf.line(W / 2 - 40, y, W / 2 + 40, y);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10.5);
    if (doc.firma) pdf.text(limpio(doc.firma), W / 2, y + 5, { align: 'center' });
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
    pdf.text('Psicólogo tratante', W / 2, y + (doc.firma ? 9.5 : 5), { align: 'center' });
    pdf.text(doc.cedula ? limpio('Cédula profesional: ' + doc.cedula) : 'Cédula profesional: ____________________', W / 2, y + (doc.firma ? 14 : 9.5), { align: 'center' });
  }

  // Pie con número de hoja
  const n = pdf.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    pdf.setPage(p);
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8);
    pdf.text(limpio(doc.pie || 'Documento confidencial · Expediente clínico'), M, H - 10);
    pdf.text(`Hoja ${p} de ${n}`, W - M, H - 10, { align: 'right' });
  }
  return pdf.output('blob');
}

export function descargarBlob(b: Blob, nombre: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
