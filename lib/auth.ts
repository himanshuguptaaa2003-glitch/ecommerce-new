import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "jss_session";
const WEEK = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
}

export function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export function checkPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export async function startSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    // httpOnly means page JavaScript can't read this cookie at all, so even if
    // an XSS bug let someone run script on our page, they couldn't steal the
    // session token.
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK,
  });
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.uid !== "string") return null;
    return await prisma.user.findUnique({
      where: { id: payload.uid },
      select: { id: true, name: true, email: true, isAdmin: true },
    });
  } catch {
    // expired or tampered token
    return null;
  }
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin() {
  const user = await currentUser();
  if (!user || !user.isAdmin) throw new Error("UNAUTHORIZED");
  return user;
}
