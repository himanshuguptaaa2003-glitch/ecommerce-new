import Image from "next/image";
import { money } from "@/lib/money";

type Item = { id: string; qty: number; product: { name: string; image: string; price: number } };

export default function BagMini({ items }: { items: Item[] }) {
  return (
    <ul className="space-y-3 max-h-72 overflow-auto pr-1">
      {items.map((i) => (
        <li key={i.id} className="flex items-center gap-3 text-sm">
          <div className="relative w-12 h-12 shrink-0 rounded-xl bg-blush">
            <Image src={i.product.image} alt={i.product.name} fill sizes="48px" className="object-contain p-1" />
            <span className="absolute -top-1 -right-1 bg-plum text-white text-[10px] w-5 h-5 rounded-full grid place-items-center">{i.qty}</span>
          </div>
          <span className="flex-1 truncate">{i.product.name}</span>
          <span className="font-medium">{money(i.product.price * i.qty)}</span>
        </li>
      ))}
    </ul>
  );
}
