"use client";

import { useId, useState } from "react";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";

export type AssignableUserRole = "Customer" | "Catering Manager" | "Admin";

const ROLE_OPTIONS: readonly AssignableUserRole[] = [
  "Customer",
  "Catering Manager",
  "Admin",
];

type AdminRoleControlProps = {
  readonly userName: string;
  readonly currentRole: AssignableUserRole;
  readonly disabled?: boolean;
  readonly disabledLabel?: string;
  readonly busy?: boolean;
  readonly onChange: (role: AssignableUserRole) => void | Promise<void>;
};

export function AdminRoleControl({
  userName,
  currentRole,
  disabled = false,
  disabledLabel = "Role change unavailable",
  busy = false,
  onChange,
}: AdminRoleControlProps) {
  const [nextRole, setNextRole] = useState<AssignableUserRole>(currentRole);
  const selectId = useId();

  if (disabled) {
    return (
      <p className="inline-flex rounded-lg border border-[#E2E6DF] bg-[#FAFBF8] px-2.5 py-1.5 text-xs leading-5 text-[#66716A]">
        {disabledLabel}
      </p>
    );
  }

  return (
    <div className="min-w-[11rem] space-y-1.5">
      <label htmlFor={selectId} className="sr-only">
        New role for {userName}
      </label>
      <select
        id={selectId}
        className="field-input w-full text-sm"
        value={nextRole}
        disabled={busy}
        onChange={(event) => setNextRole(event.target.value as AssignableUserRole)}
      >
        {ROLE_OPTIONS.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>

      {nextRole === currentRole ? (
        <p className="text-xs text-[#66716A]">Choose a different role to continue.</p>
      ) : (
        <ConfirmationDialog
          triggerLabel="Change role"
          title={`Change role for ${userName}?`}
          description={`This will change the account role from ${currentRole} to ${nextRole}. The change is applied only after the server accepts it.`}
          confirmLabel={`Set role to ${nextRole}`}
          busy={busy}
          onConfirm={() => onChange(nextRole)}
        />
      )}
    </div>
  );
}
