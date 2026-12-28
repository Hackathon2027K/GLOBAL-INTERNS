import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Eye,
  Menu,
  RefreshCw,
  Search,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import {
  InternKycModal,
  PartnerDetailModal,
  PostDetailModal,
} from "../../components/admin/AdminDetailModals";
import {
  AdminSidebar,
  type AdminSection,
} from "../../components/admin/AdminSidebar";
import {
  AlertBanner,
  type AlertMessage,
} from "../../components/ui/AlertBanner";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import type {
  AdminOverview,
  ApplicationStatus,
  ApprovalStatus,
  InternRecord,
  Internship,
  PartnerAccount,
} from "../../types";

const SECTION_TITLES: Record<AdminSection, string> = {
  overview: "Platform Overview",
  partners: "Partner Approvals & Directory",
  posts: "Internship Posts Moderation",
  interns: "Registered Interns",
  applications: "All Applications",
  reviews: "Partner Performance Reviews",
};

function ApprovalBadge({ status }: { status?: string }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
        <CheckCircle2 className="h-3 w-3" /> Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200/70">
        <XCircle className="h-3 w-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200/80">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState("");
  const [partnerFilter, setPartnerFilter] = useState<ApprovalStatus | "all">(
    "all"
  );
  const [postFilter, setPostFilter] = useState<ApprovalStatus | "all">("all");
  const [appFilter, setAppFilter] = useState<ApplicationStatus | "all">("all");

  // Modals
  const [selectedPartner, setSelectedPartner] = useState<PartnerAccount | null>(
    null
  );
  const [selectedPost, setSelectedPost] = useState<Internship | null>(null);
  const [selectedIntern, setSelectedIntern] = useState<InternRecord | null>(
    null
  );
  const [rejectPartnerTarget, setRejectPartnerTarget] =
    useState<PartnerAccount | null>(null);
  const [rejectPostTarget, setRejectPostTarget] = useState<Internship | null>(
    null
  );
  const [rejectKycTarget, setRejectKycTarget] = useState<InternRecord | null>(
    null
  );
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [alert, setAlert] = useState<AlertMessage | null>(null);

  async function load() {
    setLoading(true);
    const res = await api.getAdminOverview();
    if (res.success && res.data) {
      setOverview(res.data);
    } else if (res.error) {
      setAlert({
        variant: "danger",
        title: "Failed to load Admin overview",
        message: res.error,
      });
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleViewKycDoc(
    internId: string,
    kind: "college" | "passport"
  ) {
    const res = await api.getKycDocumentUrl(internId, kind);
    if (res.success && res.data?.signedUrl) {
      window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setAlert({
        variant: "danger",
        message: res.error || "No verification document uploaded for this intern.",
      });
    }
  }

  async function handleVerifyInternKyc(internId: string) {
    setActionLoading(true);
    const res = await api.reviewInternKyc(internId, { status: "verified" });
    setActionLoading(false);
    if (res.success) {
      setSelectedIntern(null);
      setAlert({ variant: "success", message: "Intern KYC marked as verified." });
      void load();
    } else {
      setAlert({ variant: "danger", message: res.error || "Failed to update KYC." });
    }
  }

  async function handleConfirmRejectKyc(reason?: string) {
    if (!rejectKycTarget) return;
    setActionLoading(true);
    const res = await api.reviewInternKyc(rejectKycTarget.id, {
      status: "rejected",
      reason: reason?.trim() || "Document verification failed.",
    });
    setActionLoading(false);
    setRejectKycTarget(null);
    if (res.success) {
      setSelectedIntern(null);
      setAlert({ variant: "warning", message: "Intern KYC marked as rejected." });
      void load();
    } else {
      setAlert({ variant: "danger", message: res.error || "Failed to reject KYC." });
    }
  }

  async function handleApprovePartner(id: string) {
    setActionLoading(true);
    const res = await api.approvePartner(id);
    setActionLoading(false);
    if (res.success) {
      setSelectedPartner(null);
      setAlert({
        variant: "success",
        message: "Partner approved. They can now submit internship posts.",
      });
      void load();
    } else {
      setAlert({
        variant: "danger",
        title: "Partner approval failed",
        message: res.error || "Unable to approve partner.",
      });
    }
  }

  async function handleConfirmRejectPartner(reason?: string) {
    if (!rejectPartnerTarget) return;
    setActionLoading(true);
    const res = await api.rejectPartner(rejectPartnerTarget.id, reason);
    setActionLoading(false);
    if (res.success) {
      setRejectPartnerTarget(null);
      setSelectedPartner(null);
      setAlert({
        variant: "warning",
        message: "Partner marked as rejected and rejection reason recorded.",
      });
      void load();
    } else {
      setAlert({
        variant: "danger",
        title: "Rejection failed",
        message: res.error || "Unable to reject partner.",
      });
    }
  }

  async function handleApprovePost(id: string) {
    setActionLoading(true);
    const res = await api.approveInternship(id);
    setActionLoading(false);
    if (res.success) {
      setSelectedPost(null);
      setAlert({
        variant: "success",
        message: "Internship post approved and published to interns.",
      });
      void load();
    } else {
      setAlert({
        variant: "danger",
        title: "Post approval failed",
        message: res.error || "Unable to approve internship post.",
      });
    }
  }

  async function handleConfirmRejectPost(reason?: string) {
    if (!rejectPostTarget) return;
    setActionLoading(true);
    const res = await api.rejectInternship(rejectPostTarget.id, reason);
    setActionLoading(false);
    if (res.success) {
      setRejectPostTarget(null);
      setSelectedPost(null);
      setAlert({
        variant: "warning",
        message: "Internship post rejected and reason saved.",
      });
      void load();
    } else {
      setAlert({
        variant: "danger",
        title: "Post rejection failed",
        message: res.error || "Unable to reject internship post.",
      });
    }
  }

  async function handleOpenResume(app: { internId: string; resumeUrl: string }) {
    if (app.resumeUrl.startsWith("storage://resumes/")) {
      const res = await api.getSignedResumeUrl(app.internId);
      if (res.success && res.data?.signedUrl) {
        window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        setAlert({
          variant: "danger",
          message: res.error || "Unable to open private PDF resume.",
        });
      }
      return;
    }
    window.open(app.resumeUrl, "_blank", "noopener,noreferrer");
  }

  function handleConfirmLogout() {
    setLogoutModalOpen(false);
    logout();
    navigate("/admin/login");
  }

  const q = searchQuery.trim().toLowerCase();

  const filteredPartners = useMemo(() => {
    return (overview?.partners ?? []).filter((p) => {
      const statusOk =
        partnerFilter === "all" || p.approvalStatus === partnerFilter;
      const queryOk =
        !q ||
        p.partnerName.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [overview, partnerFilter, q]);

  const filteredPosts = useMemo(() => {
    return (overview?.internships ?? []).filter((post) => {
      const statusOk =
        postFilter === "all" ||
        (post.approvalStatus ?? "pending") === postFilter;
      const queryOk =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.partnerName.toLowerCase().includes(q) ||
        post.skills.some((s) => s.toLowerCase().includes(q));
      return statusOk && queryOk;
    });
  }, [overview, postFilter, q]);

  const filteredInterns = useMemo(() => {
    return (overview?.interns ?? []).filter((i) => {
      return (
        !q ||
        i.fullName.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.university.toLowerCase().includes(q) ||
        i.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [overview, q]);

  const filteredApplications = useMemo(() => {
    return (overview?.applications ?? []).filter((a) => {
      const statusOk = appFilter === "all" || a.status === appFilter;
      const queryOk =
        !q ||
        a.internName.toLowerCase().includes(q) ||
        a.internshipTitle.toLowerCase().includes(q) ||
        a.partnerName.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [overview, appFilter, q]);

  const filteredReviews = useMemo(() => {
    return (overview?.reviews ?? []).filter((r) => {
      return (
        !q ||
        r.internName.toLowerCase().includes(q) ||
        r.partnerName.toLowerCase().includes(q) ||
        r.internshipTitle.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      );
    });
  }, [overview, q]);

  const pendingPartnersList = (overview?.partners ?? []).filter(
    (p) => p.approvalStatus === "pending"
  );
  const pendingPostsList = (overview?.internships ?? []).filter(
    (p) => (p.approvalStatus ?? "pending") === "pending"
  );

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      {/* Dedicated Left Sidebar */}
      <AdminSidebar
        activeSection={activeSection}
        pendingPartners={overview?.counts.pendingPartners ?? 0}
        pendingPosts={overview?.counts.pendingInternships ?? 0}
        mobileOpen={mobileMenuOpen}
        onSelectSection={(s) => {
          setActiveSection(s);
          setSearchQuery("");
        }}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setLogoutModalOpen(true)}
      />

      {/* Right Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-base font-extrabold tracking-tight text-zinc-900 sm:text-lg">
              {SECTION_TITLES[activeSection]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {user?.email}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AlertBanner
            alert={alert}
            onDismiss={() => setAlert(null)}
            className="mb-5"
          />

          {/* ==================== OVERVIEW ==================== */}
          {activeSection === "overview" && overview && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Users className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {overview.counts.interns}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">
                    Total Interns
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Building2 className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {overview.counts.partners}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">
                    Total Partners
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                  <Clock className="h-4 w-4 text-amber-700" />
                  <p className="mt-3 text-2xl font-extrabold text-amber-900">
                    {overview.counts.pendingPartners +
                      overview.counts.pendingInternships}
                  </p>
                  <p className="text-xs font-semibold text-amber-800">
                    Pending Approvals
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Briefcase className="h-4 w-4 text-emerald-600" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {overview.counts.activeInternships}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">
                    Live Approved Posts
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Award className="h-4 w-4 text-emerald-600" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {overview.counts.completedInternships}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">Completed</p>
                </div>
              </div>

              {/* Two Pending Queues Side by Side */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {/* Pending Partner Approvals */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-zinc-900">
                      Pending Partner Registrations ({pendingPartnersList.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("partners")}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  {pendingPartnersList.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-center">
                      <p className="text-xs font-semibold text-zinc-700">
                        No pending partner registrations
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        New partners registering at{" "}
                        <Link
                          to="/register?role=partner"
                          className="font-semibold text-teal-700 underline"
                        >
                          /register?role=partner
                        </Link>{" "}
                        will appear here with full details for your approval.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {pendingPartnersList.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-zinc-900">
                              {p.partnerName}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {p.contactName} · {p.sector} · {p.email}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPartner(p)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pending Internship Post Approvals */}
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-zinc-900">
                      Pending Internship Posts ({pendingPostsList.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("posts")}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  {pendingPostsList.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-center">
                      <p className="text-xs font-semibold text-zinc-700">
                        No internship posts awaiting approval
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Every internship posted by an approved partner requires
                        Admin approval before going live to interns.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {pendingPostsList.slice(0, 5).map((post) => (
                        <div
                          key={post.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-zinc-900">
                              {post.title}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {post.partnerName} · {post.duration}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedPost(post)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SEARCH BAR FOR DIRECTORY SECTIONS ==================== */}
          {activeSection !== "overview" && (
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeSection}...`}
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 focus:border-teal-600 focus:outline-none"
                />
              </div>

              {activeSection === "partners" && (
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "pending", "approved", "rejected"] as const).map(
                    (s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setPartnerFilter(s)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                          partnerFilter === s
                            ? "border-teal-700 bg-teal-700 text-white"
                            : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              )}

              {activeSection === "posts" && (
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "pending", "approved", "rejected"] as const).map(
                    (s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setPostFilter(s)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                          postFilter === s
                            ? "border-teal-700 bg-teal-700 text-white"
                            : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              )}

              {activeSection === "applications" && (
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      "all",
                      "submitted",
                      "selected",
                      "enrolled",
                      "completed",
                      "rejected",
                    ] as const
                  ).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setAppFilter(s)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        appFilter === s
                          ? "border-teal-700 bg-teal-700 text-white"
                          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== PARTNERS ==================== */}
          {activeSection === "partners" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              {filteredPartners.length === 0 ? (
                <div className="p-10 text-center">
                  <Building2 className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No partners found
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Partners appear here with full registration details once
                    they sign up at{" "}
                    <Link
                      to="/register?role=partner"
                      className="font-semibold text-teal-700 underline"
                    >
                      /register?role=partner
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
                      <tr>
                        <th className="px-4 py-3 font-bold">Partner</th>
                        <th className="px-4 py-3 font-bold">Contact</th>
                        <th className="px-4 py-3 font-bold">Country &amp; Sector</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 text-right font-bold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredPartners.map((p) => (
                        <tr key={p.id} className="hover:bg-zinc-50/70">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-zinc-900">
                              {p.partnerName}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              Joined {p.createdAt}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-zinc-800">
                              {p.contactName}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {p.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-zinc-800">
                              {p.country || "—"}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {p.sector}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <ApprovalBadge status={p.approvalStatus} />
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedPartner(p)}
                                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                              >
                                <Eye className="h-3.5 w-3.5" /> Details
                              </button>
                              {p.approvalStatus !== "approved" && (
                                <button
                                  type="button"
                                  onClick={() => handleApprovePartner(p.id)}
                                  className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                                >
                                  Approve
                                </button>
                              )}
                              {p.approvalStatus !== "rejected" && (
                                <button
                                  type="button"
                                  onClick={() => setRejectPartnerTarget(p)}
                                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================== INTERNSHIP POSTS ==================== */}
          {activeSection === "posts" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              {filteredPosts.length === 0 ? (
                <div className="p-10 text-center">
                  <Briefcase className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No internship posts found
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Once an approved partner submits a global internship, it
                    will appear here for your approval before going live.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
                      <tr>
                        <th className="px-4 py-3 font-bold">Title</th>
                        <th className="px-4 py-3 font-bold">Partner</th>
                        <th className="px-4 py-3 font-bold">Duration</th>
                        <th className="px-4 py-3 font-bold">Applicants</th>
                        <th className="px-4 py-3 font-bold">Approval</th>
                        <th className="px-4 py-3 text-right font-bold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredPosts.map((post) => (
                        <tr key={post.id} className="hover:bg-zinc-50/70">
                          <td className="px-4 py-3.5 font-bold text-zinc-900">
                            {post.title}
                          </td>
                          <td className="px-4 py-3.5 text-zinc-600">
                            {post.partnerName}
                          </td>
                          <td className="px-4 py-3.5 text-zinc-600">
                            {post.duration}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-teal-700">
                            {post.applicantsCount ?? 0}
                          </td>
                          <td className="px-4 py-3.5">
                            <ApprovalBadge status={post.approvalStatus} />
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedPost(post)}
                                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                              >
                                <Eye className="h-3.5 w-3.5" /> View
                              </button>
                              {post.approvalStatus !== "approved" && (
                                <button
                                  type="button"
                                  onClick={() => handleApprovePost(post.id)}
                                  className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                                >
                                  Approve
                                </button>
                              )}
                              {post.approvalStatus !== "rejected" && (
                                <button
                                  type="button"
                                  onClick={() => setRejectPostTarget(post)}
                                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================== INTERNS ==================== */}
          {activeSection === "interns" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              {filteredInterns.length === 0 ? (
                <div className="p-10 text-center">
                  <Users className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No interns registered yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Interns who sign up at{" "}
                    <Link
                      to="/register"
                      className="font-semibold text-teal-700 underline"
                    >
                      /register
                    </Link>{" "}
                    will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
                      <tr>
                        <th className="px-4 py-3 font-bold">Intern Name</th>
                        <th className="px-4 py-3 font-bold">Location</th>
                        <th className="px-4 py-3 font-bold">KYC &amp; Student Proof</th>
                        <th className="px-4 py-3 font-bold">University</th>
                        <th className="px-4 py-3 font-bold">Apps</th>
                        <th className="px-4 py-3 text-right font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredInterns.map((i) => (
                        <tr key={i.id} className="hover:bg-zinc-50/70">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-zinc-900">
                              {i.fullName}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {i.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-zinc-700">
                            <p className="font-semibold">{i.country || "—"}</p>
                            {(i.city || i.state) && (
                              <p className="text-[11px] text-zinc-500">
                                {[i.city, i.state].filter(Boolean).join(", ")}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                i.kycStatus === "verified"
                                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                  : i.kycStatus === "rejected"
                                    ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                                    : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                              }`}
                            >
                              {i.kycStatus === "verified"
                                ? "Verified"
                                : i.kycStatus === "rejected"
                                  ? "Rejected"
                                  : "Pending"}
                            </span>
                            {i.kycNumberMasked && (
                              <p className="mt-0.5 font-mono text-[10px] text-zinc-500">
                                {i.kycNumberMasked}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-zinc-600">
                            {i.university || "—"}
                          </td>
                          <td className="px-4 py-3.5 font-bold text-teal-700">
                            {i.applicationsCount ?? 0}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedIntern(i)}
                              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                            >
                              <Eye className="h-3.5 w-3.5" /> Review KYC
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================== APPLICATIONS ==================== */}
          {activeSection === "applications" && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              {filteredApplications.length === 0 ? (
                <div className="p-10 text-center">
                  <ClipboardList className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No applications submitted yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Applications appear here once interns apply to approved
                    global internships.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-500">
                      <tr>
                        <th className="px-4 py-3 font-bold">Intern</th>
                        <th className="px-4 py-3 font-bold">Internship</th>
                        <th className="px-4 py-3 font-bold">Partner</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Resume</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredApplications.map((app) => (
                        <tr key={app.id} className="hover:bg-zinc-50/70">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-zinc-900">
                              {app.internName}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              {app.internEmail}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-zinc-800">
                            {app.internshipTitle}
                          </td>
                          <td className="px-4 py-3.5 text-zinc-600">
                            {app.partnerName}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-zinc-700">
                              {app.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => void handleOpenResume(app)}
                              className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                            >
                              {app.resumeUrl.startsWith("storage://resumes/")
                                ? "View PDF"
                                : "View"}{" "}
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================== REVIEWS ==================== */}
          {activeSection === "reviews" && (
            <div className="space-y-3">
              {filteredReviews.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                  <Award className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No performance reviews yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Final Partner Performance Reviews appear here once enrolled
                    interns finish their global internships.
                  </p>
                </div>
              ) : (
                filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-zinc-900">
                          {rev.internName} — {rev.internshipTitle}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {rev.partnerName} · Reviewed by {rev.reviewerName} (
                          {rev.createdAt})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                            />
                          ))}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          {rev.completionStatus}
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-zinc-700">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>

      {/* Partner Full Details Modal */}
      <PartnerDetailModal
        partner={selectedPartner}
        onClose={() => setSelectedPartner(null)}
        onApprove={handleApprovePartner}
        onReject={(p) => setRejectPartnerTarget(p)}
      />

      {/* Internship Post Full Details Modal */}
      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onApprove={handleApprovePost}
        onReject={(post) => setRejectPostTarget(post)}
      />

      {/* Intern KYC & College Proof Modal */}
      <InternKycModal
        intern={selectedIntern}
        onClose={() => setSelectedIntern(null)}
        onViewDoc={handleViewKycDoc}
        onVerifyKyc={handleVerifyInternKyc}
        onRejectKyc={(intern) => setRejectKycTarget(intern)}
      />

      {/* Red Confirmation Popup: Reject Intern KYC */}
      <ConfirmModal
        open={Boolean(rejectKycTarget)}
        title={`Reject KYC for ${rejectKycTarget?.fullName ?? "Intern"}?`}
        description="The intern will be notified that their identity or student verification document was rejected."
        confirmLabel="Reject KYC"
        withReasonInput
        reasonLabel="Rejection Reason"
        reasonPlaceholder="e.g. College ID card image is blurry or expired..."
        loading={actionLoading}
        onCancel={() => setRejectKycTarget(null)}
        onConfirm={handleConfirmRejectKyc}
      />

      {/* Red Confirmation Popup: Reject Partner (with Rejection Reason) */}
      <ConfirmModal
        open={Boolean(rejectPartnerTarget)}
        title={`Reject ${rejectPartnerTarget?.partnerName ?? "Partner"}?`}
        description="This partner will not be able to post global internships unless approved later."
        confirmLabel="Confirm Rejection"
        withReasonInput
        reasonLabel="Rejection Reason"
        reasonPlaceholder="e.g. Unable to verify organization website or contact details..."
        loading={actionLoading}
        onCancel={() => setRejectPartnerTarget(null)}
        onConfirm={handleConfirmRejectPartner}
      />

      {/* Red Confirmation Popup: Reject Internship Post (with Rejection Reason) */}
      <ConfirmModal
        open={Boolean(rejectPostTarget)}
        title={`Reject "${rejectPostTarget?.title ?? "Internship Post"}"?`}
        description="This internship post will remain hidden from interns until revised and approved."
        confirmLabel="Reject Post"
        withReasonInput
        reasonLabel="Rejection Reason"
        reasonPlaceholder="e.g. Missing clear deliverables or terms..."
        loading={actionLoading}
        onCancel={() => setRejectPostTarget(null)}
        onConfirm={handleConfirmRejectPost}
      />

      {/* Red Confirmation Popup: Admin Logout */}
      <ConfirmModal
        open={logoutModalOpen}
        title="Logout from Admin Console?"
        description="You will be signed out of your administrator session and redirected to the Admin Login page."
        confirmLabel="Yes, Logout"
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
