import { bad, body, guard, ok } from "@/lib/api";
import { hashPassword, startSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  return guard(async () => {
    const b = await body<{ name?: string; email?: string; password?: string }>(req);
    const name = (b.name ?? "").trim();
    const email = (b.email ?? "").trim().toLowerCase();
    const password = b.password ?? "";
    if (name.length < 2) return bad("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Please enter a valid email address.");
    if (password.length < 6) return bad("Password must be at least 6 characters.");
    if (await prisma.user.findUnique({ where: { email } })) return bad("An account with this email already exists.", 409);

    const user = await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
    await startSession(user.id);
    return ok({ id: user.id, name: user.name }, 201);
  });
}
