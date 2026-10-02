"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import SetupNotice from "@/components/admin/SetupNotice";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const client = getBrowserClient();
    if (!client) return;
    setBusy(true);
    setError(null);
    const { data, error: authError } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (authError || !data.user) {
      setError(authError?.message === "Invalid login credentials" ? "Wrong email or password." : (authError?.message ?? "Could not sign in."));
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
    router.replace("/admin/dashboard");
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-12 w-auto self-start" />
        <div>
          <p className="display max-w-md text-5xl">The archive starts here.</p>
          <p className="mt-5 max-w-sm text-paper/65">Add places, articles, publications and projects. Everything you publish appears on the website in English and Arabic.</p>
        </div>
        <p className="eyebrow text-paper/40">People · Places · Heritage · Future</p>
      </div>

      <div className="flex flex-col justify-center px-5 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="mb-10 h-10 w-auto lg:hidden" />
          <h1 className="display text-4xl">Sign in</h1>
          <p className="mt-2 text-sm text-muted">Urban Makhzan content administration</p>

          {!isSupabaseConfigured ? (
            <SetupNotice className="mt-8" />
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              <label className="block">
                <span className="eyebrow mb-2 block text-faint">Email</span>
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input bg-paper" />
              </label>
              <label className="block">
                <span className="eyebrow mb-2 block text-faint">Password</span>
                <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input bg-paper" />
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
