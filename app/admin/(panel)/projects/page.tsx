import RecordList from "@/components/admin/RecordList";

export const metadata = { title: "Projects" };

export default function ProjectsListPage() {
  return <RecordList table="projects" />;
}
