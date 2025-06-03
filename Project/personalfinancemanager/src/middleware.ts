import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

// Define protected and public routes
const protectedRoutes = ['/dashboard', '/balances', '/transactions', '/subscriptions'];
const publicRoutes = ['/login', '/signup', '/'];
const authRoutes = ['/login', '/signup'];

export async function middleware(request: NextRequest) {
  try {
    // Create a response with the current request headers
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    // Create a Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      request,
      response
    );

    // Get the current path
    const path = request.nextUrl.pathname;

    // Check if the path is protected
    const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route));
    const isAuthRoute = authRoutes.some(route => path.startsWith(route));

    // Get the user's session
    const { data: { session } } = await supabase.auth.getSession();

    // Redirect logic
    if (isProtectedRoute && !session) {
      // If trying to access protected route without session, redirect to login
      const redirectUrl = new URL('/login', request.url);
      redirectUrl.searchParams.set('next', path);
      return NextResponse.redirect(redirectUrl);
    }

    if (isAuthRoute && session) {
      // If trying to access auth routes (login/signup) with session, redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return response;
  } catch (e) {
    // In case of any errors, redirect to login page
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
