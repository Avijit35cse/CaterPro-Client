
import type { ReactNode } from "react";
import { CaterProAssistant } from "./caterpro-assistant";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="public-site flex min-h-screen min-w-0 flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <CaterProAssistant />
    </div>
  );
}
