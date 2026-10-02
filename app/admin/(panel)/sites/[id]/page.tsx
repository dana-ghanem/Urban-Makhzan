import SiteForm from "@/components/admin/forms/SiteForm";

export default async function EditSiteFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SiteForm key={id} id={id} />;
}
