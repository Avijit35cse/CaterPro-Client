type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_STYLES: Record<Tone, string> = {
  neutral: "border-[#DBD4C2] bg-[#F8F1E5] text-[#675A4A]",
  success: "border-[#F3AE58]/60 bg-[#FCE9D2] text-[#442E13]",
  warning: "border-[#DE6F6F]/45 bg-[#FDF0F0] text-[#8F3F3F]",
  danger: "border-[#DE6F6F] bg-[#FBE7E7] text-[#8F3F3F]",
  info: "border-[#DBD4C2] bg-white text-[#442E13]",
};

const TONE_DOTS: Record<Tone, string> = {
  neutral: "bg-[#675A4A]",
  success: "bg-[#F3AE58]",
  warning: "bg-[#DE6F6F]",
  danger: "bg-[#DE6F6F]",
  info: "bg-[#442E13]",
};

const STATUS_TONES: Readonly<Record<string, Tone>> = {
  "Not Applicable": "neutral",
  "Not Started": "info",
  Preparation: "info",
  "In Progress": "warning",
  Completed: "success",
  Pending: "warning",
  Confirmed: "success",
  Rejected: "danger",
  Cancelled: "danger",
  Paid: "success",
  Failed: "danger",
  Refunded: "info",
  "Awaiting Payment": "warning",
  Approved: "success",
  Active: "success",
  Inactive: "neutral",
  "Not recorded": "neutral",
  Available: "success",
  Unavailable: "warning",
  Visible: "success",
  Hidden: "danger",
  Published: "success",
  Unpublished: "neutral",
};

export function statusTone(label: string): Tone {
  const mappedTone = STATUS_TONES[label];
  if (mappedTone) return mappedTone;
  if (label.includes("Completed")) return "success";
  if (label.includes("Awaiting")) return "warning";
  return "neutral";
}

type StatusBadgeProps = {
  label: string;
  tone?: Tone;
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const resolvedTone = tone ?? statusTone(label);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.04em] leading-none ${TONE_STYLES[resolvedTone]}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOTS[resolvedTone]}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
