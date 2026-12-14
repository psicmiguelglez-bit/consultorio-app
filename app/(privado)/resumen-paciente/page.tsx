import ResumenPaciente from '@/components/ResumenPaciente';

export default async function Pagina({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  return <ResumenPaciente id={p || ''} />;
}
