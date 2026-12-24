import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

export type AlertVariant = "success" | "warning" | "danger" | "info";

export interface AlertMessage {
  variant: AlertVariant;
  title?: string;
  message: string;
}

interface AlertBannerProps {
  alert: AlertMessage | null;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  {
    wrapper: string;
    iconColor: string;
    dismissColor: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    wrapper: "border-emerald-300 bg-emerald-50 text-emerald-950",
    iconColor: "text-emerald-600",
    dismissColor: "text-emerald-700 hover:bg-emerald-100",
    Icon: CheckCircle2,
  },
  warning: {
    wrapper: "border-amber-300 bg-amber-50 text-amber-950",
    iconColor: "text-amber-600",
    dismissColor: "text-amber-800 hover:bg-amber-100",
    Icon: AlertTriangle,
  },
  danger: {
    wrapper: "border-rose-300 bg-rose-50 text-rose-950",
    iconColor: "text-rose-600",
    dismissColor: "text-rose-700 hover:bg-rose-100",
    Icon: AlertCircle,
  },
  info: {
    wrapper: "border-teal-300 bg-teal-50 text-teal-950",
    iconColor: "text-teal-700",
    dismissColor: "text-teal-800 hover:bg-teal-100",
    Icon: Info,
  },
};

export function AlertBanner({
  alert,
  onDismiss,
  className = "",
}: AlertBannerProps) {
  if (!alert) return null;

  const style = VARIANT_STYLES[alert.variant];
  const Icon = style.Icon;

  return (
    <div
      role={alert.variant === "danger" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs shadow-2xs ${style.wrapper} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
        <div>
          {alert.title && <p className="font-bold">{alert.title}</p>}
          <p className={alert.title ? "mt-0.5 font-medium" : "font-semibold"}>
            {alert.message}
          </p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={`shrink-0 rounded-lg p-1 transition ${style.dismissColor}`}
          aria-label="Dismiss alert"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

