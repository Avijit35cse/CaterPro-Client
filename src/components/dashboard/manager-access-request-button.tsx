"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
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
        description="The backend records a Pending request for Admin review. Submitting this request does not grant Manager privileges. Extra form fields and documents are PENDING."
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
        <p className="text-sm font-medium text-brand" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
