import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from './app/auth';

export async function middleware(request: NextRequest) {
  const session = await auth();

  if (!session) {
    const signInUrl = new URL('/api/auth/signin', request.url);
    const { pathname, search } = request.nextUrl;
    signInUrl.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(signInUrl);
  }
}

export const config = {
  matcher: ['/lists/:path*', '/admin', '/admin/:path*']
};
