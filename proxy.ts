import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { resolveRoute } from "./lib/resolveRoute";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Internos de Next y ficheros estáticos (todo lo que tenga extensión): sin i18n
  if (pathname.startsWith("/_next") || pathname.includes(".")) return;

  const decision = resolveRoute(pathname, request.cookies.get("lang")?.value);

  const url = new URL(decision.to, request.url);
  url.search = search;

  return decision.type === "redirect"
    ? NextResponse.redirect(url, decision.permanent ? 308 : 307)
    : NextResponse.rewrite(url);
}

export const config = {
  // api/ (con barra) para no excluir rutas que simplemente empiecen por "api"
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest).*)"],
};
