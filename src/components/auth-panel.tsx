"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export function AuthPanel({ mode }: { mode: "login" | "signup" }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const signup = mode === "signup";
  async function submit(event: FormEvent) {
    event.preventDefault();
    const client = supabase();
    if (!client) return setMessage("Supabase is not configured yet. Add its URL and anonymous key in Vercel first.");
    setLoading(true); setMessage("");
    const result = signup
      ? await client.auth.signUp({ email, password, options: { data: { full_name: fullName, phone } } })
      : await client.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (result.error) return setMessage(result.error.message);
    if (signup) setMessage("Account created. Check your email to confirm your account, then sign in.");
    else window.location.href = "/account";
  }
  return <main className="auth-page"><section className="auth-brand"><p className="eyebrow">CRISPALA ACCOUNT</p><h1>Keep your<br/><em>crunch close.</em></h1><p>Sign in to review orders, follow shipments, and manage your account.</p></section><section className="auth-card"><p className="eyebrow">{signup ? "CREATE ACCOUNT" : "WELCOME BACK"}</p><h2>{signup ? "Join CRISPALA" : "Sign in"}</h2>{!isSupabaseConfigured && <p className="setup-note">Account services are awaiting Supabase configuration.</p>}<form onSubmit={submit}>{signup && <><label>Full name<input value={fullName} onChange={e => setFullName(e.target.value)} required/></label><label>Mobile number<input value={phone} onChange={e => setPhone(e.target.value)} required/></label></>}<label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required/></label><label>Password<input type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} required/></label>{message && <p className="form-message">{message}</p>}<button className="gold" disabled={loading}>{loading ? <LoaderCircle className="spin"/> : <ArrowRight size={17}/>} {signup ? "Create account" : "Sign in"}</button></form><p className="switcher">{signup ? "Already have an account?" : "New to CRISPALA?"} <Link href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create one"}</Link></p></section></main>;
}
