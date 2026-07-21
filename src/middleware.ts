import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const publicExact = ["/login", "/abrir-chamado", "/base-conhecimento"];
const publicPrefixes = [
  "/login",
  "/abrir-chamado",
  "/base-conhecimento",
  "/api/auth",
  "/api/publico",
  "/api/faqs",
  "/uploads",
];

const STATIC_EXT =
  /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt|woff2?|ttf|eot)$/i;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Arquivos estáticos (logo, favicon, etc.) nunca passam pela auth
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/uploads") ||
    STATIC_EXT.test(pathname)
  ) {
    return NextResponse.next();
  }

  const isPublic =
    publicExact.includes(pathname) ||
    publicPrefixes.some((p) => pathname.startsWith(p));

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  });

  if (!token && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (token && pathname === "/login") {
    return NextResponse.redirect(
      new URL(homeForRole(token.role as string), request.url)
    );
  }

  const needsPasswordChange = token?.firstAccess || token?.passwordExpired;
  if (
    token &&
    needsPasswordChange &&
    pathname !== "/trocar-senha" &&
    !pathname.startsWith("/api/")
  ) {
    return NextResponse.redirect(new URL("/trocar-senha", request.url));
  }

  if (token && !needsPasswordChange && pathname === "/trocar-senha") {
    return NextResponse.redirect(
      new URL(homeForRole(token.role as string), request.url)
    );
  }

  if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
    return NextResponse.redirect(
      new URL(homeForRole(token?.role as string), request.url)
    );
  }

  if (
    pathname.startsWith("/suporte") &&
    token?.role !== "SUPORTE" &&
    token?.role !== "ADMIN"
  ) {
    return NextResponse.redirect(
      new URL(homeForRole(token?.role as string), request.url)
    );
  }

  if (pathname.startsWith("/api/usuarios") && token?.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  if (pathname.startsWith("/api/export") && token?.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  if (pathname.startsWith("/api/auditoria") && token?.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  return NextResponse.next();
}

function homeForRole(role?: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "SUPORTE") return "/suporte/meus";
  return "/chamados";
}

export const config = {
  matcher: [
    /*
     * Ignora assets estáticos e internos do Next.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?|ttf)$).*)",
  ],
};
