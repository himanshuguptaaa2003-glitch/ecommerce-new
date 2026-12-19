"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminTabs() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 bg-white border border-petal rounded-full p-1">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={`px-4 py-1.5 rounded-full text-sm font-medium ${active ? "bg-rose text-white" : "hover:text-rose"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
