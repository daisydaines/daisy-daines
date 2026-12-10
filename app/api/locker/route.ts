import { NextResponse } from "next/server";
import { LOCKER_COOKIE, expectedToken, lockerToken, safeEqual, safeNext } from "@/lib/locker";

// POST /api/locker  (form: password, next) -> sets the cookie and goes back to the writing page
export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? ""));
  const want = await expectedToken();
  const base = new URL(request.url);

  if (!want || !password || !safeEqual(await lockerToken(password), want)) {
    const back = new URL("/locker", base);
    back.searchParams.set("next", next);
    back.searchParams.set("e", want ? "1" : "off");
    return NextResponse.redirect(back, 303);
  }

  const res = NextResponse.redirect(new URL(next, base), 303);
  res.cookies.set(LOCKER_COOKIE, want, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return res;
}
