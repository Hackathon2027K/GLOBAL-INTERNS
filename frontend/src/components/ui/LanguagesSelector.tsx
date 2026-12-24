import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";

const PRESET_LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Bengali",
  "Marathi",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Arabic",
  "Portuguese",
  "Japanese",
  "Korean",
  "Indonesian",
  "Italian",
  "Dutch",
  "Russian",
  "Turkish",
  "Vietnamese",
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
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRESET_LANGUAGES;
    return PRESET_LANGUAGES.filter((l) => l.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    const timer = window.setTimeout(() => searchRef.current?.focus(), 20);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.clearTimeout(timer);
    };
  }, [open]);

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

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-zinc-700">
        {label}
      </label>

      {/* Multi-select Dropdown Trigger */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery("");
        }}
        className="mt-1 flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-left text-sm text-zinc-900 transition hover:border-zinc-400 focus:border-teal-600 focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {value.length === 0 ? (
            <span className="text-zinc-400">Select languages known...</span>
          ) : (
            value.map((lang) => (
              <span
                key={lang}
                className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200"
              >
                {lang}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLanguage(lang);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleLanguage(lang);
                    }
                  }}
                  className="rounded p-0.5 text-teal-700 hover:bg-teal-100"
                  aria-label={`Remove ${lang}`}
                >
                  <X className="h-3 w-3" />
                </span>
              </span>
            ))
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search languages..."
              className="w-full text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>

          <ul className="max-h-48 overflow-y-auto py-1">
            {filtered.map((lang) => {
              const selected = value.some(
                (v) => v.toLowerCase() === lang.toLowerCase()
              );
              return (
                <li key={lang}>
                  <button
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                      selected
                        ? "bg-teal-50 font-semibold text-teal-900"
                        : "text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <span>{lang}</span>
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                    )}
                  </button>
                </li>
              );
            })}

            {filtered.length === 0 && (
              <li className="px-3 py-2 text-xs text-zinc-400">
                Not in list — add it via Other below.
              </li>
            )}
          </ul>

          {/* Other (Free Text) Option */}
          <div className="border-t border-zinc-100 bg-zinc-50/70 p-2">
            {!showOtherInput ? (
              <button
                type="button"
                onClick={() => setShowOtherInput(true)}
                className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Other (Enter custom language)
              </button>
            ) : (
              <div className="flex gap-1.5">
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
                  placeholder="Type language (e.g. Polish, Swahili)..."
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-teal-600 focus:outline-none"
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
        </div>
      )}
    </div>
  );
}
