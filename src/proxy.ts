import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/",
  "/connexion",
  "/inscription",
  "/mot-de-passe-oublie",
  "/reinitialiser-mot-de-passe",
  "/auth/callback",
  "/mentions-legales",
  "/cgu",
  "/confidentialite",
  "/offline",
];

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Tant que Supabase n'est pas encore configuré dans .env.local, on laisse passer la navigation
  const isConfigured =
    supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes("VOTRE_PROJECT_REF") &&
    !supabaseKey.includes("VOTRE_ANON_KEY");

  if (!isConfigured) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPublic =
    PUBLIC_PATHS.some((p) => pathname === p) || pathname.startsWith("/api/");

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL("/connexion", request.url));
  }

  if (user && (pathname === "/connexion" || pathname === "/inscription")) {
    return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|image|fonts|screenshots|manifest.json|sw.js|offline.html|\\.well-known).*)",
  ],
};
