import { Suspense } from "react";
import EditPage from "@/components/admin/EditPage";

export default function Edit() {
  return (
    <Suspense>
      <EditPage table="publications" />
    </Suspense>
  );
}
