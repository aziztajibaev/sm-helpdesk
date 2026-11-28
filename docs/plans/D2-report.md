# D2. Отчёт: вход через Smartup по OAuth 2.0

Дата: 28.11.2026. Ветка `feat/d2-smartup-oauth2`. План `docs/plans/D2.md`, решение `docs/decisions/0167-smartup-oauth2.md`.

## Что сделано

| № | Задача | Где |
|---|---|---|
| 1 | Протокол сервера `oidc` / `oauth2`, миграция 0134 (колонка, две проверки, право чтения hub_app); у `oauth2` обязательны адреса авторизации, токена и userinfo, у OIDC с явными адресами - ключи | `drizzle/0134_hdu_server_protocol.sql`, `schema.ts`, `api/servers.ts`, `core/servers.ts` |
| 2 | Серверы `oauth2` - плагин `genericOAuth`: PKCE, секрет в теле запроса токена, userinfo по токену через проверку исходящих адресов; вход `signInSocial`, возврат `/api/auth/callback/<код>` | `auth/oauth2.ts`, `auth/options.ts`, `api/sso.ts`, `util.ts` |
| 3 | Личность: пара "сервер + sub", служебный адрес вместо настоящего, токены сервера не хранятся | `auth/oauth2.ts`, прежние `accountHooks` |
| 4 | Организация и членство по userinfo этого запроса (`withOAuth2Claims`, `createOAuth2AfterHook`) | `auth/hooks.ts`, `api/auth-route.ts` |
| 5 | Вход по `oauth2` свежий (`freshAuthAt`), журнал аудита пишет способ `smartup` | `auth/hooks.ts` |
| 6 | Ложный сервер `mock-oauth2` (порт 3198) в `pnpm dev:oidc`, его запись в реестр в `pnpm dev:up` | `scripts/mock-oidc.mjs`, `scripts/dev-up.mjs` |
| 7 | Проверка связи `oauth2`: userinfo без токена отвечает 401 с JSON (`acceptStatuses` в `safeFetchJson`); `hub server:add --protocol oauth2` | `api/servers.ts`, `url-safety.ts`, `cli/commands.ts` |

## Проверки

- Модульные: `hdu-oauth2.test.ts` (3), `hdu-sso-providers.test.ts`, `hdu-auth-route.test.ts` - зелёные.
- С базой: `sso-oauth2.test.ts` (6: вход, повторный вход, PKCE и секрет, токены не хранятся, свежесть, без компании, проверка адресов), `sso-flow`, `sso-reauth`, `servers`, `schema-drift` - зелёные.
- В браузере: "Войти через Smartup" с сервером `mock-oauth2` ведёт на его страницу (PKCE S256, возврат `/api/auth/callback/mock-oauth2`), после входа шаг первого входа и главная с организацией "Greenwhite" и пользователем Admin.
- `pnpm typecheck` и проверки правил ТЗ проходят, кроме `versions` (было на `main`). Модульные тесты падают те же файлы, что на `main` (eslint с TypeScript 7, сценарии копий).

## Подключение Xtrade

- На Xtrade (Biruni) PL/SQL greenwhite/biruni#2461 применён, клиент "Smartup Hub" (kauth_clients, kind O) создан; цепочка код -> токен -> userinfo проверена через PL/SQL.
- В локальном портале сервер `xtrade` записан (`--protocol oauth2`, роль `admin` -> `client_admin`).
- Ждёт: jar Biruni с #2461 и сборка kernel a2 с greenwhite/kernel#1843 на Xtrade (вместе: новый jar ведёт на `/a2/auth/oauth2`). До этого `/security/oauth/userinfo` отвечает 404, и вход через Xtrade не завершается.

## Не входит

- Выбор протокола в форме "Настройки" при добавлении сервера: сервер `oauth2` добавляется командой `hub server:add`.
- Токен контекста виджета от Smartup (11.4).
