"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  DollarSign,
  Users2,
  Settings,
  Activity,
  FileMedical,
  Stethoscope,
  Receipt,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { title: "Dashboard", href: "/", icon: <LayoutDashboard className="h-5 w-5" /> },
  { title: "Patients", href: "/patients", icon: <Users className="h-5 w-5" /> },
  { title: "Appointments", href: "/appointments", icon: <Calendar className="h-5 w-5" /> },
  { title: "Medical Records", href: "/medical-records", icon: <FileMedical className="h-5 w-5" /> },
  { title: "Billing", href: "/billing", icon: <Receipt className="h-5 w-5" /> },
  { title: "Staff", href: "/staff", icon: <Stethoscope className="h-5 w-5" /> },
  { title: "Reports", href: "/reports", icon: <FileText className="h-5 w-5" /> },
  { title: "Activity", href: "/activity", icon: <Activity className="h-5 w-5" /> },
  { title: "Settings", href: "/settings", icon: <Settings className="h-5 w-5" /> },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={cn("flex h-full w-64 flex-col border-r bg-background", className)}>
      <div className="flex h-16 items-center border-b px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">MedCare</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {item.icon}
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t p-4">
        <div className="rounded-lg bg-muted p-3">
          <p className="text-xs font-medium">Need Help?</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Contact support for assistance
          </p>
        </div>
      </div>
    </aside>
  );
}
