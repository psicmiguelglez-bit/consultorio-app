import MedicamentosPaciente from '@/components/MedicamentosPaciente';

export default async function Medicamentos({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MedicamentosPaciente id={id} />;
}
