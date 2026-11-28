import 'server-only';
import { RATE_RULES } from '@/modules/hdc/pref';
import { consumeRateLimit, ipRateKey, problemResponse } from '@/modules/hdc/api';
import { getAuth } from '../auth/instance';
import { withOAuth2Claims } from '../auth/oauth2';
import { clearReauthCookie, reauthStartedSec, withReauth } from '../auth/reauth';
import { isAllowedAuthRequest } from '../util';

/**
 * Обработчик адресов /api/auth/*. Наружу открыт один: возврат с сервера Smartup.
 * Остальные адреса библиотеки отвечают 404 (решение 0012).
 */
export async function handleAuthRequest(request: Request): Promise<Response> {
  if (!isAllowedAuthRequest(request.method, new URL(request.url).pathname)) return problemResponse(404, 'not_found');
  const limit = await consumeRateLimit(
    ipRateKey('sso-callback:ip', request.headers),
    RATE_RULES.ssoCallbackPerIp,
  );
  if (!limit.allowed) return problemResponse(429, 'rate_limited', { 'Retry-After': String(limit.retryAfterSec) });
  const auth = await getAuth();
  // Сведения userinfo сервера OAuth 2.0 видит только этот запрос: по ним после входа создаются организация и членство
  const handle = () => withOAuth2Claims(() => auth.handler(request));
  const started = reauthStartedSec(request.headers.get('cookie'));
  if (started === null) return handle();
  // Возврат после "Войти заново": проверка пользователя видит время начала (auth/reauth.ts), кука после возврата не нужна.
  const response = await withReauth(started, handle);
  const headers = new Headers(response.headers);
  headers.append('set-cookie', clearReauthCookie(new URL(request.url).protocol === 'https:'));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
