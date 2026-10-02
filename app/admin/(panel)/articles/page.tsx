import RecordList from "@/components/admin/RecordList";

export const metadata = { title: "Articles" };

export default function ArticlesListPage() {
  return <RecordList table="articles" />;
}
