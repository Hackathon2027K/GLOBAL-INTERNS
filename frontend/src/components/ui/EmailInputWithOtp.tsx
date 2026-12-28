import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../services/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface EmailInputWithOtpProps {
  email: string;
  onEmailChange: (value: string) => void;
  verified: boolean;
  onVerifiedChange: (verified: boolean, otpCode: string) => void;
  label?: string;
}

export function EmailInputWithOtp({
  email,
  onEmailChange,
  verified,
  onVerifiedChange,
  label = "Email Address *",
}: EmailInputWithOtpProps) {
  const [blurred, setBlurred] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "info" | "danger" | "success";
    text: string;
  } | null>(null);

  const trimmed = email.trim().toLowerCase();
  const isValidEmail = useMemo(() => EMAIL_RE.test(trimmed), [trimmed]);
  const showInvalid =
    !verified && blurred && trimmed.length > 0 && !isValidEmail;

  function resetVerification() {
    if (feedback) setFeedback(null);
    if (verified || linkSent) {
      setLinkSent(false);
      setOtpInput("");
      onVerifiedChange(false, "");
    }
  }

  async function handleSendVerification() {
    setBlurred(true);
    if (!isValidEmail) {
      setFeedback({
        type: "danger",
        text: "Please enter a valid email address first.",
      });
      return;
    }

    setSending(true);
    setFeedback(null);
    const res = await api.sendEmailOtp({ email: trimmed });
    setSending(false);

    if (!res.success) {
      setFeedback({
        type: "danger",
        text: res.error || "Unable to send verification email.",
      });
      return;
    }

    setLinkSent(true);
    setFeedback({
      type: "info",
      text: `Verification email sent to ${trimmed}. Click the link in your inbox (or enter the code if shown).`,
    });
  }

  async function handleCheckLinkStatus() {
    if (!isValidEmail) return;
    setChecking(true);
    setFeedback(null);
    const res = await api.checkEmailVerified({ email: trimmed });
    setChecking(false);

    if (!res.success || !res.data?.verified) {
      setFeedback({
        type: "danger",
        text:
          res.error ||
          "Not verified yet. Click the link in your inbox and try again.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: `Email verified (${trimmed})`,
    });
    onVerifiedChange(true, "email_link_verified");
  }

  async function handleVerifyOtp() {
    if (!isValidEmail) return;
    setVerifying(true);
    setFeedback(null);
    const res = await api.verifyEmailOtp({
      email: trimmed,
      otp: otpInput.trim(),
    });
    setVerifying(false);

    if (!res.success || !res.data?.verified) {
      setFeedback({
        type: "danger",
        text: res.error || "Invalid verification code.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: `Email verified (${trimmed})`,
    });
    onVerifiedChange(true, otpInput.trim());
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-zinc-700">
          {label}
        </label>
        {verified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Email Verified
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="email"
            required
            disabled={verified}
            value={email}
            onBlur={() => setBlurred(true)}
            onChange={(e) => {
              resetVerification();
              onEmailChange(e.target.value);
            }}
            placeholder="you@example.com"
            className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm text-zinc-900 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-600 ${
              showInvalid
                ? "border-rose-400 focus:border-rose-500"
                : verified
                  ? "border-emerald-300"
                  : "border-zinc-300 focus:border-teal-600"
            }`}
          />
        </div>

        {verified ? (
          <button
            type="button"
            onClick={resetVerification}
            className="shrink-0 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            Change
          </button>
        ) : (
          <button
            type="button"
            disabled={!isValidEmail || sending}
            onClick={() => void handleSendVerification()}
            className="shrink-0 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending
              ? "Sending..."
              : linkSent
                ? "Resend Email"
                : "Verify Email"}
          </button>
        )}
      </div>

      {showInvalid && !feedback && (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          Please enter a valid email address.
        </p>
      )}

      {/* Works with BOTH Supabase default verification link AND 6-digit OTP */}
      {linkSent && !verified && (
        <div className="space-y-2.5 rounded-xl border border-teal-200 bg-teal-50/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-teal-900">
              Open your inbox (or spam folder) and click the verification link,
              then confirm below:
            </p>
            <button
              type="button"
              disabled={checking}
              onClick={() => void handleCheckLinkStatus()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
              />
              {checking ? "Checking..." : "I've Clicked the Link"}
            </button>
          </div>

          <div className="flex flex-col gap-2 border-t border-teal-200/70 pt-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={otpInput}
                onChange={(e) =>
                  setOtpInput(e.target.value.replace(/[^\d]/g, "").slice(0, 8))
                }
                placeholder="Or enter 6-digit OTP code (if shown)"
                className="w-full rounded-lg border border-teal-300 bg-white px-3 py-1.5 font-mono text-xs tracking-widest text-zinc-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={otpInput.length < 6 || verifying}
              onClick={() => void handleVerifyOtp()}
              className="shrink-0 rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-50 disabled:opacity-50"
            >
              {verifying ? "Verifying..." : "Verify Code"}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <p
          className={`flex items-center gap-1.5 text-[11px] font-semibold ${
            feedback.type === "danger"
              ? "text-rose-600"
              : feedback.type === "success"
                ? "text-emerald-700"
                : "text-teal-700"
          }`}
        >
          {feedback.type === "danger" && (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          {feedback.type === "success" && (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </p>
      )}
    </div>
  );
}
