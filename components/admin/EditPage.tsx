"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ContentTable } from "@/types/content";
import SiteForm from "./forms/SiteForm";
import ArticleForm from "./forms/ArticleForm";
import PublicationForm from "./forms/PublicationForm";
import ProjectForm from "./forms/ProjectForm";

const forms = { sites: SiteForm, articles: ArticleForm, publications: PublicationForm, projects: ProjectForm };

/**
 * Opens the editor for ?id=…; without an id it starts a new record with a fresh
 * id and puts it in the address, so a refresh or crash reopens the same draft.
 */
export default function EditPage({ table }: { table: ContentTable }) {
  const params = useSearchParams();
  const [newId] = useState(() => crypto.randomUUID());
  const id = params.get("id") ?? newId;

  useEffect(() => {
    if (!params.get("id")) window.history.replaceState(null, "", `/adchanges/${table}/edit?id=${id}`);
  }, [params, table, id]);

  const Form = forms[table];
  return <Form key={id} id={id} />;
}
