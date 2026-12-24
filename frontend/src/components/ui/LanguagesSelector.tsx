import { useState } from "react";
import { Check, Plus, X } from "lucide-react";

const PRESET_LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Arabic",
  "Portuguese",
  "Japanese",
  "Korean",
  "Indonesian",
];

interface LanguagesSelectorProps {
  value: string[];
  onChange: (languages: string[]) => void;
  label?: string;
}

export function LanguagesSelector({
  value,
  onChange,
  label = "Languages Known",
}: LanguagesSelectorProps) {
  const [showOther, setShowOther] = useState(false);
  const [otherText, setOtherText] = useState("");

  function toggleLanguage(lang: string) {
    if (value.some((v) => v.toLowerCase() === lang.toLowerCase())) {
      onChange(value.filter((v) => v.toLowerCase() !== lang.toLowerCase()));
    } else {
      onChange([...value, lang]);
    }
  }

  function addCustomLanguages() {
    const entries = otherText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) return;

    const next = [...value];
    for (const item of entries) {
      if (!next.some((v) => v.toLowerCase() === item.toLowerCase())) {
        next.push(item);
      }
    }
    onChange(next);
    setOtherText("");
  }

  const customLanguages = value.filter(
    (v) => !PRESET_LANGUAGES.some((p) => p.toLowerCase() === v.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-zinc-700">
          {label}
        </label>
        <span className="text-[11px] text-zinc-400">
          Select multiple or add custom
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESET_LANGUAGES.map((lang) => {
          const active = value.some(
            (v) => v.toLowerCase() === lang.toLowerCase()
          );
          return (
            <button
              key={lang}
              type="button"
              onClick={() => toggleLanguage(lang)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? "border-teal-600 bg-teal-50 text-teal-800"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              {active && <Check className="h-3 w-3 text-teal-700" />}
              {lang}
            </button>
          );
        })}

        {customLanguages.map((lang) => (
          <span
            key={lang}
            className="inline-flex items-center gap-1 rounded-full border border-teal-600 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800"
          >
            <Check className="h-3 w-3 text-teal-700" />
            {lang}
            <button
              type="button"
              onClick={() => toggleLanguage(lang)}
              className="ml-0.5 rounded-full p-0.5 text-teal-700 hover:bg-teal-100"
              aria-label={`Remove ${lang}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        <button
          type="button"
          onClick={() => setShowOther((prev) => !prev)}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
            showOther
              ? "border-zinc-800 bg-zinc-900 text-white"
              : "border-dashed border-zinc-300 bg-zinc-50 text-zinc-700 hover:border-teal-600 hover:text-teal-800"
          }`}
        >
          <Plus className="h-3 w-3" />
          Other
        </button>
      </div>

      {showOther && (
        <div className="flex gap-2">
          <input
            type="text"
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomLanguages();
              }
            }}
            placeholder="Type language(s), e.g. Telugu, Malayalam, Dutch..."
            className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-900 focus:border-teal-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={addCustomLanguages}
            className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-teal-800"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}

