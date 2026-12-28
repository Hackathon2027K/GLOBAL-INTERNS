import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Search,
  Star,
  Upload,
  User,
} from "lucide-react";
import {
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from "../../components/layout/WorkspaceSidebar";
import {
  AlertBanner,
  type AlertMessage,
} from "../../components/ui/AlertBanner";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { LanguagesSelector } from "../../components/ui/LanguagesSelector";
import { LocalTimeBadge } from "../../components/ui/LocalTimeBadge";
import { LocationSelector } from "../../components/ui/LocationSelector";
import {
  TimezoneSelect,
  getDefaultTimezoneForCountry,
} from "../../components/ui/TimezoneSelect";
import { useAuth } from "../../context/AuthContext";
import { findCountryByName } from "../../data/countries";
import { api } from "../../services/api";
import type { Application, ApplicationStatus, InternRecord } from "../../types";

type InternSection = "overview" | "applications" | "enrolled" | "reviews" | "profile";

const TITLES: Record<InternSection, string> = {
  overview: "Intern Overview",
  applications: "My Applications",
  enrolled: "Offers & Enrolled",
  reviews: "Performance Reviews",
  profile: "My Profile",
};

export function InternDashboardPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<InternRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [activeSection, setActiveSection] = useState<InternSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [alert, setAlert] = useState<AlertMessage | null>(null);

  // Editable Profile fields
  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("India");
  const [countryCode, setCountryCode] = useState("IN");
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("");
  const [languagesKnown, setLanguagesKnown] = useState<string[]>(["English"]);
  const [university, setUniversity] = useState("");
  const [degreeProgram, setDegreeProgram] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [defaultResumeUrl, setDefaultResumeUrl] = useState("");
  const [uploadingCollegeProof, setUploadingCollegeProof] = useState(false);

  function hydrateProfile(p: InternRecord) {
    setProfile(p);
    setFullName(p.fullName);
    setCountry(p.country || "India");
    setCountryCode(p.countryCode || findCountryByName(p.country)?.code || "IN");
    setStateName(p.state || "");
    setCity(p.city || "");
    setPhone(p.phone || "");
    setTimezone(
      p.timezone || getDefaultTimezoneForCountry(findCountryByName(p.country)?.code)
    );
    setLanguagesKnown(
      p.preferredLanguage
        ? p.preferredLanguage
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : ["English"]
    );
    setUniversity(p.university || "");
    setDegreeProgram(p.degreeProgram || "");
    setGraduationYear(p.graduationYear ? String(p.graduationYear) : "");
    setSkillsText(p.skills.join(", "));
    setGithubUrl(p.githubUrl || "");
    setPortfolioUrl(p.portfolioUrl || "");
    setLinkedinUrl(p.linkedinUrl || "");
    setDefaultResumeUrl(
      p.resumeUrl && !p.resumeUrl.startsWith("storage://") ? p.resumeUrl : ""
    );
  }

  async function load() {
    setLoading(true);
    const [appsRes, profRes] = await Promise.all([
      api.listApplications(),
      api.getInternProfile(),
    ]);
    if (appsRes.success && appsRes.data) {
      setApplications(appsRes.data);
    } else if (appsRes.error) {
      setAlert({
        variant: "danger",
        title: "Failed to load applications",
        message: appsRes.error,
      });
    }
    if (profRes.success && profRes.data) {
      hydrateProfile(profRes.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setAlert(null);
    const res = await api.updateInternProfile({
      fullName,
      country,
      state: stateName || undefined,
      city: city || undefined,
      phone: phone || undefined,
      timezone: timezone || undefined,
      preferredLanguage: languagesKnown.join(", ") || undefined,
      university: university || undefined,
      degreeProgram: degreeProgram || undefined,
      graduationYear: graduationYear || undefined,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: githubUrl || undefined,
      portfolioUrl: portfolioUrl || undefined,
      linkedinUrl: linkedinUrl || undefined,
      resumeUrl: defaultResumeUrl || profile?.resumeUrl || undefined,
    });
    setSavingProfile(false);
    if (res.success && res.data) {
      hydrateProfile(res.data);
      await refreshUser();
      setAlert({
        variant: "success",
        title: "Profile Saved",
        message:
          "Your details will auto-fill future global internship applications.",
      });
    } else {
      setAlert({
        variant: "danger",
        title: "Could not save profile",
        message: res.error || "Update failed.",
      });
    }
  }

  async function handleResumeFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setAlert({
        variant: "warning",
        title: "PDF Only",
        message: "Please select a valid PDF (.pdf) resume file.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAlert({
        variant: "warning",
        title: "File Too Large",
        message: "Resume PDF must be 5 MB or smaller.",
      });
      return;
    }

    setUploadingPdf(true);
    setAlert(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const contentBase64 = String(reader.result || "");
      const res = await api.uploadInternResume({
        fileName: file.name,
        contentBase64,
      });
      setUploadingPdf(false);
      if (res.success && res.data) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                resumePath: res.data!.resumePath,
                resumeUrl: res.data!.resumeReference,
              }
            : prev
        );
        setAlert({
          variant: "success",
          title: "Private PDF Resume Uploaded",
          message:
            "Stored securely in private storage. Only you, partners you apply to, and Admins can view it.",
        });
      } else {
        setAlert({
          variant: "danger",
          title: "Upload Failed",
          message: res.error || "Unable to upload PDF resume.",
        });
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleOpenMyResume() {
    if (!user) return;
    const res = await api.getSignedResumeUrl(user.id);
    if (res.success && res.data?.signedUrl) {
      window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setAlert({
        variant: "danger",
        message: res.error || "Could not open uploaded PDF resume.",
      });
    }
  }

  async function handleViewMyCollegeProof() {
    if (!user?.id) return;
    const res = await api.getKycDocumentUrl(user.id, "college");
    if (res.success && res.data?.signedUrl) {
      window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setAlert({
        variant: "danger",
        message: res.error || "No college verification document uploaded yet.",
      });
    }
  }

  async function handleCollegeProofUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setAlert({
        variant: "danger",
        message: "College ID / Bonafide file must be 5 MB or smaller.",
      });
      return;
    }
    setUploadingCollegeProof(true);
    try {
      const b64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const r = String(reader.result || "");
          const i = r.indexOf(",");
          resolve(i >= 0 ? r.slice(i + 1) : r);
        };
        reader.onerror = () => reject(new Error("Read error"));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadCollegeProof({
        proofType:
          profile?.collegeProofType === "bonafide_certificate"
            ? "bonafide_certificate"
            : "college_id",
        fileName: file.name,
        contentBase64: b64,
      });
      if (res.success) {
        setAlert({
          variant: "success",
          message: "Student verification document updated.",
        });
        void load();
      } else {
        setAlert({
          variant: "danger",
          message: res.error || "Failed to upload document.",
        });
      }
    } finally {
      setUploadingCollegeProof(false);
    }
  }

  async function handleAcceptOffer(id: string) {
    const res = await api.acceptOffer(id);
    if (res.success) {
      setAlert({
        variant: "success",
        title: "Enrolment Confirmed",
        message: "Offer & partner terms accepted! You are now Enrolled.",
      });
      void load();
    } else if (res.error) {
      setAlert({
        variant: "danger",
        title: "Could not accept offer",
        message: res.error,
      });
    }
  }

  function handleConfirmLogout() {
    setLogoutModalOpen(false);
    logout();
    navigate("/");
  }

  const counts = {
    submitted: applications.filter((a) => a.status === "submitted").length,
    selected: applications.filter((a) => a.status === "selected").length,
    enrolled: applications.filter((a) => a.status === "enrolled").length,
    completed: applications.filter((a) => a.status === "completed").length,
  };

  const navItems: WorkspaceNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "applications", label: "My Applications", icon: ClipboardList },
    {
      id: "enrolled",
      label: "Offers & Enrolled",
      icon: Briefcase,
      badge: counts.selected > 0 ? counts.selected : undefined,
    },
    { id: "reviews", label: "Reviews", icon: Award },
    { id: "profile", label: "Profile", icon: User },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchStatus = statusFilter === "all" || app.status === statusFilter;
      const matchQuery =
        !q ||
        app.internshipTitle.toLowerCase().includes(q) ||
        app.partnerName.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [applications, statusFilter, q]);

  const offersAndEnrolled = applications.filter(
    (a) => a.status === "selected" || a.status === "enrolled"
  );
  const reviewedApps = applications.filter((a) => Boolean(a.review));

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <WorkspaceSidebar
        portalLabel="Intern Workspace"
        navItems={navItems}
        activeSection={activeSection}
        mobileOpen={mobileMenuOpen}
        onSelectSection={(id) => {
          setActiveSection(id as InternSection);
          setSearchQuery("");
        }}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setLogoutModalOpen(true)}
      />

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
              {TITLES[activeSection]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <LocalTimeBadge
              timezone={
                timezone ||
                getDefaultTimezoneForCountry(findCountryByName(country)?.code)
              }
            />
            <Link
              to="/internships"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-teal-800"
            >
              Browse Internships
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-600 hover:bg-zinc-50"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <AlertBanner
            alert={alert}
            onDismiss={() => setAlert(null)}
            className="mb-5"
          />

          {/* ==================== OVERVIEW ==================== */}
          {activeSection === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <ClipboardList className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {counts.submitted}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">Submitted</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                  <Clock className="h-4 w-4 text-amber-700" />
                  <p className="mt-3 text-2xl font-extrabold text-amber-900">
                    {counts.selected}
                  </p>
                  <p className="text-xs font-semibold text-amber-800">
                    Selected (Action Needed)
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <p className="mt-3 text-2xl font-extrabold text-emerald-900">
                    {counts.enrolled}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700">
                    Enrolled
                  </p>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <Award className="h-4 w-4 text-teal-700" />
                  <p className="mt-3 text-2xl font-extrabold text-zinc-900">
                    {counts.completed}
                  </p>
                  <p className="text-xs font-medium text-zinc-500">Completed</p>
                </div>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
                  <Briefcase className="mx-auto h-9 w-9 text-zinc-300" />
                  <h2 className="mt-3 text-base font-bold text-zinc-900">
                    Start your global internship journey
                  </h2>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
                    You haven&apos;t applied to any global internships yet.
                    Explore Admin-approved partner cohorts and submit your first
                    application.
                  </p>
                  <Link
                    to="/internships"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    Explore Open Internships
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-zinc-900">
                      Recent Applications
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("applications")}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {applications.slice(0, 4).map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-zinc-900">
                            {app.internshipTitle}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {app.partnerName} · {app.duration} · Applied{" "}
                            {app.submittedAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold uppercase text-teal-800">
                            {app.status}
                          </span>
                          {app.status === "selected" && (
                            <button
                              type="button"
                              onClick={() => handleAcceptOffer(app.id)}
                              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                            >
                              Accept Offer
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== ALL APPLICATIONS ==================== */}
          {activeSection === "applications" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by role or partner..."
                    className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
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
                      onClick={() => setStatusFilter(s)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        statusFilter === s
                          ? "border-teal-700 bg-teal-700 text-white"
                          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {filteredApps.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center text-xs text-zinc-500">
                  No applications match this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredApps.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-zinc-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-sm font-bold text-zinc-900">
                            {app.internshipTitle}
                          </h2>
                          <p className="text-xs text-zinc-500">
                            {app.partnerName} · {app.duration} · Applied{" "}
                            {app.submittedAt}
                          </p>
                        </div>
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase text-teal-800">
                          {app.status}
                        </span>
                      </div>

                      {app.status === "selected" && (
                        <div className="mt-4 flex flex-col gap-2 border-t border-amber-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-xs font-semibold text-amber-900">
                            You were selected! Accept offer &amp; partner terms
                            to enroll.
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAcceptOffer(app.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept Offer &amp; Terms
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== OFFERS & ENROLLED ==================== */}
          {activeSection === "enrolled" && (
            <div className="space-y-4">
              {offersAndEnrolled.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                  <Briefcase className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No active offers or enrolled internships yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    When a partner selects your application, your offer will
                    appear here so you can accept terms and enroll.
                  </p>
                </div>
              ) : (
                offersAndEnrolled.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-zinc-900">
                          {app.internshipTitle}
                        </h2>
                        <p className="text-xs text-zinc-500">
                          {app.partnerName} · {app.duration}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase text-emerald-700">
                        {app.status}
                      </span>
                    </div>
                    {app.status === "selected" && (
                      <div className="mt-4 border-t border-zinc-100 pt-4">
                        <button
                          type="button"
                          onClick={() => handleAcceptOffer(app.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Offer &amp; Terms
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ==================== REVIEWS ==================== */}
          {activeSection === "reviews" && (
            <div className="space-y-4">
              {reviewedApps.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
                  <Award className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-3 text-sm font-bold text-zinc-800">
                    No performance reviews yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Once you complete an enrolled internship, your Partner
                    Performance Review will appear here.
                  </p>
                </div>
              ) : (
                reviewedApps.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-zinc-900">
                          {app.internshipTitle}
                        </h2>
                        <p className="text-xs text-zinc-500">
                          {app.partnerName} · {app.review?.completionStatus}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-0.5">
                        {Array.from({ length: app.review?.rating ?? 5 }).map(
                          (_, idx) => (
                            <Star
                              key={idx}
                              className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                            />
                          )
                        )}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-zinc-700">
                      &ldquo;{app.review?.comment}&rdquo;
                    </p>
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      — {app.review?.reviewerName} ({app.review?.createdAt})
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ==================== PROFILE ==================== */}
          {activeSection === "profile" && user && (
            <div className="max-w-3xl space-y-5">
              {/* Private PDF Resume Upload Card */}
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                      <FileText className="h-4 w-4 text-teal-700" />
                      Resume (PDF)
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      Upload your resume in PDF format (max 5 MB). Your file is
                      kept private and shared only with partners you apply to.
                    </p>
                  </div>
                  {profile?.resumePath && (
                    <button
                      type="button"
                      onClick={() => void handleOpenMyResume()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100"
                    >
                      View Resume
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingPdf
                      ? "Uploading..."
                      : profile?.resumePath
                        ? "Replace Resume"
                        : "Upload Resume (PDF)"}
                    <input
                      type="file"
                      accept="application/pdf"
                      disabled={uploadingPdf}
                      onChange={(e) => void handleResumeFileChange(e)}
                      className="hidden"
                    />
                  </label>
                  {profile?.resumePath ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Resume uploaded · Ready for 1-click applications
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-500">
                      No resume uploaded yet
                    </span>
                  )}
                </div>
              </div>

              {/* Identity & Student Verification Status Card */}
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-zinc-900">
                      Identity (KYC) &amp; Student Verification
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      Status:{" "}
                      <strong className="uppercase text-teal-800">
                        {profile?.kycStatus || "pending"}
                      </strong>
                      {profile?.kycNumberMasked
                        ? ` · ID: ${profile.kycNumberMasked}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleViewMyCollegeProof()}
                      className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      View College Proof
                      <ExternalLink className="h-3 w-3" />
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-100">
                      <Upload className="h-3 w-3" />
                      {uploadingCollegeProof
                        ? "Uploading..."
                        : "Upload / Replace College ID"}
                      <input
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                        disabled={uploadingCollegeProof}
                        onChange={(e) => void handleCollegeProofUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Editable Intern Profile Form */}
              <form
                onSubmit={handleSaveProfile}
                className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6"
              >
                <div>
                  <h2 className="text-base font-bold text-zinc-900">
                    Intern Profile &amp; Saved Application Details
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Registered email: <strong>{user.email}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <LocationSelector
                  country={country}
                  countryCode={countryCode}
                  state={stateName}
                  city={city}
                  required={false}
                  onChange={(next) => {
                    setCountry(next.country);
                    setCountryCode(next.countryCode);
                    setStateName(next.state);
                    setCity(next.city);
                    setTimezone(getDefaultTimezoneForCountry(next.countryCode));
                  }}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Time Zone
                    </label>
                    <TimezoneSelect
                      className="mt-1 rounded-xl text-xs"
                      countryCode={countryCode}
                      value={timezone}
                      onChange={setTimezone}
                    />
                  </div>
                </div>

                <LanguagesSelector
                  label="Languages Known"
                  value={languagesKnown}
                  onChange={setLanguagesKnown}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      University / College
                    </label>
                    <input
                      type="text"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g. Anna University"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Degree Program
                    </label>
                    <input
                      type="text"
                      value={degreeProgram}
                      onChange={(e) => setDegreeProgram(e.target.value)}
                      placeholder="e.g. B.Tech CS"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      min={2020}
                      max={2035}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2027"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="React, TypeScript, Python"
                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Portfolio URL
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://your-portfolio.com"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">
                      Default External Resume Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={defaultResumeUrl}
                      onChange={(e) => setDefaultResumeUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Red Confirmation Popup: Logout */}
      <ConfirmModal
        open={logoutModalOpen}
        title="Logout from Intern Workspace?"
        description="You will be signed out of your session and returned to the landing page."
        confirmLabel="Yes, Logout"
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
