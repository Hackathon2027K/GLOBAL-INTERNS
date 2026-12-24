import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  withReasonInput?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  withReasonInput = false,
  reasonLabel = "Rejection Reason",
  reasonPlaceholder = "Explain why this is being rejected...",
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const [reason, setReason] = useState("");

  if (!open) return null;

  function handleConfirm() {
    onConfirm(withReasonInput ? reason.trim() : undefined);
    setReason("");
  }

  function handleClose() {
    setReason("");
    onCancel();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-2xl">
        {/* Red warning top strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-600 to-rose-600" />

        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
          aria-label="Close confirmation dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 ring-4 ring-rose-50">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="pr-6">
              <h2
                id="confirm-modal-title"
                className="text-base font-bold text-zinc-900"
              >
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {description}
              </p>
            </div>
          </div>

          {withReasonInput && (
            <div className="mt-4">
              <label className="block text-xs font-semibold text-zinc-700">
                {reasonLabel}
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={reasonPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={loading}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-50"
            >
              {loading ? "Processing..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

