import ResumenCitas from '@/components/ResumenCitas';

export default async function Resumen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResumenCitas id={id} />;
}
