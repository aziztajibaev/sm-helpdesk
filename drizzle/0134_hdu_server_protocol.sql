-- Протокол входа через сервер Smartup (план D2): oidc - OpenID Connect (документ discovery или явные адреса с ключами,
-- id_token), oauth2 - OAuth 2.0 без OpenID Connect, как Biruni (/security/oauth/*): явные адреса авторизации, токена и
-- сведений о пользователе, личность только из userinfo. Прежние серверы остаются oidc.

ALTER TABLE hdu_servers ADD COLUMN protocol text NOT NULL DEFAULT 'oidc';
ALTER TABLE hdu_servers ADD CONSTRAINT hdu_servers_c17 CHECK (protocol IN ('oidc', 'oauth2'));
-- У сервера OAuth 2.0 нет документа discovery: адреса авторизации, токена и userinfo обязательны.
ALTER TABLE hdu_servers ADD CONSTRAINT hdu_servers_c18 CHECK (
  protocol = 'oidc'
  OR (oidc_endpoints ? 'authorization' AND oidc_endpoints ? 'token' AND oidc_endpoints ? 'userinfo')
);

COMMENT ON COLUMN hdu_servers.protocol IS 'Протокол входа: oidc (OpenID Connect) или oauth2 (OAuth 2.0 без OpenID Connect, личность из userinfo)';
COMMENT ON CONSTRAINT hdu_servers_c17 ON hdu_servers IS 'Протокол входа: oidc или oauth2';
COMMENT ON CONSTRAINT hdu_servers_c18 ON hdu_servers IS 'У сервера oauth2 заданы адреса авторизации, токена и сведений о пользователе';

-- Протокол не секрет: его видит карточка сервера под ролью hub_app.
GRANT SELECT (protocol) ON hdu_servers TO hub_app;
