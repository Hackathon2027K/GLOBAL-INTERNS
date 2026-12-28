import { Link } from "react-router-dom";
import {
  Calendar,
  ChevronRight,
  Clock,
  Home,
  TrendingUp,
} from "lucide-react";
import type { Internship } from "../../types";

interface InternshipCardProps {
  internship: Internship;
}

export function InternshipCard({ internship }: InternshipCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs transition hover:border-teal-300 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
            <TrendingUp className="h-3 w-3" />
            Actively hiring
          </span>
          <span className="text-[11px] font-medium text-zinc-400">
            {internship.partnerSector}
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold leading-snug text-zinc-900 group-hover:text-teal-700">
              {internship.title}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-zinc-500">
              {internship.partnerName}
            </p>
          </div>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${internship.partnerAccent}`}
          >
            {internship.partnerInitials}
          </span>
        </div>

        <div className="mt-4 space-y-2 border-t border-zinc-100 pt-3 text-xs text-zinc-600">
          <div className="flex items-center gap-2">
            <Home className="h-3.5 w-3.5 text-zinc-400" />
            <span>
              {internship.mode === "Remote" ||
              internship.mode === "Virtual / Remote"
                ? "Remote · Work from anywhere"
                : internship.mode === "Hybrid"
                  ? "Hybrid · Flexible location"
                  : "On-Site · In-office"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              {internship.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              Apply by {internship.deadline}
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {internship.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-3.5">
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
          Internship · {internship.spotsAvailable} openings
        </span>
        <Link
          to={`/internships/${internship.id}`}
          className="inline-flex items-center gap-0.5 text-xs font-bold text-teal-700 transition hover:text-teal-800"
        >
          View details
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
