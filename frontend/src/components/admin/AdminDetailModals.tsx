import {
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Globe,
  Mail,
  ShieldCheck,
  User,
  X,
  XCircle,
} from "lucide-react";
import type { InternRecord, Internship, PartnerAccount } from "../../types";

interface PartnerDetailModalProps {
  partner: PartnerAccount | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (partner: PartnerAccount) => void;
}

export function PartnerDetailModal({
  partner,
  onClose,
  onApprove,
  onReject,
}: PartnerDetailModalProps) {
  if (!partner) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          aria-label="Close partner details"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-sm font-extrabold text-teal-800 ring-1 ring-teal-200">
            {partner.initials}
          </span>
          <div>
            <h2 className="text-lg font-bold text-zinc-900">
              {partner.partnerName}
            </h2>
            <p className="text-xs font-medium text-zinc-500">
              {partner.sector}
              {partner.country ? ` · ${partner.city ? `${partner.city}, ` : ""}${partner.country}` : ""}
              {" "}· Registered {partner.createdAt}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
              <User className="h-3.5 w-3.5" /> Contact Person
            </p>
            <p className="mt-1 text-xs font-bold text-zinc-900">
              {partner.contactName}
            </p>
            {partner.phone && (
              <p className="mt-0.5 text-[11px] text-zinc-500">{partner.phone}</p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
              <Mail className="h-3.5 w-3.5" /> Email Address
            </p>
            <p className="mt-1 break-all text-xs font-bold text-zinc-900">
              {partner.email}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
              <Building2 className="h-3.5 w-3.5" /> Company Details
            </p>
            <p className="mt-1 text-xs font-bold text-zinc-900">
              {partner.companySize || "Size not specified"}
            </p>
            {partner.registrationNumber && (
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Reg ID: {partner.registrationNumber}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
              <Globe className="h-3.5 w-3.5" /> Website &amp; Plan
            </p>
            {partner.websiteUrl ? (
              <a
                href={partner.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
              >
                Visit site <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <p className="mt-1 text-xs text-zinc-400">Not provided</p>
            )}
            <p className="mt-0.5 text-[11px] uppercase text-zinc-500">
              Plan: {partner.subscriptionPlan || "free"}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Organization Description
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">
            {partner.description || "No description provided by this partner."}
          </p>
        </div>

        {partner.rejectionReason && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
            <p className="font-bold">Rejection Reason:</p>
            <p className="mt-0.5">{partner.rejectionReason}</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
          >
            Close
          </button>
          {partner.approvalStatus !== "rejected" && (
            <button
              type="button"
              onClick={() => onReject(partner)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject Partner
            </button>
          )}
          {partner.approvalStatus !== "approved" && (
            <button
              type="button"
              onClick={() => onApprove(partner.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve Partner
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PostDetailModalProps {
  post: Internship | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (post: Internship) => void;
}

export function PostDetailModal({
  post,
  onClose,
  onApprove,
  onReject,
}: PostDetailModalProps) {
  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          aria-label="Close post details"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
          {post.partnerName} · {post.partnerSector}
        </p>
        <h2 className="mt-1 pr-8 text-lg font-bold text-zinc-900">
          {post.title}
        </h2>

        <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 font-medium">
            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
            {post.duration} · {post.mode}
          </span>
          <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-medium">
            Deadline: {post.deadline}
          </span>
          <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-bold uppercase text-teal-800">
            {post.approvalStatus || "pending"}
          </span>
        </div>

        <div className="mt-4 space-y-4 text-xs text-zinc-700">
          <div>
            <p className="font-bold uppercase tracking-wider text-zinc-500">
              Description
            </p>
            <p className="mt-1 leading-relaxed">{post.description}</p>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-zinc-500">
              Skills Required
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {post.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-700"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-zinc-500">
              Eligibility
            </p>
            <p className="mt-1">{post.eligibility}</p>
          </div>

          {post.terms.length > 0 && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
              <p className="font-bold uppercase tracking-wider text-zinc-500">
                Partner Terms
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {post.terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          {post.rejectionReason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-rose-800">
              <p className="font-bold">Rejection Reason:</p>
              <p className="mt-0.5">{post.rejectionReason}</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
          >
            Close
          </button>
          {post.approvalStatus !== "rejected" && (
            <button
              type="button"
              onClick={() => onReject(post)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject Post
            </button>
          )}
          {post.approvalStatus !== "approved" && (
            <button
              type="button"
              onClick={() => onApprove(post.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve Post
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface InternKycModalProps {
  intern: InternRecord | null;
  onClose: () => void;
  onViewDoc: (internId: string, kind: "college" | "passport") => void;
  onVerifyKyc: (internId: string) => void;
  onRejectKyc: (intern: InternRecord) => void;
}

export function InternKycModal({
  intern,
  onClose,
  onViewDoc,
  onVerifyKyc,
  onRejectKyc,
}: InternKycModalProps) {
  if (!intern) return null;

  const kycLabel =
    intern.kycType === "aadhaar_digilocker"
      ? "Aadhaar (DigiLocker)"
      : intern.kycType === "passport"
        ? "International Passport"
        : "Not submitted";

  const proofLabel =
    intern.collegeProofType === "bonafide_certificate"
      ? "Bonafide Certificate"
      : intern.collegeProofType === "college_id"
        ? "College ID Card"
        : "Not uploaded";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          aria-label="Close intern KYC details"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800 ring-1 ring-teal-200">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-zinc-900">
              {intern.fullName}
            </h2>
            <p className="text-xs text-zinc-500">
              {intern.email}
              {intern.phone ? ` · ${intern.phone}` : ""}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[11px] font-semibold text-zinc-500">Location</p>
            <p className="mt-1 text-xs font-bold text-zinc-900">
              {[intern.city, intern.state, intern.country]
                .filter(Boolean)
                .join(", ") || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[11px] font-semibold text-zinc-500">
              University / Academics
            </p>
            <p className="mt-1 text-xs font-bold text-zinc-900">
              {intern.university || "Not added yet"}
            </p>
            {intern.degreeProgram && (
              <p className="mt-0.5 text-[11px] text-zinc-500">
                {intern.degreeProgram}
                {intern.graduationYear ? ` (${intern.graduationYear})` : ""}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[11px] font-semibold text-zinc-500">
              Identity Verification (KYC)
            </p>
            <p className="mt-1 text-xs font-bold text-zinc-900">{kycLabel}</p>
            <p className="mt-0.5 font-mono text-[11px] text-zinc-600">
              ID: {intern.kycNumberMasked || "—"}
            </p>
            {intern.kycReferenceId && (
              <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                Ref: {intern.kycReferenceId}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[11px] font-semibold text-zinc-500">
              Student Proof
            </p>
            <p className="mt-1 text-xs font-bold text-zinc-900">{proofLabel}</p>
            <p className="mt-0.5 text-[11px] uppercase text-zinc-500">
              Status: {intern.kycStatus || "pending"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onViewDoc(intern.id, "college")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            View College ID / Bonafide
            <ExternalLink className="h-3 w-3" />
          </button>
          {intern.kycType === "passport" && (
            <button
              type="button"
              onClick={() => onViewDoc(intern.id, "passport")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
            >
              View Passport Document
              <ExternalLink className="h-3 w-3" />
            </button>
          )}
        </div>

        {intern.kycRejectionReason && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <p className="font-bold">KYC Rejection Reason:</p>
            <p className="mt-0.5">{intern.kycRejectionReason}</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
          >
            Close
          </button>
          {intern.kycStatus !== "rejected" && (
            <button
              type="button"
              onClick={() => onRejectKyc(intern)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject KYC
            </button>
          )}
          {intern.kycStatus !== "verified" && (
            <button
              type="button"
              onClick={() => onVerifyKyc(intern.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark KYC Verified
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

