"use client";

import type { ApplicationStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  wishlist:  "bg-slate-100 text-slate-600",
  applied:   "bg-blue-100 text-blue-700",
  screening: "bg-purple-100 text-purple-700",
  interview: "bg-amber-100 text-amber-700",
  offer:     "bg-emerald-100 text-emerald-700",
  rejected:  "bg-red-100 text-red-600",
  accepted:  "bg-green-100 text-green-700",
  withdrawn: "bg-gray-100 text-gray-500",
};

interface Props {
  status: ApplicationStatus;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize",
        STATUS_STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export const ALL_STATUSES: ApplicationStatus[] = [
  "wishlist",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "accepted",
  "withdrawn",
];
