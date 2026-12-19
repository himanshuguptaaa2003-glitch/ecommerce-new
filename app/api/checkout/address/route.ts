import { bad, body, guard, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { saveAddress, validateAddress } from "@/lib/address";

export async function POST(req: Request) {
  return guard(async () => {
    await requireUser();
    const result = validateAddress(await body(req));
    if ("error" in result) return bad(result.error);
    await saveAddress(result.value);
    return ok({ saved: true });
  });
}
