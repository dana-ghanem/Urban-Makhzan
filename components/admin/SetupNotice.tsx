import { cn } from "@/lib/utils";

/** Shown until Supabase keys are present in .env.local. */
export default function SetupNotice({ className }: { className?: string }) {
  return (
    <div className={cn("border border-line-strong bg-paper p-5 text-sm leading-relaxed", className)}>
      <p className="font-semibold">Database not connected yet</p>
      <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-ink-2">
        <li>Create a free project at supabase.com.</li>
        <li>
          In <em>SQL Editor</em>, run <code className="bg-paper-2 px-1">supabase/schema.sql</code>.
        </li>
        <li>
          In <em>Authentication → Users</em>, add an admin user, then run the <code className="bg-paper-2 px-1">insert into public.admins</code> line from the end of the schema file.
        </li>
        <li>
          Put the Project URL and publishable key in <code className="bg-paper-2 px-1">.env.local</code>:
          <pre className="mt-2 overflow-x-auto bg-ink p-3 text-xs text-paper">
            NEXT_PUBLIC_SUPABASE_URL=…{"\n"}NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=…
          </pre>
        </li>
        <li>Restart the dev server.</li>
      </ol>
    </div>
  );
}
