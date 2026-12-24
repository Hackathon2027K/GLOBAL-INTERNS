import * as Flags from "country-flag-icons/react/3x2";
import { Globe } from "lucide-react";

interface CountryFlagProps {
  code?: string;
  className?: string;
}

const flagMap = Flags as Record<
  string,
  React.ComponentType<{ className?: string; title?: string }>
>;

export function CountryFlag({
  code,
  className = "h-3.5 w-5 rounded-[2px] object-cover shadow-2xs ring-1 ring-black/10",
}: CountryFlagProps) {
  const upper = code?.trim().toUpperCase();
  const FlagComponent = upper ? flagMap[upper] : undefined;

  if (!FlagComponent) {
    return <Globe className="h-3.5 w-4 shrink-0 text-zinc-400" />;
  }

  return <FlagComponent className={`shrink-0 ${className}`} title={upper} />;
}

