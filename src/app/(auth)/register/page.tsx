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
      <div className="surface-card min-w-0 p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Join CaterPro
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-forest">Customer registration</h2>
        <p id="auth-note" className="mt-3 text-sm leading-7 text-ink-muted">
          New accounts receive the Customer role by default. Manager and Admin
          roles cannot be selected during registration.
        </p>
        <div className="mt-7">
          <RegisterForm />
        </div>
        <p className="mt-6 border-t border-line pt-5 text-sm leading-7 text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest underline decoration-terracotta/50 underline-offset-4 hover:text-terracotta">
            Log in
          </Link>
        </p>
      </div>
      <p className="mt-5 text-center text-xs leading-6 text-ink-muted">
        Catering manager access is reviewed separately through the existing
        admin-controlled approval process.
      </p>
    </AuthPageShell>
  );
}
