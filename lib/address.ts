import { cookies } from "next/headers";

export const ADDRESS_COOKIE = "jss_address";

export type Address = { fullName: string; phone: string; address: string; city: string; pincode: string };

export function validateAddress(a: Partial<Record<keyof Address, unknown>>): { error: string } | { value: Address } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const value: Address = {
    fullName: s(a.fullName),
    phone: s(a.phone).replace(/\s+/g, ""),
    address: s(a.address),
    city: s(a.city),
    pincode: s(a.pincode),
  };
  if (value.fullName.length < 2) return { error: "Please enter your full name." };
  if (!/^[6-9]\d{9}$/.test(value.phone)) return { error: "Enter a 10-digit Indian mobile number starting with 6–9." };
  if (value.address.length < 5) return { error: "Please enter your full address." };
  if (value.city.length < 2) return { error: "Please enter your city." };
  if (!/^\d{6}$/.test(value.pincode)) return { error: "PIN code should be 6 digits." };
  return { value };
}

export async function saveAddress(a: Address) {
  const jar = await cookies();
  jar.set(ADDRESS_COOKIE, JSON.stringify(a), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60, // one hour is plenty to finish checkout
  });
}

export async function readAddress(): Promise<Address | null> {
  const jar = await cookies();
  const raw = jar.get(ADDRESS_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = validateAddress(JSON.parse(raw));
    return "value" in parsed ? parsed.value : null;
  } catch {
    return null;
  }
}

export async function clearAddress() {
  const jar = await cookies();
  jar.delete(ADDRESS_COOKIE);
}
