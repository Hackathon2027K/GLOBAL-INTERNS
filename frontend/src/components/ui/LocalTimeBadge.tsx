import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { normalizeTimezone } from "./TimezoneSelect";

interface LocalTimeBadgeProps {
  timezone?: string;
}

function formatTimeForZone(tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  }
}

export function LocalTimeBadge({ timezone }: LocalTimeBadgeProps) {
  const tz = normalizeTimezone(timezone || "UTC");
  const [timeText, setTimeText] = useState(() => formatTimeForZone(tz));

  useEffect(() => {
    setTimeText(formatTimeForZone(tz));
    const interval = window.setInterval(() => {
      setTimeText(formatTimeForZone(tz));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [tz]);

  return (
    <span
      title={`Local time in ${tz}`}
      className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 sm:inline-flex"
    >
      <Clock className="h-3.5 w-3.5 text-teal-700" />
      <span className="font-semibold text-zinc-900">{timeText}</span>
      <span className="text-[11px] text-zinc-500">
        · {tz.replace(/_/g, " ")}
      </span>
    </span>
  );
}

