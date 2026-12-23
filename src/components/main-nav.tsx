"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/listings", label: "Listings" },
  { href: "/settings", label: "Settings" },
];

export function MainNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="flex gap-6 sm:gap-8">
        {LINKS.map(({ href, label }) => {
          const active = path === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block py-3 text-sm whitespace-nowrap transition-colors hover:text-white ${active ? "font-medium text-white" : "text-navy-text"}`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
