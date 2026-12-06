'use client';
import { useEffect, useRef } from 'react';
import { Chart, registerables, type ChartConfiguration } from 'chart.js';
Chart.register(...registerables);
Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
Chart.defaults.color = '#747f8e';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Grafica({ config }: { config: ChartConfiguration<any> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = new Chart(ref.current, { ...config, options: { responsive: true, maintainAspectRatio: false, ...(config.options || {}) } });
    // Al imprimir, la gráfica se redibuja al tamaño de la hoja
    const antes = () => { try { c.resize(); } catch { /* */ } };
    window.addEventListener('beforeprint', antes);
    window.addEventListener('afterprint', antes);
    return () => { window.removeEventListener('beforeprint', antes); window.removeEventListener('afterprint', antes); c.destroy(); };
  }, [config]);
  return <canvas ref={ref} />;
}
