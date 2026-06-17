"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/applications", label: "Postulaciones" },
  { href: "/companies", label: "Empresas" },
  { href: "/reminders", label: "Recordatorios" },
  { href: "/study", label: "Estudios" },
];

export function Nav() {
  const path = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <nav className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-1">
        <Link href="/" className="font-bold text-gray-900 dark:text-white mr-6 text-sm">
          CRM Jobs
        </Link>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm transition-colors",
              path === l.href || (l.href !== "/" && path.startsWith(l.href))
                ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white font-medium"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700",
            )}
          >
            {l.label}
          </Link>
        ))}
        <button
          onClick={toggle}
          className="ml-auto p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Alternar modo oscuro"
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>
      </div>
    </nav>
  );
}
