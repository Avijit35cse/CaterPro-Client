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
      <div className="auth-card min-w-0 p-6 sm:p-9">
        <p className="auth-card-kicker">Your CaterPro account</p>
        <h2 className="auth-card-title">Log in</h2>
        <p id="auth-note" className="auth-card-copy">
          Your session is kept across page reloads and can be ended from the
          account menu.
        </p>
        <div className="mt-7">
          <LoginForm />
        </div>
        <p className="auth-card-footer">
          New to CaterPro?{" "}
          <Link href="/register" className="auth-link">
            Create an account
          </Link>
        </p>
      </div>
      <p className="auth-footnote">
        Access is directed according to the role returned by your account profile.
      </p>
    </AuthPageShell>
  );
}
