import ArticleForm from "@/components/admin/forms/ArticleForm";

export default async function EditArticleFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArticleForm key={id} id={id} />;
}
