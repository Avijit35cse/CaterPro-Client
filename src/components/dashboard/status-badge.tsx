type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_STYLES: Record<Tone, string> = {
  neutral: "border-[#E2E6DF] bg-[#F4F5F0] text-[#4F5A54]",
  success: "border-[#CFE1D6] bg-[#ECF5F0] text-[#1E5A41]",
  warning: "border-[#EAD8BD] bg-[#FBF4E8] text-[#825421]",
  danger: "border-[#E8C9C4] bg-[#FBF0EE] text-[#963C31]",
  info: "border-[#CFE0E7] bg-[#EEF6F9] text-[#315F70]",
};

const TONE_DOTS: Record<Tone, string> = {
  neutral: "bg-[#8B958F]",
  success: "bg-[#2F6B4F]",
  warning: "bg-[#C28A3D]",
  danger: "bg-[#B45043]",
  info: "bg-[#4C8194]",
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold leading-none ${TONE_STYLES[resolvedTone]}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOTS[resolvedTone]}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
