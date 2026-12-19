import { bad, body, guard, ok } from "@/lib/api";
import { checkPassword, startSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  return guard(async () => {
    const b = await body<{ email?: string; password?: string }>(req);
    const email = (b.email ?? "").trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    // Same message for an unknown email and a wrong password, so nobody can use
    // this form to discover which emails are registered.
    if (!user || !(await checkPassword(b.password ?? "", user.passwordHash))) {
      return bad("Email or password is incorrect.", 401);
    }
    await startSession(user.id);
    return ok({ id: user.id, name: user.name, isAdmin: user.isAdmin });
  });
}
