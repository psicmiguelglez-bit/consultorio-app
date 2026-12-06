import FichaPaciente from '@/components/FichaPaciente';
export default async function EditarPaciente({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FichaPaciente id={id} />;
}
