import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Menu,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import {
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from "../../components/layout/WorkspaceSidebar";
import {
  AlertBanner,
  type AlertMessage,
  type AlertVariant,
} from "../../components/ui/AlertBanner";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { CountrySelect } from "../../components/ui/CountrySelect";
import { LocalTimeBadge } from "../../components/ui/LocalTimeBadge";
import {
  TimezoneSelect,
  getDefaultTimezoneForCountry,
} from "../../components/ui/TimezoneSelect";
import { useAuth } from "../../context/AuthContext";
import { COMPANY_SIZES, findCountryByName } from "../../data/countries";
import { api } from "../../services/api";
import type { Application, Internship, PartnerAccount } from "../../types";

type PartnerSection =
  | "overview"
  | "posts"
  | "post"
  | "applicants"
  | "profile"
  | "plan";

const TITLES: Record<PartnerSection, string> = {
  overview: "Partner Overview",
  posts: "My Internship Posts",
  post: "Internship Post Editor",
  applicants: "Applicants & Reviews",
  profile: "Company Profile",
  plan: "Subscription Plan",
};

function PostApprovalBadge({ status }: { status?: string }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-3 w-3" /> Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
        <XCircle className="h-3 w-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
      <Clock className="h-3 w-3" /> Pending Approval
    </span>
  );
}

const inputCls =
  "mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none disabled:bg-zinc-100";

