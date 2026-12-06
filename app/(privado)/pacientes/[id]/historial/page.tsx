import HistorialClinico from '@/components/HistorialClinico';

export default async function Historial({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HistorialClinico id={id} />;
}
