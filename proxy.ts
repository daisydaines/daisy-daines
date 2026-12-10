import { NextResponse, type NextRequest } from "next/server";
import { LOCKER_COOKIE, expectedToken, safeEqual } from "@/lib/locker";

// Everything under /writing needs the locker-room cookie.
export async function proxy(request: NextRequest) {
  const want = await expectedToken();
  const have = request.cookies.get(LOCKER_COOKIE)?.value ?? "";
  if (want && have && safeEqual(have, want)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/locker";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/writing", "/writing/:path*"],
};
