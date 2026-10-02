import ProjectForm from "@/components/admin/forms/ProjectForm";

export default async function EditProjectFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectForm key={id} id={id} />;
}
