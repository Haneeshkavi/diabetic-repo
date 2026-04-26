import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/dashboard', '/rooms', '/community', '/profile', '/leaderboard', '/notifications'];

export function middleware(req: NextRequest) {
  // Check specifically for the exact 'token' HTTPOnly cookie emitted by the auth controller
  const token = req.cookies.get('token'); 

  // Fast check if current path dictates authentication
  const isProtectedPath = protectedRoutes.some(path => req.nextUrl.pathname.startsWith(path));

  if (isProtectedPath && !token) {
    // Force kick back to login/registration landing root
    return NextResponse.redirect(new URL('/', req.url)); 
  }
  
  // Optional Enhancement: Do not let already authenticated users view the Registration forms
  if (req.nextUrl.pathname === '/' && token) {
     return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

// Config prevents Next.js middleware evaluating static assets
export const config = { 
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] 
};
