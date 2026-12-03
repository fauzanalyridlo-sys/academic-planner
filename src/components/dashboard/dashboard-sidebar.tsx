"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CheckSquare,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Settings,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Tasks", href: "/dashboard/tasks", icon: CheckSquare },
  { label: "Calendar", href: "/dashboard/calendar", icon: CalendarDays },
  { label: "Notes", href: "/dashboard/notes", icon: NotebookPen },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  {
    label: "TA Progress",
    href: "/dashboard/ta-progress",
    icon: GraduationCap,
  },
];

const mobileNavigation = [
  navigation[0],
  navigation[1],
  navigation[2],
  navigation[4],
];

const moreNavigation = [navigation[3], navigation[5]];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const renderLink = (
    item: (typeof navigation)[number],
    mobile = false,
  ) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setIsMoreOpen(false)}
        className={
          mobile
            ? `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-2 text-[10px] font-bold transition-all active:scale-95 ${
                active
                  ? "border-black bg-[#FFE14D] shadow-[2px_2px_0px_#000]"
                  : "border-transparent"
              }`
            : `flex items-center gap-3 border-2 px-4 py-3 text-sm font-bold transition-all ${
                active
                  ? "translate-x-1 border-black bg-[#FFE14D] shadow-[3px_3px_0px_#000]"
                  : "border-transparent hover:border-black hover:bg-[#83D8FF]"
              }`
        }
      >
        <Icon size={mobile ? 20 : 18} strokeWidth={2.5} />
        <span className={mobile ? "max-w-full truncate" : ""}>
          {mobile && item.label === "Dashboard"
            ? "Home"
            : mobile && item.label === "Documents"
              ? "Docs"
              : item.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r-[3px] border-black bg-white p-6 md:flex md:flex-col">
        <div className="mb-10">
          <div className="mb-3 inline-flex border-2 border-black bg-[#FFE14D] p-2">
            <GraduationCap size={26} strokeWidth={2.5} />
          </div>

          <h1 className="text-xl font-black tracking-tight">
            ACADEMIC
            <br />
            COMMAND.
          </h1>

          <p className="mt-2 text-xs font-bold uppercase tracking-widest text-gray-500">
            Your semester HQ
          </p>
        </div>

        <p className="mb-3 text-xs font-black uppercase tracking-widest text-gray-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => renderLink(item))}
        </nav>

        <div className="mt-auto space-y-2 pt-8">
          <div className="flex items-center gap-3 border-2 border-transparent px-4 py-3 text-sm font-bold">
            <Settings size={18} />
            <span>Settings</span>
          </div>

          <div className="flex items-center gap-3 border-2 border-transparent px-4 py-3 text-sm font-bold">
            <LogOut size={18} />
            <span>Sign out</span>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <div className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-50 mx-auto max-w-lg rounded-2xl border-2 border-black bg-white p-1.5 shadow-[3px_4px_0px_#000] md:hidden">
        {isMoreOpen && (
          <div className="absolute bottom-full right-0 mb-4 w-52 rounded-2xl border-2 border-black bg-white p-3 shadow-[4px_4px_0px_#000]">
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-xs font-black uppercase tracking-wider">
                More Pages
              </span>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close menu"
                className="p-1"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="space-y-1">
              {moreNavigation.map((item) => renderLink(item))}
            </nav>
          </div>
        )}

        <nav className="flex min-h-14 items-stretch justify-around gap-1">
          {mobileNavigation.map((item) => renderLink(item, true))}

          <button
            type="button"
            onClick={() => setIsMoreOpen((current) => !current)}
            aria-expanded={isMoreOpen}
            aria-label="More navigation"
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-2 text-[10px] font-bold transition-all active:scale-95 ${
              isMoreOpen || moreNavigation.some((item) => isActive(item.href))
                ? "border-black bg-[#83D8FF] shadow-[2px_2px_0px_#000]"
                : "border-transparent"
            }`}
          >
            {isMoreOpen ? (
              <X size={20} strokeWidth={2.5} />
            ) : (
              <Menu size={20} strokeWidth={2.5} />
            )}
            <span>More</span>
          </button>
        </nav>
      </div>
    </>
  );
}
