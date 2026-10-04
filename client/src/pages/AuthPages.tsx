import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import ForbesShell from "@/components/ForbesShell";
import { UserRound, ArrowUpRight } from "lucide-react";

export function AuthPage({ mode = "login" }: { mode?: "login" | "signup" | "forgot" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setLocation("/account");
    });
  }, [setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage({ type: "success", text: "Check your email for the confirmation link." });
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setLocation("/account");
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage({ type: "success", text: "Check your email for the reset link." });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const title = mode === "login" ? "Welcome back." : mode === "signup" ? "Create your FORBES50 account." : "Reset password";
  const dek = mode === "login" ? "Sign in to access your reading list and account settings." : mode === "signup" ? "Build a private reading list and receive the stories that matter to you." : "Enter your email to receive a password reset link.";

  return (
    <ForbesShell>
      <div className="utility-page container-narrow">
        <p className="eyebrow">Account access</p>
        <h1>{title}</h1>
        <p className="utility-page__dek">{dek}</p>

        <div className="utility-card" style={{ maxWidth: 400, margin: "0 auto" }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {message && (
              <div style={{ padding: 12, borderRadius: 4, background: message.type === "error" ? "#fee2e2" : "#dcfce7", color: message.type === "error" ? "#991b1b" : "#166534", fontSize: 14 }}>
                {message.text}
              </div>
            )}
            
            <div style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "left" }}>
              <label htmlFor="email" style={{ fontSize: 13, fontWeight: 600 }}>Email Address</label>
              <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 4, fontFamily: "var(--sans)" }} />
            </div>

            {mode !== "forgot" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "left" }}>
                <label htmlFor="password" style={{ fontSize: 13, fontWeight: 600 }}>Password</label>
                <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 4, fontFamily: "var(--sans)" }} />
              </div>
            )}

            <button type="submit" disabled={loading} className="button button--dark" style={{ marginTop: 8 }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"}
            </button>
          </form>

          <div style={{ marginTop: 24, fontSize: 13, color: "var(--muted)" }}>
            {mode === "login" ? (
              <>
                Don't have an account? <Link href="/signup" className="text-link">Sign up</Link><br/><br/>
                Forgot your password? <Link href="/forgot-password" className="text-link">Reset it here</Link>
              </>
            ) : (
              <>
                Already have an account? <Link href="/login" className="text-link">Sign in</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </ForbesShell>
  );
}

export function AccountPage() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
      if (!session) setLocation("/login");
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) setLocation("/login");
    });

    return () => subscription.unsubscribe();
  }, [setLocation]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setLocation("/");
  };

  if (loading) return null;

  return (
    <ForbesShell>
      <div className="utility-page container-narrow">
        <p className="eyebrow">Your account</p>
        <h1>Your reading life, in one place.</h1>
        
        <div className="utility-card" style={{ textAlign: "left", maxWidth: 600, margin: "0 auto" }}>
          <h3>Account Details</h3>
          <p style={{ marginTop: 12, marginBottom: 24, color: "var(--muted)" }}>
            Signed in as <strong>{session?.user?.email}</strong>
          </p>

          <div style={{ display: "flex", gap: 12 }}>
            <button className="button button--outline" onClick={handleSignOut}>
              Sign out
            </button>
            <Link href="/admin" className="button button--dark">
              Go to CMS <ArrowUpRight size={14}/>
            </Link>
          </div>
        </div>
      </div>
    </ForbesShell>
  );
}
