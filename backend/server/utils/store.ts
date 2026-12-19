export interface CompanyAccount {
  id: string;
  name: string;
  email: string;
  sector: string;
  initials: string;
  accent: string;
  approved: boolean;
  createdAt: string;
}

export interface Internship {
  id: string;
  companyId: string;
  companyName: string;
  companySector: string;
  companyInitials: string;
  companyAccent: string;
  title: string;
  duration: string;
  mode: "Virtual / Remote";
  skills: string[];
  eligibility: string;
  description: string;
  deliverables: string[];
  terms: string[];
  spotsAvailable: number;
  deadline: string;
  status: "open" | "closed";
}

export type ApplicationStatus =
  | "submitted"
  | "selected"
  | "rejected"
  | "enrolled"
  | "completed";

export interface Application {
  id: string;
  internshipId: string;
  internshipTitle: string;
  companyId: string;
  companyName: string;
  duration: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  resumeUrl: string;
  bio: string;
  skills: string[];
  githubUrl?: string;
  portfolioUrls: string[];
  status: ApplicationStatus;
  termsAccepted: boolean;
  submittedAt: string;
}

export interface MilestoneUpdate {
  id: string;
  applicationId: string;
  weekNumber: number;
  summary: string;
  artifactUrl?: string;
  verifiedByCompany: boolean;
  submittedAt: string;
}

export interface PerformanceReview {
  id: string;
  applicationId: string;
  rating: number;
  comment: string;
  completionStatus: "Completed" | "Not Completed";
  reviewerName: string;
  createdAt: string;
}

export interface PrototypeStore {
  studentCount: number;
  companies: CompanyAccount[];
  internships: Internship[];
  applications: Application[];
  milestones: MilestoneUpdate[];
  reviews: PerformanceReview[];
}

const globalStore = globalThis as unknown as {
  __giNuxtStore?: PrototypeStore;
};

