export const site = {
  name: "FreelanceHub X",
  tagline: "Talent Without Boundaries",
  statement: "Your Skills. Your Proof. Your Opportunity.",
  email: "hello@freelancerhub.x",
  socials: [
    { key: "github", label: "GitHub", href: "https://github.com/muhammadibsam63" },
    { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/mynetwork/grow/" },
    { key: "instagram", label: "Instagram", href: "https://www.instagram.com/muhammad_ibsam_09/" },
    { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/923228742404" },
    // Configure these two accounts in .env.local once they exist; they are
    // hidden rather than pointing at an unverified profile.
    { key: "youtube", label: "YouTube", href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "" },
    { key: "x", label: "X", href: process.env.NEXT_PUBLIC_SOCIAL_X || "" },
  ],
};

export const footerColumns = [
  {
    title: "Marketplace",
    links: [
      { label: "Explore Projects", href: "/projects" },
      { label: "Discover Talent", href: "/talent" },
      { label: "Featured Opportunities", href: "/projects?sort=newest" },
      { label: "Skill Categories", href: "/projects#categories" },
      { label: "Project Search", href: "/projects?focus=search" },
    ],
  },
  {
    title: "For Freelancers",
    links: [
      { label: "Create Freelancer Profile", href: "/register?role=freelancer" },
      { label: "Freelancer Dashboard", href: "/dashboard" },
      { label: "Skill Passport", href: "/skill-passport" },
      { label: "Portfolio Builder", href: "/dashboard/portfolio" },
      { label: "Assessments", href: "/assessments" },
      { label: "Growth Center", href: "/dashboard/growth" },
    ],
  },
  {
    title: "For Clients",
    links: [
      { label: "Post a Project", href: "/projects/new" },
      { label: "Find Talent", href: "/talent" },
      { label: "Client Dashboard", href: "/client/dashboard" },
      { label: "Manage Contracts", href: "/contracts" },
      { label: "Project Workspace", href: "/client/dashboard" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "How It Works", href: "/how-it-works" },
      { label: "About Us", href: "/about" },
      { label: "Trust & Safety", href: "/trust" },
      { label: "Evaluation Standards", href: "/how-it-works#signals" },
      { label: "Community", href: "/community" },
      { label: "Resource Library", href: "/resources" },
      { label: "FreelanceHub Academy", href: "/academy" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/support" },
      { label: "Contact Us", href: "/support#contact" },
      { label: "Report an Issue", href: "/support#report" },
      { label: "FAQs", href: "/support#faq" },
      { label: "Privacy Policy", href: "/legal/privacy" },
      { label: "Terms of Service", href: "/legal/terms" },
    ],
  },
];
