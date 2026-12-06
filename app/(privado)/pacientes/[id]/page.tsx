import CitasPaciente from '@/components/CitasPaciente';

export default async function Paciente({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CitasPaciente id={id} />;
}
