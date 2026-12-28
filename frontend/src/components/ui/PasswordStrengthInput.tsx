import { useState } from "react";
import { Check, Circle, Eye, EyeOff } from "lucide-react";

export interface PasswordRuleResult {
  key: string;
  label: string;
  passed: boolean;
}

export function evaluatePasswordRules(password: string): {
  rules: PasswordRuleResult[];
  isValid: boolean;
  score: number;
} {
  const rules: PasswordRuleResult[] = [
    { key: "len", label: "At least 8 characters", passed: password.length >= 8 },
    { key: "upper", label: "Uppercase letter (A–Z)", passed: /[A-Z]/.test(password) },
    { key: "lower", label: "Lowercase letter (a–z)", passed: /[a-z]/.test(password) },
    { key: "num", label: "Number (0–9)", passed: /\d/.test(password) },
    {
      key: "special",
      label: "Special character (!@#$%^&*)",
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];
  const score = rules.filter((r) => r.passed).length;
  return { rules, isValid: score === rules.length, score };
}

interface PasswordStrengthInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export function PasswordStrengthInput({
  value,
  onChange,
  label = "Password *",
}: PasswordStrengthInputProps) {
  const [show, setShow] = useState(false);
  const { rules, score } = evaluatePasswordRules(value);

  const strengthLabel =
    score <= 2 ? "Weak" : score <= 4 ? "Moderate" : "Strong";
  const barColor =
    score <= 2
      ? "bg-rose-500"
      : score <= 4
        ? "bg-amber-500"
        : "bg-emerald-600";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-zinc-700">
          {label}
        </label>
        {value.length > 0 && (
          <span
            className={`text-[11px] font-bold ${
              score <= 2
                ? "text-rose-600"
                : score <= 4
                  ? "text-amber-700"
                  : "text-emerald-700"
            }`}
          >
            {strengthLabel}
          </span>
        )}
      </div>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Create a strong password"
          className="w-full rounded-lg border border-zinc-300 py-2 pl-3 pr-10 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {/* Strength meter bar */}
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-1 rounded-full transition ${
              value.length > 0 && score >= step ? barColor : "bg-zinc-200"
            }`}
          />
        ))}
      </div>

      {/* Requirement checklist */}
      <ul className="grid grid-cols-1 gap-1 pt-0.5 sm:grid-cols-2">
        {rules.map((r) => (
          <li
            key={r.key}
            className={`flex items-center gap-1.5 text-[11px] font-medium ${
              r.passed ? "text-emerald-700" : "text-zinc-500"
            }`}
          >
            {r.passed ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 text-zinc-300" />
            )}
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

