import RecordList from "@/components/admin/RecordList";

export const metadata = { title: "Sites" };

export default function SitesListPage() {
  return <RecordList table="sites" />;
}
