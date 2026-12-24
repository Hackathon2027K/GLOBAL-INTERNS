import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

export type AdminSection =
  | "overview"
  | "partners"
  | "posts"
  | "interns"
  | "applications"
  | "reviews";

interface AdminSidebarProps {
  activeSection: AdminSection;
  pendingPartners: number;
  pendingPosts: number;
  mobileOpen: boolean;
  onSelectSection: (section: AdminSection) => void;
  onCloseMobile: () => void;
  onRequestLogout: () => void;
}

export function AdminSidebar({
  activeSection,
  pendingPartners,
  pendingPosts,
  mobileOpen,
  onSelectSection,
  onCloseMobile,
  onRequestLogout,
}: AdminSidebarProps) {
  const navItems: {
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "partners",
      label: "Partners",
      icon: Building2,
      badge: pendingPartners > 0 ? pendingPartners : undefined,
    },
    {
      id: "posts",
      label: "Internship Posts",
      icon: Briefcase,
      badge: pendingPosts > 0 ? pendingPosts : undefined,
    },
    { id: "interns", label: "Interns", icon: Users },
    { id: "applications", label: "Applications", icon: ClipboardList },
    { id: "reviews", label: "Reviews", icon: Award },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-white">
      {/* Brand — clicking resets to Admin Overview */}
      <div className="flex h-16 items-center justify-between border-b border-zinc-100 px-5">
        <button
          type="button"
          onClick={() => {
            onSelectSection("overview");
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-sm font-extrabold leading-tight tracking-tight text-zinc-900">
              Global Interns
            </span>
            <span className="block text-[11px] font-semibold text-teal-700">
              Admin Console
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          Management
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80"
                  : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-teal-700" : "text-zinc-400"
                  }`}
                />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="space-y-1.5 border-t border-zinc-100 p-3">
        <Link
          to="/"
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4 text-zinc-400" />
          Back to Landing Page
        </Link>
        <button
          type="button"
          onClick={onRequestLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed left sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

