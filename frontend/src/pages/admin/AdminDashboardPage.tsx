import { useEffect, useState } from "react";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from "lucide-react";
import { Footer } from "../../components/layout/Footer";
import { Navbar } from "../../components/layout/Navbar";
import { api } from "../../services/api";
import type { AdminOverview, ApprovalStatus } from "../../types";

type AdminTab = "partners" | "posts" | "interns";

export function AdminDashboardPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("partners");
  const [partnerFilter, setPartnerFilter] = useState<ApprovalStatus | "all">(
    "all"
  );
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const res = await api.getAdminOverview();
    if (res.success && res.data) setOverview(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleApprove(id: string) {
    const res = await api.approvePartner(id);
    if (res.success) {
      setMessage("Partner approved. They can now post virtual internships.");
      load();
    }
  }

  async function handleReject(id: string) {
    const res = await api.rejectPartner(id);
    if (res.success) {
      setMessage("Partner marked as rejected.");
      load();
    }
  }

  const filteredPartners =
    overview?.partners.filter((p) =>
      partnerFilter === "all" ? true : p.approvalStatus === partnerFilter
    ) ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
          Admin Control Panel
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Platform Overview, Partner Approvals &amp; Directory
        </h1>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            {message}
          </div>
        )}

        {overview && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <Users className="h-4 w-4 text-sky-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {overview.counts.interns}
                </p>
                <p className="text-xs text-slate-500">All Interns</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <Building2 className="h-4 w-4 text-emerald-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {overview.counts.partners}
                </p>
                <p className="text-xs text-slate-500">All Partners</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <Clock className="h-4 w-4 text-amber-600" />
                <p className="mt-2 text-2xl font-extrabold text-amber-900">
                  {overview.counts.pendingPartners}
                </p>
                <p className="text-xs font-semibold text-amber-700">
                  Pending Approval
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {overview.counts.activeInternships}
                </p>
                <p className="text-xs text-slate-500">Active Posts</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <Award className="h-4 w-4 text-emerald-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {overview.counts.completedInternships}
                </p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("partners")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  activeTab === "partners"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                Partners ({overview.partners.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("posts")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  activeTab === "posts"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                All Internship Posts ({overview.internships.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("interns")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  activeTab === "interns"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                All Interns ({overview.interns.length})
              </button>
            </div>

            {activeTab === "partners" && (
              <div className="mt-5">
                <div className="mb-4 flex flex-wrap gap-2">
                  {(["all", "pending", "approved", "rejected"] as const).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setPartnerFilter(status)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                          partnerFilter === status
                            ? "border-sky-600 bg-sky-600 text-white"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>

                <div className="space-y-3">
                  {filteredPartners.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {p.partnerName}
                          </p>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {p.sector}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Contact: {p.contactName} ({p.email}) · Joined{" "}
                          {p.createdAt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {p.approvalStatus === "approved" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approved
                          </span>
                        )}
                        {p.approvalStatus === "rejected" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Rejected
                          </span>
                        )}
                        {p.approvalStatus !== "approved" && (
                          <button
                            type="button"
                            onClick={() => handleApprove(p.id)}
                            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                        )}
                        {p.approvalStatus !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => handleReject(p.id)}
                            className="rounded-lg border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "posts" && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-bold">Internship Title</th>
                      <th className="px-4 py-3 font-bold">Partner</th>
                      <th className="px-4 py-3 font-bold">Duration</th>
                      <th className="px-4 py-3 font-bold">Applicants</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview.internships.map((post) => (
                      <tr key={post.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {post.title}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {post.partnerName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {post.duration}
                        </td>
                        <td className="px-4 py-3 font-semibold text-sky-700">
                          {post.applicantsCount ?? 0}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-700">
                            {post.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "interns" && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-bold">Intern Name</th>
                      <th className="px-4 py-3 font-bold">Email</th>
                      <th className="px-4 py-3 font-bold">University</th>
                      <th className="px-4 py-3 font-bold">Skills</th>
                      <th className="px-4 py-3 font-bold">Applications</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview.interns.map((i) => (
                      <tr key={i.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {i.fullName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{i.email}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {i.university}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {i.skills.join(", ") || "—"}
                        </td>
                        <td className="px-4 py-3 font-semibold text-sky-700">
                          {i.applicationsCount ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
