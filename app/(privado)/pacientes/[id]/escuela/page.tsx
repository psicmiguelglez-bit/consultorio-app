import EscuelaPaciente from '@/components/EscuelaPaciente';

export default async function Escuela({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EscuelaPaciente id={id} />;
}
