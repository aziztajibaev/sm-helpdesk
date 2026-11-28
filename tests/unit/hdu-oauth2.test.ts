import { expect, test, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { toOAuth2Providers, toSmartupProfile } = await import('@/modules/hdu/auth/oauth2');

// Вход через сервер Smartup по OAuth 2.0 без OpenID Connect (план D2).

const xtrade = {
  code: 'xtrade',
  issuer: 'https://app.example/xtrade',
  clientId: 'HUB',
  clientSecret: 'secret',
  protocol: 'oauth2' as const,
  endpoints: {
    authorization: 'https://app.example/xtrade/security/oauth/code',
    token: 'https://app.example/xtrade/security/oauth/token',
    userinfo: 'https://app.example/xtrade/security/oauth/userinfo',
  },
};

test('сервер oauth2 становится провайдером genericOAuth с адресами Biruni, PKCE и секретом в теле запроса', () => {
  const [provider] = toOAuth2Providers([xtrade, { ...xtrade, code: 'cloud', protocol: 'oidc' as const }]);
  expect(provider).toMatchObject({
    providerId: 'xtrade',
    clientId: 'HUB',
    clientSecret: 'secret',
    authorizationUrl: xtrade.endpoints.authorization,
    tokenUrl: xtrade.endpoints.token,
    userInfoUrl: xtrade.endpoints.userinfo,
    tokenEndpointAuth: { method: 'client_secret_post' },
    pkce: true,
  });
  expect(toOAuth2Providers([{ ...xtrade, endpoints: null }])).toEqual([]);
});

test('userinfo Biruni даёт профиль портала с теми же полями, что у OIDC', () => {
  expect(
    toSmartupProfile({
      sub: '101:109',
      name: 'Admin',
      login: 'admin@gws',
      email: 'admin@gws.example',
      company_id: '101',
      company_name: 'Greenwhite',
      company_code: 'gws',
      role: 'admin',
      locale: 'ru',
    }),
  ).toEqual({ id: '101:109', name: 'Admin', companyId: '101', companyName: 'Greenwhite', role: 'admin', locale: 'ru', contactEmail: 'admin@gws.example' });
});

test('getUserInfo: личность по sub, служебный адрес вместо настоящего, отказ без токена или sub', async () => {
  const [provider] = toOAuth2Providers([xtrade]);
  const fetchMock = vi.spyOn(globalThis, 'fetch');
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ sub: 101109, name: 'Admin', email: 'admin@gws.example' }), { status: 200 }));
  const user = await provider!.getUserInfo({ accessToken: 'T' });
  expect(fetchMock.mock.calls[0]?.[0]).toBe(xtrade.endpoints.userinfo);
  expect((fetchMock.mock.calls[0]?.[1]?.headers as Record<string, string>).Authorization).toBe('Bearer T');
  expect(user).toMatchObject({ id: '101109', sub: '101109', name: 'Admin', emailVerified: false });
  expect(user?.email).not.toBe('admin@gws.example');

  expect(await provider!.getUserInfo({})).toBeNull();
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ name: 'no sub' }), { status: 200 }));
  expect(await provider!.getUserInfo({ accessToken: 'T' })).toBeNull();
  fetchMock.mockResolvedValueOnce(new Response('{"error":"invalid_token"}', { status: 401 }));
  expect(await provider!.getUserInfo({ accessToken: 'T' })).toBeNull();
  fetchMock.mockRestore();
});
