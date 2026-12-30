import type { Metadata } from "next";
import { UnauthorizedActions } from "@/components/auth/unauthorized-actions";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to open this CaterPro workspace.",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <main id="main-content" className="bg-[#F2EADA]">
      <PageHeader
        kicker="403 / Access denied"
        title="This workspace is not available for your role."
        lead="CaterPro separates Customer, Catering Manager, and Admin workspaces. Your account does not have permission to open the page you requested."
      />
      <section className="container-shell py-12 sm:py-16">
        <div className="surface-card mx-auto max-w-2xl p-6 sm:p-8">
          <p className="section-kicker">Continue safely</p>
          <h2 className="section-title mt-4 text-[2rem]">
            Use an action that matches your account.
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#675A4A]">
            If you are signed in, return to your role dashboard. If you need
            access to another workspace, ask an Admin to review your account
            role.
          </p>
          <UnauthorizedActions />
        </div>
      </section>
    </main>
  );
}