export function PartnerDashboardPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [myPosts, setMyPosts] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<PartnerAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<PartnerSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Post editor state (editingId === null => create mode)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("8 Weeks");
  const [mode, setMode] = useState<"Remote" | "Hybrid" | "On-Site">("Remote");
  const [skillsText, setSkillsText] = useState("React, TypeScript");
  const [eligibility, setEligibility] = useState("Open to qualified interns worldwide.");
  const [description, setDescription] = useState("");
  const [termsText, setTermsText] = useState(
    "Commit 12 hours per week across the internship."
  );

  // Profile editor state
  const [pName, setPName] = useState("");
  const [pContact, setPContact] = useState("");
  const [pCountry, setPCountry] = useState("India");
  const [pCity, setPCity] = useState("");
  const [pPhone, setPPhone] = useState("");
  const [pTimezone, setPTimezone] = useState(() =>
    getDefaultTimezoneForCountry("IN")
  );
  const [pSector, setPSector] = useState("");
  const [pSize, setPSize] = useState("");
  const [pRegNo, setPRegNo] = useState("");
  const [pWebsite, setPWebsite] = useState("");
  const [pDesc, setPDesc] = useState("");

  // Review state
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});
  const [reviewRatings, setReviewRatings] = useState<Record<string, number>>({});
  const [reviewStatuses, setReviewStatuses] = useState<
    Record<string, "Completed" | "Not Completed">
  >({});

  const [alert, setAlert] = useState<AlertMessage | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Application | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Internship | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const isApproved = user?.approvalStatus === "approved";
  const isRejected = user?.approvalStatus === "rejected";

  function notify(variant: AlertVariant, message: string, titleText?: string) {
    setAlert({ variant, message, title: titleText });
  }

  function fillProfileForm(p: PartnerAccount) {
    setPName(p.partnerName);
    setPContact(p.contactName);
    setPCountry(p.country || "India");
    setPCity(p.city || "");
    setPPhone(p.phone || "");
    setPTimezone(
      p.timezone ||
        getDefaultTimezoneForCountry(findCountryByName(p.country)?.code)
    );
    setPSector(p.sector);
    setPSize(p.companySize || "");
    setPRegNo(p.registrationNumber || "");
    setPWebsite(p.websiteUrl || "");
    setPDesc(p.description || "");
  }

  async function load() {
    setLoading(true);
    const [, postsRes, appsRes, profileRes] = await Promise.all([
      refreshUser(),
      api.listMyInternships(),
      api.listApplications(),
      api.getPartnerProfile(),
    ]);
    if (postsRes.success && postsRes.data) setMyPosts(postsRes.data);
    if (appsRes.success && appsRes.data) {
      setApplications(appsRes.data);
    } else if (appsRes.error) {
      notify("danger", appsRes.error, "Failed to load applications");
    }
    if (profileRes.success && profileRes.data) {
      setProfile(profileRes.data);
      fillProfileForm(profileRes.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetEditor() {
    setEditingId(null);
    setTitle("");
    setDuration("8 Weeks");
    setMode("Remote");
    setSkillsText("React, TypeScript");
    setEligibility("Open to qualified interns worldwide.");
    setDescription("");
    setTermsText("Commit 12 hours per week across the internship.");
  }

  function startCreate() {
    resetEditor();
    setActiveSection("post");
  }

  function startEdit(post: Internship) {
    setEditingId(post.id);
    setTitle(post.title);
    setDuration(post.duration);
    setMode(
      post.mode === "Hybrid" || post.mode === "On-Site" ? post.mode : "Remote"
    );
    setSkillsText(post.skills.join(", "));
    setEligibility(post.eligibility);
    setDescription(post.description);
    setTermsText(post.terms.join("\n"));
    setActiveSection("post");
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    if (!isApproved) {
      notify(
        "warning",
        "Your partner account must be approved by an Admin before posting internships."
      );
      return;
    }

    const payload = {
      title,
      duration,
      mode,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      eligibility,
      description,
      terms: termsText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    setSaving(true);
    setAlert(null);
    const res = editingId
      ? await api.updateInternship(editingId, payload)
      : await api.createInternship(payload);
    setSaving(false);

    if (res.success) {
      notify(
        "success",
        editingId
          ? "Post updated and re-submitted for Admin approval. It stays unpublished until approved."
          : "Global internship submitted for Admin approval! It will be published only after approval.",
        editingId ? "Post Updated" : "Post Submitted"
      );
      resetEditor();
      setActiveSection("posts");
      void load();
    } else {
      notify("danger", res.error || "Unable to save internship post.", "Save Failed");
    }
  }

  async function handleToggleStatus(post: Internship) {
    const next = post.status === "open" ? "closed" : "open";
    const res = await api.updateInternship(post.id, { status: next });
    if (res.success) {
      notify(
        next === "open" ? "success" : "warning",
        next === "open"
          ? "Post re-opened and visible to interns."
          : "Post closed. Interns can no longer apply."
      );
      void load();
    } else {
      notify("danger", res.error || "Could not change post status.");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const res = await api.deleteInternship(deleteTarget.id);
    setDeleteTarget(null);
    if (res.success) {
      notify("warning", "Internship post permanently deleted.");
      void load();
    } else {
      notify("danger", res.error || "Could not delete post.");
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await api.updatePartnerProfile({
      partnerName: pName,
      contactName: pContact,
      country: pCountry,
      city: pCity || undefined,
      phone: pPhone || undefined,
      timezone: pTimezone || undefined,
      sector: pSector,
      companySize: pSize || undefined,
      registrationNumber: pRegNo || undefined,
      websiteUrl: pWebsite || undefined,
      description: pDesc || undefined,
    });
    setSaving(false);
    if (res.success) {
      notify("success", "Company profile updated.", "Profile Saved");
      void load();
    } else {
      notify("danger", res.error || "Unable to update profile.", "Save Failed");
    }
  }

  async function handleResubmitPartner() {
    setSaving(true);
    const res = await api.resubmitPartner();
    setSaving(false);
    if (res.success) {
      notify(
        "success",
        "Your partner profile has been resubmitted to Admin for review.",
        "Resubmitted"
      );
      void load();
    } else {
      notify(
        "danger",
        res.error || "Unable to resubmit partner account.",
        "Resubmit Failed"
      );
    }
  }

  async function handleOpenApplicantResume(app: Application) {
    if (app.resumeUrl.startsWith("storage://resumes/")) {
      const res = await api.getSignedResumeUrl(app.internId);
      if (res.success && res.data?.signedUrl) {
        window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        notify("danger", res.error || "Unable to open private PDF resume.");
      }
      return;
    }
    window.open(app.resumeUrl, "_blank", "noopener,noreferrer");
  }

  async function handleSelect(id: string) {
    const res = await api.decideApplication(id, "selected");
    if (res.success) {
      notify("success", "Applicant marked as Selected. Waiting for the intern to accept.");
      void load();
    } else {
      notify("danger", res.error || "Could not update applicant decision.");
    }
  }

  async function handleConfirmReject() {
    if (!rejectTarget) return;
    const res = await api.decideApplication(rejectTarget.id, "rejected");
    setRejectTarget(null);
    if (res.success) {
      notify("warning", "Applicant has been marked as Rejected.");
      void load();
    } else {
      notify("danger", res.error || "Could not reject applicant.");
    }
  }

  async function handleSubmitReview(applicationId: string) {
    const comment = reviewComments[applicationId]?.trim();
    if (!comment) {
      notify("warning", "Please enter a short feedback comment before submitting.");
      return;
    }
    const res = await api.submitReview({
      applicationId,
      rating: reviewRatings[applicationId] ?? 5,
      comment,
      completionStatus: reviewStatuses[applicationId] ?? "Completed",
    });
    if (res.success) {
      notify("success", "Final Performance Review submitted!");
      void load();
    } else {
      notify("danger", res.error || "Failed to submit performance review.");
    }
  }

  function handleConfirmLogout() {
    setLogoutModalOpen(false);
    logout();
    navigate("/");
  }

  const pendingApps = applications.filter((a) => a.status === "submitted").length;
  const pendingPosts = myPosts.filter((p) => p.approvalStatus === "pending").length;
  const liveCount = myPosts.filter(
    (p) => p.approvalStatus === "approved" && p.status === "open"
  ).length;

  const navItems: WorkspaceNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "posts",
      label: "My Posts",
      icon: Briefcase,
      badge: pendingPosts > 0 ? pendingPosts : undefined,
    },
    { id: "post", label: editingId ? "Edit Post" : "New Post", icon: PlusCircle },
    {
      id: "applicants",
      label: "Applicants",
      icon: Users,
      badge: pendingApps > 0 ? pendingApps : undefined,
    },
    { id: "profile", label: "Company Profile", icon: Building2 },
    { id: "plan", label: "Subscription", icon: CreditCard },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredApps = useMemo(
    () =>
      applications.filter(
        (a) =>
          !q ||
          a.internName.toLowerCase().includes(q) ||
          a.internshipTitle.toLowerCase().includes(q) ||
          a.internEmail.toLowerCase().includes(q)
      ),
    [applications, q]
  );
  const filteredPosts = useMemo(
    () =>
      myPosts.filter(
        (p) =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q))
      ),
    [myPosts, q]
  );

  const sub = profile?.subscription;
  const planPct = sub
    ? Math.min(100, Math.round((sub.postsUsed / Math.max(1, sub.postLimit)) * 100))
    : 0;

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <WorkspaceSidebar
        portalLabel="Partner Workspace"
        navItems={navItems}
        activeSection={activeSection}
        mobileOpen={mobileMenuOpen}
        onSelectSection={(id) => {
          if (id === "post" && activeSection !== "post") resetEditor();
          setActiveSection(id as PartnerSection);
          setSearchQuery("");
        }}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setLogoutModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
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
            <h1 className="text-base font-extrabold tracking-tight sm:text-lg">
              {activeSection === "post" && editingId
                ? "Edit Internship Post"
                : TITLES[activeSection]}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <LocalTimeBadge timezone={pTimezone} />
            {isApproved && (
              <button
                type="button"
                onClick={startCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                New Post
              </button>
            )}
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-600 hover:bg-zinc-50"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isRejected && (
            <div className="mb-5 space-y-2">
              <AlertBanner
                alert={{
                  variant: "danger",
                  title: "Account Status: REJECTED",
                  message:
                    user?.rejectionReason ||
                    "Your partner registration was rejected by an Admin. Update your company profile and resubmit for review.",
                }}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection("profile")}
                  className="rounded-xl border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                >
                  Edit Company Profile
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleResubmitPartner()}
                  className="rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {saving ? "Resubmitting..." : "Resubmit for Admin Review"}
                </button>
              </div>
            </div>
          )}
          {!isApproved && !isRejected && (
            <AlertBanner
              className="mb-5"
              alert={{
                variant: "warning",
                title: "Account Status: PENDING ADMIN APPROVAL",
                message:
                  "An Admin must approve your partner account before you can submit internship posts.",
              }}
            />
          )}
          <AlertBanner
            alert={alert}
            onDismiss={() => setAlert(null)}
            className="mb-5"
          />

          {/* ============ OVERVIEW ============ */}
          {activeSection === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Briefcase className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold">{myPosts.length}</p>
                  <p className="text-xs font-medium text-zinc-500">Total Posts</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <p className="mt-3 text-2xl font-extrabold text-emerald-900">{liveCount}</p>
                  <p className="text-xs font-semibold text-emerald-700">Published (Live)</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                  <Clock className="h-4 w-4 text-amber-700" />
                  <p className="mt-3 text-2xl font-extrabold text-amber-900">{pendingPosts}</p>
                  <p className="text-xs font-semibold text-amber-800">Awaiting Admin Approval</p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Users className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold">{applications.length}</p>
                  <p className="text-xs font-medium text-zinc-500">
                    Applicants ({pendingApps} new)
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <h2 className="text-sm font-bold">Publishing Workflow</h2>
                <ol className="mt-3 grid gap-3 text-xs text-zinc-600 sm:grid-cols-3">
                  <li className="rounded-xl bg-zinc-50 p-3">
                    <strong className="text-zinc-900">1. Create / Edit</strong>
                    <br />
                    Draft your global internship post.
                  </li>
                  <li className="rounded-xl bg-amber-50 p-3">
                    <strong className="text-amber-900">2. Admin Approval</strong>
                    <br />
                    Every new or edited post is reviewed by an Admin.
                  </li>
                  <li className="rounded-xl bg-emerald-50 p-3">
                    <strong className="text-emerald-900">3. Published</strong>
                    <br />
                    Only approved posts appear to interns worldwide.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* ============ MY POSTS ============ */}
          {activeSection === "posts" && (
            <div className="space-y-4">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your posts..."
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              {filteredPosts.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                  <Briefcase className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No internship posts yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Create your first global internship and submit it for Admin approval.
                  </p>
                  {isApproved && (
                    <button
                      type="button"
                      onClick={startCreate}
                      className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      Create Post
                    </button>
                  )}
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold">{post.title}</h2>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {post.duration} · {post.mode} · {post.applicantsCount ?? 0} applicants ·
                          Posted {post.createdAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PostApprovalBadge status={post.approvalStatus} />
                        {post.approvalStatus === "approved" && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              post.status === "open"
                                ? "bg-teal-50 text-teal-800"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {post.status === "open" ? "Published" : "Closed"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {post.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    {post.approvalStatus === "rejected" && post.rejectionReason && (
                      <AlertBanner
                        className="mt-3"
                        alert={{
                          variant: "danger",
                          title: "Admin Rejection Reason",
                          message: post.rejectionReason,
                        }}
                      />
                    )}
                    {post.approvalStatus === "pending" && (
                      <AlertBanner
                        className="mt-3"
                        alert={{
                          variant: "warning",
                          message:
                            "Awaiting Admin approval. This post is not visible to interns yet.",
                        }}
                      />
                    )}

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
                      <button
                        type="button"
                        onClick={() => startEdit(post)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      {post.approvalStatus === "approved" && (
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(post)}
                          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                        >
                          {post.status === "open" ? "Close Post" : "Re-open Post"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ============ POST EDITOR ============ */}
          {activeSection === "post" && (
            <form
              onSubmit={handleSavePost}
              className="max-w-3xl space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
            >
              <div>
                <h2 className="text-base font-bold">
                  {editingId ? "Edit Internship Post" : "Create Global Internship Post"}
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {editingId
                    ? "Saving changes re-submits the post for Admin approval; it will be unpublished until re-approved."
                    : "New posts are submitted for Admin approval and published only after approval."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Internship Title *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isApproved || saving}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Frontend Engineering Intern"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Work Mode *
                  </label>
                  <select
                    disabled={!isApproved || saving}
                    value={mode}
                    onChange={(e) =>
                      setMode(e.target.value as "Remote" | "Hybrid" | "On-Site")
                    }
                    className={inputCls}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-Site">On-Site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Duration *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isApproved || saving}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    disabled={!isApproved || saving}
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Eligibility
                  </label>
                  <input
                    type="text"
                    disabled={!isApproved || saving}
                    value={eligibility}
                    onChange={(e) => setEligibility(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Role Description *
                </label>
                <textarea
                  required
                  disabled={!isApproved || saving}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Partner Terms (one per line)
                </label>
                <textarea
                  disabled={!isApproved || saving}
                  rows={3}
                  value={termsText}
                  onChange={(e) => setTermsText(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={!isApproved || saving}
                  className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save & Re-submit for Approval"
                      : "Submit Post for Admin Approval"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetEditor();
                      setActiveSection("posts");
                    }}
                    className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {/* ============ APPLICANTS ============ */}
          {activeSection === "applicants" && (
            <div className="space-y-4">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applicants..."
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              {filteredApps.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                  <ClipboardList className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No intern applications received yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Applications appear once your posts are approved and published.
                  </p>
                </div>
              ) : (
                filteredApps.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-bold">
                          {app.internName} — {app.internshipTitle}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {app.internEmail} · Applied {app.submittedAt}
                        </p>
                        <p className="mt-1.5 text-xs text-zinc-600">{app.bio}</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => void handleOpenApplicantResume(app)}
                            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                          >
                            {app.resumeUrl.startsWith("storage://resumes/")
                              ? "Private PDF Resume"
                              : "Resume"}{" "}
                            <ExternalLink className="h-3 w-3" />
                          </button>
                          {app.githubUrl && (
                            <a
                              href={app.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-zinc-600 hover:underline"
                            >
                              GitHub <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {app.status === "submitted" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleSelect(app.id)}
                              className="rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                            >
                              Select
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectTarget(app)}
                              className="rounded-xl border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                              app.status === "rejected"
                                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                                : app.status === "selected"
                                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            }`}
                          >
                            {app.status === "selected"
                              ? "Selected · Awaiting Intern"
                              : app.status}
                          </span>
                        )}
                      </div>
                    </div>

                    {app.status === "enrolled" && !app.review && (
                      <div className="mt-4 space-y-2 border-t border-zinc-100 pt-3">
                        <p className="text-xs font-bold text-zinc-700">
                          Submit Final Performance Review
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={reviewRatings[app.id] ?? 5}
                            onChange={(e) =>
                              setReviewRatings((p) => ({
                                ...p,
                                [app.id]: Number(e.target.value),
                              }))
                            }
                            className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                          >
                            {[5, 4, 3, 2, 1].map((r) => (
                              <option key={r} value={r}>
                                {r} Stars
                              </option>
                            ))}
                          </select>
                          <select
                            value={reviewStatuses[app.id] ?? "Completed"}
                            onChange={(e) =>
                              setReviewStatuses((p) => ({
                                ...p,
                                [app.id]: e.target.value as "Completed" | "Not Completed",
                              }))
                            }
                            className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs"
                          >
                            <option value="Completed">Completed</option>
                            <option value="Not Completed">Not Completed</option>
                          </select>
                          <input
                            type="text"
                            value={reviewComments[app.id] ?? ""}
                            onChange={(e) =>
                              setReviewComments((p) => ({
                                ...p,
                                [app.id]: e.target.value,
                              }))
                            }
                            placeholder="Short feedback comment..."
                            className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSubmitReview(app.id)}
                            className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                          >
                            Submit Review
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ============ COMPANY PROFILE ============ */}
          {activeSection === "profile" && (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-3xl space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
            >
              <div>
                <h2 className="text-base font-bold">Company Profile & Details</h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Registered email: <strong>{user?.email}</strong> · Status:{" "}
                  <strong className="uppercase">{user?.approvalStatus}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Organization Name *
                  </label>
                  <input required value={pName} onChange={(e) => setPName(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Contact Person *
                  </label>
                  <input required value={pContact} onChange={(e) => setPContact(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Country *</label>
                  <CountrySelect
                    className="mt-1"
                    value={pCountry}
                    onChange={(name, meta) => {
                      setPCountry(name);
                      setPTimezone(getDefaultTimezoneForCountry(meta.code));
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">City / HQ</label>
                  <input value={pCity} onChange={(e) => setPCity(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Mobile Number</label>
                  <input value={pPhone} onChange={(e) => setPPhone(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">HQ Time Zone</label>
                <TimezoneSelect
                  className="mt-1 rounded-xl text-xs"
                  countryCode={findCountryByName(pCountry)?.code}
                  value={pTimezone}
                  onChange={setPTimezone}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Sector *</label>
                  <input required value={pSector} onChange={(e) => setPSector(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Company Size</label>
                  <select value={pSize} onChange={(e) => setPSize(e.target.value)} className={inputCls}>
                    <option value="">Not specified</option>
                    {COMPANY_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Reg. / Tax ID</label>
                  <input value={pRegNo} onChange={(e) => setPRegNo(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">Website</label>
                <input type="url" value={pWebsite} onChange={(e) => setPWebsite(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Description</label>
                <textarea rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className={inputCls} />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          )}

          {/* ============ SUBSCRIPTION (future-ready) ============ */}
          {activeSection === "plan" && (
            <div className="max-w-3xl space-y-4">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-zinc-500">Current Plan</p>
                    <h2 className="text-xl font-extrabold capitalize text-zinc-900">
                      {sub?.plan || "free"}
                    </h2>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase text-emerald-700 ring-1 ring-emerald-200">
                    {sub?.status || "active"}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs font-semibold text-zinc-600">
                    <span>Internship posts used</span>
                    <span>
                      {sub?.postsUsed ?? myPosts.length} / {sub?.postLimit ?? 5}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${planPct}%` }}
                    />
                  </div>
                </div>

                <AlertBanner
                  className="mt-5"
                  alert={{
                    variant: "info",
                    title: "Paid plans coming soon",
                    message:
                      "Subscription billing is not active yet. Your account is on the Free plan; Starter, Growth and Enterprise tiers will unlock higher post limits and priority placement.",
                  }}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { name: "Starter", limit: "15 posts" },
                  { name: "Growth", limit: "50 posts" },
                  { name: "Enterprise", limit: "Unlimited" },
                ].map((tier) => (
                  <div
                    key={tier.name}
                    className="rounded-2xl border border-dashed border-zinc-300 bg-white p-4 opacity-80"
                  >
                    <p className="text-sm font-bold">{tier.name}</p>
                    <p className="mt-1 text-xs text-zinc-500">{tier.limit}</p>
                    <button
                      type="button"
                      disabled
                      className="mt-3 w-full cursor-not-allowed rounded-lg bg-zinc-100 py-1.5 text-xs font-bold text-zinc-400"
                    >
                      Coming soon
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <ConfirmModal
        open={Boolean(rejectTarget)}
        title={`Reject ${rejectTarget?.internName ?? "Applicant"}?`}
        description="This applicant will be marked as rejected for this internship."
        confirmLabel="Confirm Reject"
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => void handleConfirmReject()}
      />
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? "post"}"?`}
        description="This permanently deletes the internship post and all applications to it. This cannot be undone."
        confirmLabel="Delete Post"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
      <ConfirmModal
        open={logoutModalOpen}
        title="Logout from Partner Workspace?"
        description="You will be signed out of your session and returned to the landing page."
        confirmLabel="Yes, Logout"
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
