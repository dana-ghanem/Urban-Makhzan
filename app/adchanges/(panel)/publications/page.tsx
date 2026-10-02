import RecordList from "@/components/admin/RecordList";

export const metadata = { title: "Publications" };

export default function PublicationsListPage() {
  return <RecordList table="publications" />;
}
