import { redirect } from "next/navigation";
import AdminTabs from "@/components/admin/AdminTabs";
import { currentUser } from "@/lib/auth";

// The gate: guests go to login, shoppers go home.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.isAdmin) redirect("/");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-semibold">Admin panel 👑</h1>
        <AdminTabs />
      </div>
      {children}
    </div>
  );
}
