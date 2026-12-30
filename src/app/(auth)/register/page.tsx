import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your CaterPro customer account.",
};

export default function RegisterPage() {
  return (
    <AuthPageShell
      kicker="Get started"
      title="Your next gathering starts here."
      lead="Create a CaterPro account with email or Google to explore packages, request bookings, and follow your event details in one place."
    >
      <div className="auth-card min-w-0 p-6 sm:p-9">
        <p className="auth-card-kicker">Join CaterPro</p>
        <h2 className="auth-card-title">Customer registration</h2>
        <p id="auth-note" className="auth-card-copy">
          New accounts receive the Customer role by default. Manager and Admin
          roles cannot be selected during registration.
        </p>
        <div className="mt-7">
          <RegisterForm />
        </div>
        <p className="auth-card-footer">
          Already have an account?{" "}
          <Link href="/login" className="auth-link">
            Log in
          </Link>
        </p>
      </div>
      <p className="auth-footnote">
        Catering manager access is reviewed separately through the existing
        admin-controlled approval process.
      </p>
    </AuthPageShell>
  );
}
