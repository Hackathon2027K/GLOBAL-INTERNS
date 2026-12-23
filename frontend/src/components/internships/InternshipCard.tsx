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
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-sky-300 hover:shadow-md">
      <div>
        {/* Actively Hiring Badge (Internshala style) */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
            <TrendingUp className="h-3 w-3" />
            Actively hiring
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            {internship.companySector}
          </span>
        </div>

        {/* Title & Company */}
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold leading-snug text-slate-900 group-hover:text-sky-600">
              {internship.title}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">
              {internship.companyName}
            </p>
          </div>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${internship.companyAccent}`}
          >
            {internship.companyInitials}
          </span>
        </div>

        {/* Key Metadata Row */}
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Home className="h-3.5 w-3.5 text-slate-400" />
            <span>Work from home · {internship.mode}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {internship.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Apply by {internship.deadline}
            </span>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {internship.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Internship · {internship.spotsAvailable} openings
        </span>
        <Link
          to={`/internships/${internship.id}`}
          className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-600 transition hover:text-sky-700"
        >
          View details
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

