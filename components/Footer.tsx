import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-petal bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 sm:grid-cols-2 md:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-mauve">Pretty things, picked with love. 🎀</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-mauve">
            <li><Link href="/products?cat=dresses" className="hover:text-rose">Dresses</Link></li>
            <li><Link href="/products?cat=tops" className="hover:text-rose">Tops</Link></li>
            <li><Link href="/products?cat=bags" className="hover:text-rose">Bags</Link></li>
            <li><Link href="/products?cat=jewellery" className="hover:text-rose">Jewellery</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">More</h4>
          <ul className="space-y-2 text-sm text-mauve">
            <li><Link href="/products?cat=beauty" className="hover:text-rose">Beauty</Link></li>
            <li><Link href="/products?cat=footwear" className="hover:text-rose">Footwear</Link></li>
            <li><Link href="/orders" className="hover:text-rose">My orders</Link></li>
            <li><Link href="/wishlist" className="hover:text-rose">Wishlist</Link></li>
          </ul>
        </div>
        <div className="text-sm text-mauve space-y-2">
          <h4 className="font-semibold mb-3 text-plum">About</h4>
          <p>This is a student project. Payments are <strong>simulated</strong> — no real money changes hands and no bank is contacted.</p>
        </div>
      </div>
      <p className="text-center text-xs text-mauve pb-6">© {new Date().getFullYear()} Jahnvi&apos;s Shopper Stop · made with 💕</p>
    </footer>
  );
}
