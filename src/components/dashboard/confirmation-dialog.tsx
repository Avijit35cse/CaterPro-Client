"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { SpinnerIcon } from "@/components/ui/icons";

type ConfirmationDialogProps = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  previewNote?: string;
  onConfirm?: () => void | Promise<void>;
  busy?: boolean;
};

export function ConfirmationDialog({
  triggerLabel,
  title,
  description,
  confirmLabel,
  previewNote,
  onConfirm,
  busy = false,
}: ConfirmationDialogProps) {
  const [open, setOpen] = useState(false);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(
    (returnFocus: boolean) => {
      if (busy) return;
      setRestoreFocus(returnFocus);
      setOpen(false);
    },
    [busy],
  );

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (restoreFocus) triggerRef.current?.focus();
      return;
    }
    cancelRef.current?.focus();
  }, [open, restoreFocus]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }

      const dialog = dialogRef.current;
      if (event.key !== "Tab" || !dialog) return;

      const focusable = dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  async function handleConfirm() {
    if (!onConfirm || busy) return;
    await onConfirm();
    setRestoreFocus(true);
    setOpen(false);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="btn-secondary"
        onClick={() => {
          setRestoreFocus(false);
          setOpen(true);
        }}
      >
        {triggerLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#2d1d0b]/70 p-4 backdrop-blur-sm sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) close(true);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={busy}
            className="surface-card max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto border-[#DBD4C2] p-6 shadow-2xl sm:p-7"
          >
            <h2 id={titleId} className="font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
              {title}
            </h2>
            <p id={descriptionId} className="mt-3 text-sm leading-7 text-[#675A4A]">
              {description}
            </p>
            {previewNote && (
              <div
                className="mt-4 rounded-lg border border-[#DBD4C2] bg-[#F2EADA] p-3 text-xs leading-5 text-[#675A4A]"
                role="note"
              >
                {previewNote}
              </div>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => close(true)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={!onConfirm || busy}
                onClick={() => void handleConfirm()}
              >
                {busy && <SpinnerIcon className="h-4 w-4 animate-spin" />}
                {busy ? "Working..." : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
