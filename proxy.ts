import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getLocalizedPath, isInternalPath, defaultLocale, hasLocale, parsePathname } from './lib/routes';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Ignorar archivos estáticos, imágenes y APIs (usamos el pathname original por seguridad)
  if (
    pathname.startsWith('/_next') ||
    pathname.includes('.') ||
    pathname.startsWith('/api')
  ) {
    return;
  }

  // Locale de la URL, ruta sin locale (/登録 ya decodificado) y ruta interna si existe
  const { decoded, locale: currentLocale, hasLocalePrefix, path, internalPath } = parsePathname(pathname);

  const redirect = (target: string, status?: number) => {
    const url = new URL(target, request.url);
    url.search = search;
    return NextResponse.redirect(url, status);
  };

  // === Cookie de idioma ===
  // Si tiene cookie válida y NO coincide con el idioma de la URL actual, redirigimos
  const localeCookie = request.cookies.get('lang')?.value;
  if (localeCookie && hasLocale(localeCookie) && localeCookie !== currentLocale) {
    // Si conocemos la ruta interna, usamos el slug traducido del nuevo idioma
    const redirectPath = internalPath
      ? getLocalizedPath(internalPath, localeCookie)
      : `${localeCookie === defaultLocale ? '' : `/${localeCookie}`}${path}`.replace(/\/+/g, '/');
    return redirect(redirectPath);
  }

  // Si la URL incluye el idioma por defecto explícitamente (/en/...), lo quitamos.
  // 308 permanente: la URL /en/... nunca es la buena
  if (hasLocalePrefix && currentLocale === defaultLocale) {
    return redirect(decoded.replace(`/${defaultLocale}`, '') || '/', 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-locale', currentLocale);
  const rewrite = (target: string) => {
    const url = new URL(target, request.url);
    url.search = search;
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  };

  // La ruta pública mapea a una ruta interna → reescribimos
  if (internalPath) {
    return rewrite(`/${currentLocale}${internalPath}`);
  }

  // Si piden el slug interno en un idioma donde está traducido (ej. /es/privacy-policy),
  // redirigimos al slug traducido para no servir contenido duplicado
  if (isInternalPath(path)) {
    return redirect(getLocalizedPath(path, currentLocale), 308);
  }

  if (!hasLocalePrefix) {
    return rewrite(`/${defaultLocale}${decoded}`);
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
};
