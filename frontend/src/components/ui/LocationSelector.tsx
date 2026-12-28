import { useEffect, useMemo, useState } from "react";
import type { ICity, IState } from "country-state-city";
import { findCountryByName, type CountryOption } from "../../data/countries";
import { CountrySelect } from "./CountrySelect";

type CscModule = typeof import("country-state-city");

interface LocationSelectorProps {
  country: string;
  countryCode: string;
  state: string;
  city: string;
  onChange: (next: {
    country: string;
    countryCode: string;
    state: string;
    city: string;
    countryMeta?: CountryOption;
  }) => void;
  required?: boolean;
  countryLabel?: string;
}

export function LocationSelector({
  country,
  countryCode,
  state,
  city,
  onChange,
  required = true,
  countryLabel = "Country *",
}: LocationSelectorProps) {
  const [csc, setCsc] = useState<CscModule | null>(null);

  useEffect(() => {
    let active = true;
    import("country-state-city").then((mod) => {
      if (active) setCsc(mod);
    });
    return () => {
      active = false;
    };
  }, []);

  const resolvedCode = useMemo(
    () => countryCode || findCountryByName(country)?.code || "IN",
    [countryCode, country]
  );

  const states: IState[] = useMemo(
    () => (csc ? (csc.State.getStatesOfCountry(resolvedCode) ?? []) : []),
    [csc, resolvedCode]
  );

  const selectedStateObj = useMemo(
    () =>
      states.find(
        (s) => s.name.toLowerCase() === state.trim().toLowerCase()
      ),
    [states, state]
  );

  const cities: ICity[] = useMemo(() => {
    if (!csc) return [];
    if (selectedStateObj) {
      return (
        csc.City.getCitiesOfState(resolvedCode, selectedStateObj.isoCode) ?? []
      );
    }
    if (states.length === 0) {
      return csc.City.getCitiesOfCountry(resolvedCode) ?? [];
    }
    return [];
  }, [csc, resolvedCode, selectedStateObj, states.length]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <label className="block text-xs font-semibold text-zinc-700">
          {countryLabel}
        </label>
        <CountrySelect
          className="mt-1"
          value={country}
          onChange={(name, meta) => {
            onChange({
              country: name,
              countryCode: meta.code,
              state: "",
              city: "",
              countryMeta: meta,
            });
          }}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700">
          State / Province{required ? " *" : ""}
        </label>
        {states.length > 0 ? (
          <select
            required={required}
            value={state}
            onChange={(e) =>
              onChange({
                country,
                countryCode: resolvedCode,
                state: e.target.value,
                city: "",
              })
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="">Select state</option>
            {states.map((s) => (
              <option key={s.isoCode} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            required={required}
            value={state}
            onChange={(e) =>
              onChange({
                country,
                countryCode: resolvedCode,
                state: e.target.value,
                city,
              })
            }
            placeholder="Enter state / region"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
          />
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700">
          City{required ? " *" : ""}
        </label>
        {cities.length > 0 ? (
          <select
            required={required}
            value={city}
            onChange={(e) =>
              onChange({
                country,
                countryCode: resolvedCode,
                state,
                city: e.target.value,
              })
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="">Select city</option>
            {cities.map((c) => (
              <option key={`${c.name}-${c.latitude}`} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            required={required}
            value={city}
            onChange={(e) =>
              onChange({
                country,
                countryCode: resolvedCode,
                state,
                city: e.target.value,
              })
            }
            placeholder="Enter city"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-teal-600 focus:outline-none"
          />
        )}
      </div>
    </div>
  );
}
