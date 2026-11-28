import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { SMARTUP_CLAIMS } from '../pref';
import { syntheticEmail } from '../util';
import type { SsoServer } from './sso-providers';

// Вход через сервер Smartup по OAuth 2.0 без OpenID Connect (план D2): Biruni /security/oauth/*. У сервера нет id_token
// и документа discovery, поэтому плагин sso (он требует проверенный id_token) не подходит: такие серверы подключаются
// плагином библиотеки genericOAuth, а личность берётся из userinfo по токену доступа.
//
// Правила личности те же, что у OIDC (core/provision.ts, решение 93 ТЗ): человек - пара "сервер + sub" (auth.account),
// по email не ищется. Библиотеке отдаётся служебный адрес, настоящий адрес Smartup идёт отдельным полем.

/** Сколько ждём ответ userinfo сервера Smartup. */
const USERINFO_TIMEOUT_MS = 10_000;

type Claims = Record<string, unknown>;

// Сведения о пользователе этого возврата с сервера: getUserInfo кладёт, перехватчик после входа берёт для организации и
// членства. Хранилище одно на процесс, как у входа заново (auth/reauth.ts, решение 0083).
const shared = globalThis as typeof globalThis & { __hubOAuth2Claims?: AsyncLocalStorage<{ byServer: Map<string, Claims> }> };
const store = (shared.__hubOAuth2Claims ??= new AsyncLocalStorage<{ byServer: Map<string, Claims> }>());

/** Обработка одного запроса библиотеки входа: сведения userinfo видит только этот запрос. */
export function withOAuth2Claims<T>(run: () => Promise<T>): Promise<T> {
  return store.run({ byServer: new Map() }, run);
}

/** Сведения userinfo, полученные этим запросом от сервера с кодом code, в виде профиля портала (core/claims.ts). */
export function takeOAuth2Profile(code: string): Claims | null {
  const claims = store.getStore()?.byServer.get(code);
  return claims ? toSmartupProfile(claims) : null;
}

/** userinfo сервера Smartup в виде профиля портала: те же имена полей, что у OIDC (SMARTUP_CLAIMS). */
export function toSmartupProfile(claims: Claims): Claims {
  const profile: Claims = { id: claims.sub, name: claims.name };
  for (const [field, claim] of Object.entries(SMARTUP_CLAIMS)) if (claims[claim] !== undefined) profile[field] = claims[claim];
  return profile;
}

async function fetchUserInfo(url: string, accessToken: string): Promise<Claims | null> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(USERINFO_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  const body: unknown = await response.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const claims = body as Claims;
  const sub = typeof claims.sub === 'number' ? String(claims.sub) : claims.sub;
  return typeof sub === 'string' && sub.trim() ? { ...claims, sub: sub.trim() } : null;
}

/** Серверы oauth2 в виде настроек плагина genericOAuth. Код сервера - providerId, как у OIDC: учётные записи общие. */
export function toOAuth2Providers(servers: readonly SsoServer[]) {
  return servers
    .filter((server) => server.protocol === 'oauth2' && server.endpoints)
    .map((server) => {
      const endpoints = server.endpoints!;
      return {
        providerId: server.code,
        clientId: server.clientId,
        clientSecret: server.clientSecret,
        authorizationUrl: endpoints.authorization,
        tokenUrl: endpoints.token,
        userInfoUrl: endpoints.userinfo,
        // Biruni принимает секрет и в теле, и в Basic; в теле - как у остальных клиентов Biruni.
        tokenEndpointAuth: { method: 'client_secret_post' as const },
        pkce: true,
        scopes: [] as string[],
        async getUserInfo(tokens: { accessToken?: string }) {
          if (!tokens.accessToken) return null;
          const claims = await fetchUserInfo(endpoints.userinfo, tokens.accessToken);
          if (!claims) return null;
          store.getStore()?.byServer.set(server.code, claims);
          const sub = claims.sub as string;
          return {
            id: sub,
            sub,
            name: typeof claims.name === 'string' && claims.name.trim() ? claims.name : 'Smartup',
            // Служебный адрес: библиотека не найдёт по нему чужую учётную запись (решение 93 ТЗ)
            email: syntheticEmail(),
            emailVerified: false,
          };
        },
      };
    });
}
