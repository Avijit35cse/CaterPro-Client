"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { CheckIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError, type ApiResult } from "@/lib/api-client";

type ManagerAccessRequestButtonProps = {
  readonly onRequest: () => Promise<ApiResult<{ requestId: string; status: string; submittedAt: string }>>;
};

export function ManagerAccessRequestButton({ onRequest }: ManagerAccessRequestButtonProps) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <ConfirmationDialog
        triggerLabel="Request Catering Manager access"
        title="Submit a Manager access request?"
        description="The request is sent to an Admin for review. Submitting it does not grant Manager access; the request must be approved first."
        confirmLabel="Submit request"
        busy={busy}
        onConfirm={async () => {
          setBusy(true);
          const result = await onRequest();
          setBusy(false);
          if (!result.ok) {
            showToast({
              tone: "error",
              title: "Request could not be submitted",
              description: describeApiError(result),
            });
            return;
          }
          setMessage(`Request ${result.data.requestId} is Pending Admin review.`);
          showToast({ tone: "success", title: "Manager access request submitted" });
        }}
      />
      {message && (
        <p
          className="flex items-start gap-2 rounded-lg border border-[#F3AE58] bg-[#FCE9D2] px-3 py-2 text-sm font-medium text-[#442E13]"
          role="status"
        >
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}
