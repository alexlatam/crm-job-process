"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/applications", label: "Postulaciones" },
  { href: "/companies", label: "Empresas" },
  { href: "/reminders", label: "Recordatorios" },
];

export function Nav() {
  const path = usePathname();

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-1">
        <Link href="/" className="font-bold text-gray-900 mr-6 text-sm">
          CRM Jobs
        </Link>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm transition-colors",
              path === l.href || (l.href !== "/" && path.startsWith(l.href))
                ? "bg-gray-100 text-gray-900 font-medium"
                : "text-gray-500 hover:text-gray-800 hover:bg-gray-50",
            )}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