export function getStore(): PrototypeStore {
  if (!globalStore.__giNuxtStore) {
    globalStore.__giNuxtStore = {
      studentCount: 148,
      companies: [
        {
          id: "comp-01",
          name: "NovaPay Digital",
          email: "hiring@novapay.example",
          sector: "FinTech",
          initials: "NP",
          accent: "bg-indigo-100 text-indigo-700",
          approved: true,
          createdAt: "2026-11-01",
        },
        {
          id: "comp-02",
          name: "VerdeGrid Labs",
          email: "talent@verdegrid.example",
          sector: "CleanTech",
          initials: "VG",
          accent: "bg-emerald-100 text-emerald-700",
          approved: true,
          createdAt: "2026-11-10",
        },
        {
          id: "comp-03",
          name: "CareBridge Health",
          email: "design@carebridge.example",
          sector: "HealthTech",
          initials: "CB",
          accent: "bg-sky-100 text-sky-700",
          approved: true,
          createdAt: "2026-11-18",
        },
        {
          id: "comp-04",
          name: "QuantumLeaf AI",
          email: "hello@quantumleaf.example",
          sector: "AI / ML",
          initials: "QL",
          accent: "bg-amber-100 text-amber-800",
          approved: false,
          createdAt: "2026-12-18",
        },
      ],
      internships: [
        {
          id: "int-frontend-fintech",
          companyId: "comp-01",
          companyName: "NovaPay Digital",
          companySector: "FinTech",
          companyInitials: "NP",
          companyAccent: "bg-indigo-100 text-indigo-700",
          title: "Frontend Engineering Virtual Intern",
          duration: "8 Weeks",
          mode: "Virtual / Remote",
          skills: ["React", "TypeScript", "Tailwind CSS"],
          eligibility:
            "Undergraduates & recent grads with React/TypeScript project experience.",
          description:
            "Collaborate remotely with NovaPay's web team to build accessible onboarding components, design-system primitives, and responsive dashboard views.",
          deliverables: [
            "Build 3 reusable TypeScript UI components with tests",
            "Implement responsive account summary views",
            "Present final sprint demo to Partner Engineering Lead",
          ],
          terms: [
            "Commit 12–15 hours per week across the 8-week virtual cohort.",
            "Maintain confidentiality over partner repositories and test data.",
            "Submit weekly milestone updates for company verification.",
          ],
          spotsAvailable: 6,
          deadline: "2027-01-20",
          status: "open",
        },
        {
          id: "int-data-climate",
          companyId: "comp-02",
          companyName: "VerdeGrid Labs",
          companySector: "CleanTech",
          companyInitials: "VG",
          companyAccent: "bg-emerald-100 text-emerald-700",
          title: "Data Analytics & Python Intern",
          duration: "10 Weeks",
          mode: "Virtual / Remote",
          skills: ["Python", "SQL", "Data Viz"],
          eligibility:
            "STEM or Economics students comfortable with Python notebooks & SQL.",
          description:
            "Analyze regional renewable energy telemetry datasets, clean time-series records, and produce carbon-offset reporting notebooks.",
          deliverables: [
            "Automated Python ETL cleaning script for grid CSV feeds",
            "PostgreSQL analytical queries for monthly energy efficiency",
            "Executive summary report reviewed by VerdeGrid Data Team",
          ],
          terms: [
            "Commit 10–12 hours per week for 10 weeks remotely.",
            "Use only anonymized sandbox telemetry datasets provided by VerdeGrid.",
            "Submit weekly milestone logs for mentor sign-off.",
          ],
          spotsAvailable: 4,
          deadline: "2027-01-28",
          status: "open",
        },
        {
          id: "int-uiux-healthtech",
          companyId: "comp-03",
          companyName: "CareBridge Health",
          companySector: "HealthTech",
          companyInitials: "CB",
          companyAccent: "bg-sky-100 text-sky-700",
          title: "Product Design (UI/UX) Intern",
          duration: "6 Weeks",
          mode: "Virtual / Remote",
          skills: ["UI/UX", "Figma", "Prototyping"],
          eligibility:
            "Design or HCI learners with at least 1 academic or personal portfolio piece.",
          description:
            "Redesign patient appointment booking flows and telehealth accessibility patterns with guidance from senior product designers.",
          deliverables: [
            "User journey map & accessibility audit (WCAG AA)",
            "Interactive Figma prototype for mobile & desktop booking",
            "Usability testing synthesis deck for partner review",
          ],
          terms: [
            "Dedicate 10 hours per week over 6 weeks to structured design sprints.",
            "Follow partner brand guidelines and patient-privacy standards.",
          ],
          spotsAvailable: 5,
          deadline: "2027-01-25",
          status: "open",
        },
        {
          id: "int-backend-api",
          companyId: "comp-01",
          companyName: "NovaPay Digital",
          companySector: "FinTech",
          companyInitials: "NP",
          companyAccent: "bg-indigo-100 text-indigo-700",
          title: "Backend API & PostgreSQL Intern",
          duration: "12 Weeks",
          mode: "Virtual / Remote",
          skills: ["TypeScript", "PostgreSQL", "REST API"],
          eligibility:
            "Final-year CS/IT students with REST API and relational database fundamentals.",
          description:
            "Design clean JSON REST endpoints, write PostgreSQL migrations, and build automated API integration tests for virtual partner tools.",
          deliverables: [
            "Design and document 4 versioned REST endpoints",
            "Optimize relational queries with proper indexes",
            "Complete peer code review and handoff documentation",
          ],
          terms: [
            "Commit 15 hours per week across 12 weeks.",
            "Follow Git pull-request standards and submit weekly milestone logs.",
          ],
          spotsAvailable: 3,
          deadline: "2027-02-05",
          status: "open",
        },
      ],
      applications: [
        {
          id: "app-101",
          internshipId: "int-frontend-fintech",
          internshipTitle: "Frontend Engineering Virtual Intern",
          companyId: "comp-01",
          companyName: "NovaPay Digital",
          duration: "8 Weeks",
          studentId: "stu-01",
          studentName: "Aisha Patel",
          studentEmail: "aisha.patel@university.edu",
          resumeUrl: "https://drive.google.com/example-aisha-resume",
          bio: "Third-year CS student with two React & TypeScript web projects and strong focus on accessible UI.",
          skills: ["React", "TypeScript", "Tailwind CSS"],
          githubUrl: "https://github.com/aisha-demo",
          portfolioUrls: ["https://aisha-portfolio.example"],
          status: "selected",
          termsAccepted: false,
          submittedAt: "2026-12-08",
        },
        {
          id: "app-102",
          internshipId: "int-uiux-healthtech",
          internshipTitle: "Product Design (UI/UX) Intern",
          companyId: "comp-03",
          companyName: "CareBridge Health",
          duration: "6 Weeks",
          studentId: "stu-01",
          studentName: "Aisha Patel",
          studentEmail: "aisha.patel@university.edu",
          resumeUrl: "https://drive.google.com/example-aisha-resume",
          bio: "Focused on accessible healthcare interfaces and responsive Figma prototypes.",
          skills: ["UI/UX", "Figma", "Prototyping"],
          githubUrl: "https://github.com/aisha-demo",
          portfolioUrls: ["https://aisha-design.example"],
          status: "completed",
          termsAccepted: true,
          submittedAt: "2026-09-14",
        },
      ],
      milestones: [
        {
          id: "ms-201",
          applicationId: "app-102",
          weekNumber: 1,
          summary: "Completed WCAG AA accessibility audit of booking flow.",
          artifactUrl: "https://figma.com/file/example-audit",
          verifiedByCompany: true,
          submittedAt: "2026-09-28",
        },
      ],
      reviews: [
        {
          id: "rev-301",
          applicationId: "app-102",
          rating: 5,
          comment:
            "Aisha delivered clear WCAG AA audits and an intuitive mobile appointment booking prototype ahead of schedule.",
          completionStatus: "Completed",
          reviewerName: "Dr. Elena Morales, Design Lead @ CareBridge Health",
          createdAt: "2026-11-05",
        },
      ],
    };
  }
  return globalStore.__giNuxtStore;
}

