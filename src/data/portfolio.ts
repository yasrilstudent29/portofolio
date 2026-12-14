export interface NavItem {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  description: string;
  stack: string[];
  image: string;
  imageAlt: string;
  liveUrl?: string;
  sourceUrl?: string;
  isPlaceholder?: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export type JourneyCategory =
  | "Education"
  | "Experience"
  | "Organization"
  | "Academic"
  | "Projects";

export interface JourneyItem {
  id: string;
  category: JourneyCategory;
  period: string;
  roleOrDegree: string;
  institutionOrOrg: string;
  location?: string;
  logo?: string;
  summary: string;
  highlights: string[];
  isPlaceholder?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  image?: string;
  imageAlt?: string;
  verificationUrl?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  image?: string;
  imageAlt?: string;
  verificationUrl?: string;
  isPlaceholder?: boolean;
}

export interface SocialLink {
  id: "email" | "github" | "linkedin" | "instagram";
  label: string;
  handle: string;
  href: string;
  isPlaceholder?: boolean;
}

export interface PortfolioData {
  identity: {
    monogram: string;
    firstName: string;
    fullName: string;
    role: string;
    location: string;
    heroTitle: string;
    heroEyebrow: string;
    heroSubtitle: string;
    availabilityLabel: string;
  };

  navigation: NavItem[];

  about: {
    sectionNumber: string;
    sectionLabel: string;
    headline: string;
    primaryBio: string;
    secondaryBio: string;
    portraitImage?: string;
    portraitAlt: string;
    portraitCaption: string;
    nextSectionLabel: string;
    nextSectionHref: string;
    isPlaceholder: boolean;
  };

  projects: {
    sectionNumber: string;
    sectionLabel: string;
    heading: string;
    intro: string;
    items: ProjectItem[];
  };

  skills: {
    sectionNumber: string;
    sectionLabel: string;
    heading: string;
    intro: string;
    categories: SkillCategory[];
  };

  journey: {
    sectionNumber: string;
    sectionLabel: string;
    heading: string;
    intro: string;
    items: JourneyItem[];
  };

  certificates: {
    sectionNumber: string;
    sectionLabel: string;
    heading: string;
    intro: string;
    emptyTitle: string;
    emptyDescription: string;
    items: CertificateItem[];
  };

  awards: {
    items: AwardItem[];
  };

  contact: {
    sectionNumber: string;
    sectionLabel: string;
    heading: string;
    subheading: string;
    emailAddress: string;
    emailButtonLabel: string;
    isPlaceholder: boolean;
    socials: SocialLink[];
  };

  footer: {
    note: string;
    backToTopLabel: string;
  };
}

/**
 * Central Portfolio Data File
 * ---------------------------------------------------------------------------
 * Update this single file to customize all personal identity, bio, projects,
 * skills, education/experience timeline, certificates, and contact links.
 *
 * Notice: Entries marked `isPlaceholder: true` or bracketed `[...]` are
 * structural placeholders waiting for real personal details.
 */
export const portfolioData: PortfolioData = {
  identity: {
    monogram: "YS",
    firstName: "Yasril",
    fullName: "[Your Full Name]",
    role: "Frontend & Creative Developer",
    location: "[City, Country]",
    heroTitle: "YASRIL",
    heroEyebrow: "Portfolio · Digital Craft",
    heroSubtitle: "Interface Architecture, Motion & Modern Web Systems",
    availabilityLabel: "Available for select collaborations",
  },
  awards: {
    items: [],
  },

  navigation: [
    { label: "About", href: "#about" },
    { label: "Works", href: "#works" },
    { label: "Journey", href: "#journey" },
    { label: "Contact", href: "#contact" },
  ],

  about: {
    sectionNumber: "01",
    sectionLabel: "About Me",
    headline:
      "Designing deliberate digital spaces where structure meets quiet motion.",
    primaryBio:
      "[Placeholder Biography] Replace this paragraph in src/data/portfolio.ts with your authentic background, engineering focus, and design perspective. Describe how you approach frontend architecture, interaction craft, and problem-solving.",
    secondaryBio:
      "[Placeholder Secondary Note] Share what currently drives your learning—whether exploring expressive motion systems, building accessible interfaces, studying typography, or experimenting with creative web engineering.",
    // Optional: set `portraitImage: '/images/portrait.jpg'` once you add your photo in public/images/
    portraitImage: undefined,
    portraitAlt: "Editorial portrait placeholder frame",
    portraitCaption: "Portrait slot · Replace via portfolio.ts",
    nextSectionLabel: "Explore Selected Works",
    nextSectionHref: "#works",
    isPlaceholder: true,
  },

  projects: {
    sectionNumber: "02",
    sectionLabel: "Selected Works",
    heading: "Structured experiments & digital systems.",
    intro:
      "Sample layout slots below demonstrate the editorial showcase structure. Replace each entry in src/data/portfolio.ts with verified projects and visuals.",
    items: [
      {
        id: "sample-project-01",
        index: "01",
        title: "[Sample Project — Editorial Archive]",
        category: "Web Application · Sample",
        year: "YYYY",
        description:
          "Placeholder project summary demonstrating a full-bleed visual frame, concise architectural context, and technology tags. Replace with your actual project overview.",
        stack: ["React", "TypeScript", "GSAP", "CSS"],
        image: "/images/project-alpha.svg",
        imageAlt:
          "Minimal editorial architectural grid artwork for sample project 01",
        liveUrl: "",
        sourceUrl: "",
        isPlaceholder: true,
      },
      {
        id: "sample-project-02",
        index: "02",
        title: "[Sample Project — Kinetic Interface]",
        category: "Design System · Sample",
        year: "YYYY",
        description:
          "Placeholder entry illustrating alternating horizontal rhythm and subtle image scale on hover. Add real repository and live demo URLs when ready.",
        stack: ["TypeScript", "Vite", "Motion", "Design Tokens"],
        image: "/images/project-beta.svg",
        imageAlt:
          "Topographic contour composition artwork for sample project 02",
        liveUrl: "",
        sourceUrl: "",
        isPlaceholder: true,
      },
      {
        id: "sample-project-03",
        index: "03",
        title: "[Sample Project — Modular Platform]",
        category: "Full-Stack · Sample",
        year: "YYYY",
        description:
          "Placeholder showcase entry designed for technical depth without fabricated metrics or client claims. Update title, stack, and visual asset in portfolio.ts.",
        stack: ["React", "Node.js", "REST API", "PostgreSQL"],
        image: "/images/project-gamma.svg",
        imageAlt:
          "Monochrome geometric elevation artwork for sample project 03",
        liveUrl: "",
        sourceUrl: "",
        isPlaceholder: true,
      },
    ],
  },

  skills: {
    sectionNumber: "03",
    sectionLabel: "Skills & Technologies",
    heading: "Tools & technical foundations.",
    intro:
      "Editable capability index organized by discipline without arbitrary skill percentages.",
    categories: [
      {
        id: "frontend",
        title: "Frontend Development",
        subtitle: "Interfaces, layout & motion",
        items: [
          "React",
          "HTML5 & Semantic Markup",
          "Modern CSS / Fluid Systems",
          "GSAP & ScrollTrigger",
          "Responsive Architecture",
        ],
      },
      {
        id: "backend",
        title: "Backend Development",
        subtitle: "APIs, data & runtime",
        items: [
          "Node.js",
          "RESTful API Design",
          "Relational Databases",
          "Authentication Flows",
        ],
      },
      {
        id: "languages",
        title: "Programming Languages",
        subtitle: "Core typed & scripting stack",
        items: [
          "TypeScript",
          "JavaScript (ES2022+)",
          "SQL",
          "Python (Editable)",
        ],
      },
      {
        id: "tools",
        title: "Tools & Workflow",
        subtitle: "Build, version & craft",
        items: [
          "Vite",
          "Git & GitHub",
          "Figma",
          "Chrome DevTools",
          "Accessibility Auditing",
        ],
      },
    ],
  },

  journey: {
    sectionNumber: "04",
    sectionLabel: "Education & Experience",
    heading: "Pathways, study & practice.",
    intro:
      "Chronological placeholders covering academic background, work, organizations, and relevant activities. Replace with your real milestones in src/data/portfolio.ts.",
    items: [
      {
        id: "journey-edu-01",
        category: "Education",
        period: "[YYYY — YYYY]",
        roleOrDegree: "[Degree / Major Placeholder]",
        institutionOrOrg: "[University or Institution Name]",
        location: "[City, Country]",
        summary:
          "Placeholder entry for formal education, core coursework, and academic direction.",
        highlights: [
          "Replace with actual coursework, thesis focus, or research area",
          "Add verified academic projects or study tracks",
        ],
        isPlaceholder: true,
      },
      {
        id: "journey-exp-01",
        category: "Experience",
        period: "[YYYY — Present]",
        roleOrDegree: "[Role / Position Placeholder]",
        institutionOrOrg: "[Company or Studio Name]",
        location: "[Remote / City]",
        summary:
          "Placeholder entry for professional work, internships, or freelance engineering engagements.",
        highlights: [
          "Replace with real responsibilities and systems delivered",
          "Keep descriptions concrete and grounded in actual work",
        ],
        isPlaceholder: true,
      },
      {
        id: "journey-org-01",
        category: "Organization",
        period: "[YYYY — YYYY]",
        roleOrDegree: "[Committee / Member Role Placeholder]",
        institutionOrOrg: "[Student Organization or Community]",
        summary:
          "Placeholder entry for campus organizations, developer communities, or technical committees.",
        highlights: [
          "Replace with verified leadership, event, or community contributions",
        ],
        isPlaceholder: true,
      },
      {
        id: "journey-acad-01",
        category: "Academic",
        period: "[YYYY]",
        roleOrDegree: "[Academic Activity / Lab Assistantship Placeholder]",
        institutionOrOrg: "[Department or Lab Name]",
        summary:
          "Placeholder entry for teaching assistance, study groups, or academic research initiatives.",
        highlights: ["Replace with real academic involvement once provided"],
        isPlaceholder: true,
      },
    ],
  },

  certificates: {
    sectionNumber: "05",
    sectionLabel: "Certificates & Achievements",
    heading: "Credentials & recognition.",
    intro:
      "Verified certifications and honors appear here once supplied in src/data/portfolio.ts.",
    emptyTitle: "No credentials published yet",
    emptyDescription:
      "This section intentionally displays an editable empty state rather than fabricated awards. Add verified certificates (title, issuer, date, image, and verification URL) in src/data/portfolio.ts to activate the gallery.",
    items: [],
  },

  contact: {
    sectionNumber: "06",
    sectionLabel: "Contact",
    heading: "Let us build something thoughtful.",
    subheading:
      "Open to thoughtful engineering collaborations, frontend architecture roles, and creative web projects.",
    emailAddress: "hello@example.com",
    emailButtonLabel: "Send an Email",
    isPlaceholder: true,
    socials: [
      {
        id: "email",
        label: "Email",
        handle: "hello@example.com",
        href: "mailto:hello@example.com",
        isPlaceholder: true,
      },
      {
        id: "github",
        label: "GitHub",
        handle: "@your-github",
        href: "https://github.com/",
        isPlaceholder: true,
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        handle: "in/your-linkedin",
        href: "https://www.linkedin.com/",
        isPlaceholder: true,
      },
      {
        id: "instagram",
        label: "Instagram",
        handle: "@your-instagram",
        href: "https://www.instagram.com/",
        isPlaceholder: true,
      },
    ],
  },

  footer: {
    note: "Crafted with deliberate motion and editorial restraint.",
    backToTopLabel: "Back to top",
  },
};
