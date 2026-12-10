'use client';
import CambiarClave from './CambiarClave';

export default function CambiarClaveObligatorio() {
  return <CambiarClave obligatorio alTerminar={() => { window.location.href = '/inicio'; }} />;
}
