import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session cookie on every request and gates the
 * `/painel` (WAP Motors) and `/superadmin` (platform owner) route groups
 * behind auth. `/painel/login` and `/superadmin/login` stay public. This only
 * checks "is there a session" — role/tenant/superadmin-email checks happen
 * deeper, in each area's own layout (requireTenantSession / requireSuperAdmin).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const areas = [
    { prefix: "/painel", loginPath: "/painel/login" },
    { prefix: "/superadmin", loginPath: "/superadmin/login" },
  ];

  for (const area of areas) {
    if (!pathname.startsWith(area.prefix)) continue;
    const isLogin = pathname === area.loginPath;

    if (!isLogin && !user) {
      const url = request.nextUrl.clone();
      url.pathname = area.loginPath;
      return NextResponse.redirect(url);
    }

    if (isLogin && user) {
      const url = request.nextUrl.clone();
      url.pathname = area.prefix;
      return NextResponse.redirect(url);
    }
  }

  return response;
}
