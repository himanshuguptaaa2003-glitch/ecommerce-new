import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex flex-col leading-none select-none">
      <span className="font-display italic text-2xl text-rose">Jahnvi&apos;s</span>
      <span className="text-[10px] font-semibold tracking-[0.35em] text-plum">SHOPPER STOP</span>
    </Link>
  );
}
