import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your CaterPro account.",
};

export default function LoginPage() {
  return (
    <AuthPageShell
      kicker="Account access"
      title="Welcome back to your table."
      lead="Log in with your email and password or continue with Google to return to your CaterPro account and role-based dashboard."
    >
      <div className="surface-card min-w-0 p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Your CaterPro account
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-forest">Log in</h2>
        <p id="auth-note" className="mt-3 text-sm leading-7 text-ink-muted">
          Your session is kept across page reloads and can be ended from the
          account menu.
        </p>
        <div className="mt-7">
          <LoginForm />
        </div>
        <p className="mt-6 border-t border-line pt-5 text-sm leading-7 text-ink-muted">
          New to CaterPro?{" "}
          <Link href="/register" className="font-semibold text-forest underline decoration-terracotta/50 underline-offset-4 hover:text-terracotta">
            Create an account
          </Link>
        </p>
      </div>
      <p className="mt-5 text-center text-xs leading-6 text-ink-muted">
        Access is directed according to the role returned by your account profile.
      </p>
    </AuthPageShell>
  );
}
