import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import type { SystemActor } from '@/db/with-actor';
import { addServer } from '@/modules/hdu/api/servers';
import { isSyntheticEmail } from '@/modules/hdu/util';
import { pools } from './helpers/db';
import { type MockServer, registerMockOAuth2, ssoSignIn, startMockOAuth2 } from './helpers/sso';

// Вход через сервер Smartup по OAuth 2.0 без OpenID Connect (план D2): у сервера нет id_token и документа discovery,
// личность берётся из userinfo. Правила те же, что у входа по OIDC (sso-flow.test.ts).

const system: SystemActor = { type: 'system', job: 'test' };
let biruni: MockServer & { tokenRequests(): URLSearchParams[] };

beforeAll(async () => {
  biruni = await startMockOAuth2('biruni', 3293);
});
afterAll(async () => {
  await biruni.stop();
});
beforeEach(async () => {
  await registerMockOAuth2(biruni, { isDefault: true, roleMap: { admin: 'client_admin' } });
});

// Поля userinfo Biruni (Kauth_Route.Get_User_Info): sub вида <company_id>:<user_id>.
const gws = (sub: string, extra: Record<string, unknown> = {}) => ({
  sub,
  name: `Пользователь ${sub}`,
  login: 'user@gws',
  company_id: '101',
  company_name: 'Greenwhite Solutions',
  company_code: 'gws',
  role: 'user',
  locale: 'ru',
  ...extra,
});

test('вход по OAuth 2.0 создаёт пользователя со служебным адресом, организацию и роль по таблице ролей', async () => {
  const s = await ssoSignIn(biruni, gws('101:109', { name: 'Admin', role: 'admin', email: 'admin@gws.example' }));
  expect(isSyntheticEmail(s.user.email)).toBe(true);
  expect(s.user.name).toBe('Admin');
  expect((await pools.root.query(`select "providerId", "accountId" from auth.account where "userId" = $1`, [s.user.id])).rows).toEqual([
    { providerId: 'biruni', accountId: '101:109' },
  ]);
  const org = (await pools.root.query(`select o.name, m.role, m.source from hdu_memberships m join hdu_organizations o using (org_id) where m.user_id = $1`, [s.user.id])).rows;
  expect(org).toEqual([{ name: 'Greenwhite Solutions', role: 'client_admin', source: 'smartup' }]);
  // Настоящий адрес из Smartup запоминается отдельно и не становится адресом входа (решение 0013).
  const user = (await pools.root.query(`select "claimedEmail" from auth.user where id = $1`, [s.user.id])).rows[0];
  expect(user.claimedEmail).toBe('admin@gws.example');
});

test('повторный вход находит ту же учётную запись; другой sub - другой человек', async () => {
  const a = await ssoSignIn(biruni, gws('101:109'));
  const b = await ssoSignIn(biruni, gws('101:109'));
  const c = await ssoSignIn(biruni, gws('101:110'));
  expect(b.user.id).toBe(a.user.id);
  expect(c.user.id).not.toBe(a.user.id);
});

test('код меняется на токен с секретом клиента и PKCE; токены Smartup в базе не хранятся', async () => {
  const s = await ssoSignIn(biruni, gws('101:111'));
  const token = biruni.tokenRequests().at(-1);
  expect(token?.get('grant_type')).toBe('authorization_code');
  expect(token?.get('code_verifier')).toBeTruthy();
  const rows = (await pools.root.query(`select "accessToken", "refreshToken", "idToken" from auth.account where "userId" = $1`, [s.user.id])).rows;
  expect(rows).toEqual([{ accessToken: null, refreshToken: null, idToken: null }]);
});

test('вход по OAuth 2.0 считается свежим: страница входа Smartup всегда спрашивает пароль (решение плана D2)', async () => {
  const s = await ssoSignIn(biruni, gws('101:112'));
  const row = (await pools.root.query(`select "freshAuthAt" from auth.session where "userId" = $1`, [s.user.id])).rows[0];
  expect(row.freshAuthAt).toBeInstanceOf(Date);
});

test('без сведений о компании человек входит, но членства не получает', async () => {
  const s = await ssoSignIn(biruni, { sub: '101:113', name: 'Без компании' });
  const rows = (await pools.root.query(`select 1 from hdu_memberships where user_id = $1`, [s.user.id])).rows;
  expect(rows).toEqual([]);
});

test('сервер OAuth 2.0 без адресов авторизации, токена и userinfo не регистрируется', async () => {
  const base = { code: 'nouser', name: 'Без адресов', baseUrl: 'http://localhost:3294', issuer: 'http://localhost:3294', clientId: 'hub', clientSecret: 's' };
  await expect(addServer(system, { ...base, protocol: 'oauth2' })).rejects.toThrow();
  await expect(
    addServer(system, { ...base, protocol: 'oauth2', endpoints: { authorization: 'http://localhost:3294/a', token: 'http://localhost:3294/t' } }),
  ).rejects.toThrow();
});
