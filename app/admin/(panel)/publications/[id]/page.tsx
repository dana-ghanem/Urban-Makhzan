import PublicationForm from "@/components/admin/forms/PublicationForm";

export default async function EditPublicationFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicationForm key={id} id={id} />;
}
