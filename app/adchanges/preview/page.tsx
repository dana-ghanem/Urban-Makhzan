import { Suspense } from "react";
import Preview from "@/components/admin/Preview";

export const metadata = { title: "Preview" };

export default function PreviewPage() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
