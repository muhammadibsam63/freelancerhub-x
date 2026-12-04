import { DashboardShell, type NavItem } from "@/components/dashboard/DashboardShell";
import {
  faGaugeHigh, faUser, faIdCard, faLayerGroup, faCompass, faFileLines,
  faHandshake, faFolderOpen, faGraduationCap, faMicrophone, faMessage,
  faBell, faArrowTrendUp, faWallet, faGear, faBookmark, faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";

const items: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: faGaugeHigh },
  { href: "/dashboard/profile", label: "My Profile", icon: faUser },
  { href: "/skill-passport", label: "Skill Passport", icon: faIdCard },
  { href: "/dashboard/portfolio", label: "Portfolio", icon: faLayerGroup },
  { href: "/dashboard/projects", label: "Find Projects", icon: faCompass },
  { href: "/dashboard/saved", label: "Saved", icon: faBookmark },
  { href: "/dashboard/assessments", label: "Assessments", icon: faGraduationCap },
  { href: "/dashboard/interviews", label: "AI Interviews", icon: faMicrophone },
  { href: "/contracts", label: "Contracts", icon: faFileLines },
  { href: "/dashboard/workspaces", label: "Workspaces", icon: faFolderOpen },
  { href: "/messages", label: "Messages", icon: faMessage },
  { href: "/notifications", label: "Notifications", icon: faBell },
  { href: "/dashboard/growth", label: "Growth Center", icon: faArrowTrendUp },
  { href: "/dashboard/verification", label: "Verification", icon: faShieldHalved },
  { href: "/dashboard/earnings", label: "Earnings", icon: faWallet },
  { href: "/dashboard/settings", label: "Settings", icon: faGear },
];

export default function FreelancerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      items={items}
      kind="freelancer"
      title="Your evidence, in one place."
      subtitle="Profile strength, assessment results, matchmaking and active delivery — updated from your real records."
    >
      {children}
    </DashboardShell>
  );
}
