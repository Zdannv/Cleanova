import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  // This function will refresh the user's session if it has expired.
  // It must be called before checking for a user.
  const { response, supabase } = await updateSession(request)

  // Now, get the user.
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  
  // Define protected routes
  const protectedRoutes = ['/dashboard', '/videos']
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

  // If the user is not logged in and is trying to access a protected route, redirect to login.
  if (!user && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If the user is logged in and tries to access the login page, redirect to the dashboard.
  if (user && pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  // Handle the root path
  if (pathname === '/') {
    if (user) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // If not logged in, redirect root to login page
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // If none of the above, continue with the response from updateSession.
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
