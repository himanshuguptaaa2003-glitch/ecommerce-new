import Link from "next/link";
import { Suspense } from "react";
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function Badge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="absolute -top-1.5 -right-2 min-w-5 h-5 px-1 rounded-full bg-rose text-white text-[11px] font-bold grid place-items-center">
      {n > 99 ? "99+" : n}
    </span>
  );
}

export default async function Header() {
  const user = await currentUser();
  let cartCount = 0;
  let wishCount = 0;
  if (user) {
    const [cart, wish] = await Promise.all([
      prisma.cartItem.aggregate({ where: { userId: user.id }, _sum: { qty: true } }),
      prisma.wishlistItem.count({ where: { userId: user.id } }),
    ]);
    cartCount = cart._sum.qty ?? 0;
    wishCount = wish;
  }

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-petal">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-4 md:gap-8">
        <Logo />
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/products" className="hover:text-rose">Shop all</Link>
          <Link href="/products?cat=dresses" className="hover:text-rose">Dresses</Link>
          <Link href="/products?cat=bags" className="hover:text-rose">Bags</Link>
          <Link href="/products?cat=beauty" className="hover:text-rose">Beauty</Link>
        </nav>
        <div className="flex-1 hidden sm:block max-w-md ml-auto">
          <Suspense fallback={null}><SearchBar /></Suspense>
        </div>
        <div className="flex items-center gap-5 ml-auto sm:ml-0">
          <Link href="/wishlist" className="relative text-xl" aria-label="Wishlist">
            ♡<Badge n={wishCount} />
          </Link>
          <Link href="/cart" className="relative text-xl" aria-label="Shopping bag">
            👜<Badge n={cartCount} />
          </Link>
          {user ? (
            <details className="relative">
              <summary className="list-none cursor-pointer w-9 h-9 rounded-full bg-petal text-rose-dark font-bold grid place-items-center">
                {user.name.charAt(0).toUpperCase()}
              </summary>
              <div className="absolute right-0 mt-2 w-52 card p-2 shadow-lg text-sm">
                <p className="px-3 py-2 text-mauve truncate">Hi, {user.name} 🌸</p>
                <Link href="/orders" className="block px-3 py-2 rounded-xl hover:bg-blush">My orders</Link>
                <Link href="/wishlist" className="block px-3 py-2 rounded-xl hover:bg-blush">Wishlist</Link>
                {user.isAdmin && (
                  <Link href="/admin" className="block px-3 py-2 rounded-xl hover:bg-blush">Admin panel</Link>
                )}
                <form action="/api/auth/logout" method="post">
                  <button className="w-full text-left px-3 py-2 rounded-xl hover:bg-blush text-rose-dark">Log out</button>
                </form>
              </div>
            </details>
          ) : (
            <Link href="/login" className="btn-rose !py-2 !px-4 text-sm">Log in</Link>
          )}
        </div>
      </div>
      <div className="sm:hidden px-4 pb-3">
        <Suspense fallback={null}><SearchBar /></Suspense>
      </div>
    </header>
  );
}
