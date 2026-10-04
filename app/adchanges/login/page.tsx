"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { currentAdmin } from "@/lib/admin/api";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import SetupNotice from "@/components/admin/SetupNotice";
import LineArt from "@/components/ui/LineArt";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already signed in (e.g. via the keyboard shortcut): go straight to the dashboard.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    currentAdmin()
      .then((a) => a && router.replace("/adchanges/dashboard"))
      .catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const client = getBrowserClient();
    if (!client) return;
    setBusy(true);
    setError(null);
    // Usernames are turned into the account email by the database; emails work too.
    const name = username.trim();
    let email = name;
    if (!name.includes("@")) {
      const { data: found, error: lookupError } = await client.rpc("admin_login_email", { p_username: name });
      if (lookupError && !/admin_login_email/.test(lookupError.message)) {
        setError(/fetch|network/i.test(lookupError.message) ? "No internet connection. Signing in needs a connection the first time." : lookupError.message);
        setBusy(false);
        return;
      }
      email = typeof found === "string" ? found : "";
    }
    const { data, error: authError } = email
      ? await client.auth.signInWithPassword({ email, password })
      : { data: { user: null }, error: { message: "Invalid login credentials" } };
    if (authError || !data.user) {
      // Same message for unknown usernames and wrong passwords, so nothing is revealed.
      setError(authError?.message === "Invalid login credentials" ? "Wrong username or password." : (authError?.message ?? "Could not sign in."));
      setBusy(false);
      return;
    }
    const { data: admin } = await client.from("admins").select("id").eq("id", data.user.id).maybeSingle();
    if (!admin) {
      await client.auth.signOut();
      setError("This account is not registered as an Urban Makhzan admin. Ask an administrator to add you.");
      setBusy(false);
      return;
    }
    router.replace("/adchanges/dashboard");
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-paper lg:flex">
        <LineArt className="pointer-events-none absolute -bottom-10 -end-16 h-[70%] w-auto text-paper/[0.07]" />
        <div className="relative">
          <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-12 w-auto" />
          <p className="eyebrow mt-6 !text-[0.625rem] text-paper/45">Write · Publish · Connect</p>
        </div>
        <div className="relative">
          <p className="display max-w-md text-5xl">
            The archive <em>starts here.</em>
          </p>
          <span className="accent-rule mt-6" />
          <p className="mt-6 max-w-sm text-paper/65">Add places, articles, publications and projects. Everything you publish appears on the website in English and Arabic.</p>
        </div>
        <p className="eyebrow relative flex items-center gap-2.5 text-paper/40">
          <span className="size-1.5 rounded-full bg-red" aria-hidden />
          People · Places · Heritage · Future
        </p>
      </div>

      <div className="flex flex-col justify-center px-5 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="mb-10 h-10 w-auto lg:hidden" />
          <p className="eyebrow text-muted">Welcome back,</p>
          <h1 className="display mt-3 text-4xl">Sign in</h1>
          <span className="accent-rule mt-4" />
          <p className="mt-4 text-sm text-muted">Urban Makhzan content administration</p>

          {!isSupabaseConfigured ? (
            <SetupNotice className="mt-8" />
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              <label className="block">
                <span className="eyebrow mb-2 block text-faint">Username</span>
                <input type="text" required autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={username} onChange={(e) => setUsername(e.target.value)} className="input rounded-md bg-card" />
              </label>
              <label className="block">
                <span className="eyebrow mb-2 block text-faint">Password</span>
                <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input rounded-md bg-card" />
              </label>
              {error && <p className="border-s-2 border-rust bg-paper px-3 py-2 text-sm text-rust">{error}</p>}
              <button disabled={busy} className="btn btn-dark w-full justify-center disabled:opacity-60">
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          )}
          <Link href="/en" className="mt-10 inline-block text-sm text-muted hover:text-ink">
            ← Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
