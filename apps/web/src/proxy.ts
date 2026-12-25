import { jwtVerify } from 'jose';
import { NextResponse, type NextRequest } from 'next/server';

/** Primeira barreira do painel: sem sessão de admin válida, redireciona para /painel/entrar. */
export async function proxy(req: NextRequest) {
  const token = req.cookies.get('gt_admin')?.value;
  if (token && process.env.SESSION_SECRET) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET), { algorithms: ['HS256'] });
      if (payload.kind === 'admin') return NextResponse.next();
    } catch { /* sessão inválida ou expirada */ }
  }
  return NextResponse.redirect(new URL('/painel/entrar', req.url));
}

export const config = { matcher: ['/painel', '/painel/((?!entrar).*)'] };
