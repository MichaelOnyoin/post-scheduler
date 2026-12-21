"use client";

import { useState } from "react";

const LINKS = [
  { label: "Composer", href: "#" },
  { label: "Queue", href: "#" },
  { label: "Analytics", href: "#" },
  { label: "Settings", href: "#" },
] as const;

/** Sidebar-free minimal top nav used on wider layouts. */
export default function Nav() {
  const [active, setActive] = useState<string>("Composer");

  return (
    <nav className="flex items-center gap-1">
      {LINKS.map((link) => (
        <button
          key={link.label}
          type="button"
          onClick={() => setActive(link.label)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            active === link.label
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5"
          }`}
        >
          {link.label}
        </button>
      ))}
    </nav>
  );
}
