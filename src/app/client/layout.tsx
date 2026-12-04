import { DashboardShell, type NavItem } from "@/components/dashboard/DashboardShell";
import {
  faGaugeHigh, faPlus, faBriefcase, faFileLines, faUsers, faBookmark,
  faHandshake, faFolderOpen, faMessage, faWallet, faStar, faGear, faBell,
} from "@fortawesome/free-solid-svg-icons";

const items: NavItem[] = [
  { href: "/client/dashboard", label: "Overview", icon: faGaugeHigh },
  { href: "/projects/new", label: "Post Project", icon: faPlus },
  { href: "/client/projects", label: "My Projects", icon: faBriefcase },
  { href: "/client/proposals", label: "Proposals", icon: faFileLines },
  { href: "/talent", label: "Discover Talent", icon: faUsers },
  { href: "/client/saved", label: "Saved Talent", icon: faBookmark },
  { href: "/contracts", label: "Contracts", icon: faHandshake },
  { href: "/dashboard/workspaces", label: "Project Workspaces", icon: faFolderOpen },
  { href: "/messages", label: "Messages", icon: faMessage },
  { href: "/notifications", label: "Notifications", icon: faBell },
  { href: "/client/payments", label: "Payments", icon: faWallet },
  { href: "/client/reviews", label: "Reviews", icon: faStar },
  { href: "/client/settings", label: "Settings", icon: faGear },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      items={items}
      kind="client"
      title="Hire on evidence, not promises."
      subtitle="Post reviewed briefs, compare proposals with assessment data, and follow delivery through structured milestones."
    >
      {children}
    </DashboardShell>
  );
}
