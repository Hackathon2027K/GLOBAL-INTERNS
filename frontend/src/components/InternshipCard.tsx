import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  Clock,
  GraduationCap,
  Laptop,
} from "lucide-react";
import type { Internship } from "../types";

interface InternshipCardProps {
  internship: Internship;
}

export function InternshipCard({ internship }: InternshipCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div>
        {/* Partner Header */}
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${internship.companyAccent}`}
          >
            {internship.companyInitials}
          </span>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              <span>{internship.companyName}</span>
            </div>
            <span className="inline-block text-[11px] font-medium text-slate-400">
              {internship.companySector}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-900 group-hover:text-indigo-700">
          {internship.title}
        </h3>

        {/* Duration & Mode */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            {internship.duration}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <Laptop className="h-3.5 w-3.5 text-emerald-600" />
            {internship.mode}
          </span>
        </div>

        {/* Skills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {internship.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-indigo-100 bg-indigo-50/70 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Eligibility */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
          <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>{internship.eligibility}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500">
          {internship.spotsAvailable} virtual spots open
        </span>
        <Link
          to={`/internships/${internship.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
        >
          View Details &amp; Apply
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

