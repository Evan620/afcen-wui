import {
  Crown,
  Handshake,
  Vault,
  Cpu,
  Link,
  ClipboardList,
  Globe,
  Megaphone,
  Hammer,
  Scale,
  type LucideIcon,
} from "lucide-react";

export interface AgentDef {
  id: string;
  codename: string;
  title: string;
  role: string;
  icon: LucideIcon;
  color: string;
  colorHex: string;
  description: string;
}

export const AGENTS: Record<string, AgentDef> = {
  ceo: {
    id: "ceo",
    codename: "MANSA",
    title: "Chief Executive Officer",
    role: "CEO",
    icon: Crown,
    color: "amber",
    colorHex: "#f59e0b",
    description: "Strategic leadership and organizational oversight",
  },
  cro: {
    id: "cro",
    codename: "DEAL-ENGINE",
    title: "Chief Revenue Officer",
    role: "CRO",
    icon: Handshake,
    color: "emerald",
    colorHex: "#10b981",
    description: "Revenue strategy, partnerships, and deal flow",
  },
  cio: {
    id: "cio",
    codename: "VAULT",
    title: "Chief Investment Officer",
    role: "CIO",
    icon: Vault,
    color: "blue",
    colorHex: "#3b82f6",
    description: "Investment analysis and portfolio management",
  },
  cto: {
    id: "cto",
    codename: "ECHO-OPS",
    title: "Chief Technology Officer",
    role: "CTO",
    icon: Cpu,
    color: "violet",
    colorHex: "#8b5cf6",
    description: "Technology strategy and infrastructure",
  },
  cpo: {
    id: "cpo",
    codename: "BRIDGE",
    title: "Chief Partnerships Officer",
    role: "CPO",
    icon: Link,
    color: "teal",
    colorHex: "#14b8a6",
    description: "Strategic partnerships and stakeholder engagement",
  },
  coo: {
    id: "coo",
    codename: "SCRIBE",
    title: "Chief Operating Officer",
    role: "COO",
    icon: ClipboardList,
    color: "orange",
    colorHex: "#f97316",
    description: "Operations management and process optimization",
  },
  cdo: {
    id: "cdo",
    codename: "ATLAS",
    title: "Chief Data Officer",
    role: "CDO",
    icon: Globe,
    color: "cyan",
    colorHex: "#06b6d4",
    description: "Data strategy and analytics",
  },
  cco: {
    id: "cco",
    codename: "HERALD",
    title: "Chief Communications Officer",
    role: "CCO",
    icon: Megaphone,
    color: "rose",
    colorHex: "#f43f5e",
    description: "Communications, PR, and media strategy",
  },
  oem: {
    id: "oem",
    codename: "FORGE",
    title: "OEM Operations",
    role: "OEM",
    icon: Hammer,
    color: "yellow",
    colorHex: "#eab308",
    description: "OEM manufacturing and supply chain operations",
  },
  gc: {
    id: "gc",
    codename: "AEGIS-GC",
    title: "General Counsel",
    role: "GC",
    icon: Scale,
    color: "slate",
    colorHex: "#64748b",
    description: "Legal counsel, compliance, and governance",
  },
};

export const AGENT_LIST = Object.values(AGENTS);

export function getAgent(agentId: string): AgentDef | undefined {
  return AGENTS[agentId];
}
