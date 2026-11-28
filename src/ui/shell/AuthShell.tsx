import { ArrowUpRight } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/locales';
import { localeNames } from '@/i18n/messages';
import { AuthScene, SceneTez } from '@/ui/auth/AuthScene';
import { Showcase } from '@/ui/auth/Showcase';
import { SHOWCASE_SLIDES, SHOWCASE_STAGE_KEYS, type ShowcaseLabels } from '@/ui/auth/showcase-slides';
import { Logo } from '@/ui/brand/Logo';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { ThemeSwitch } from '@/ui/theme/ThemeSwitch';

const SMARTUP_SITE = 'https://www.smartup24.com/';

/**
 * Страница входа по образцу Smartup Web «Авторизация» (1.01): слева сцена с картой, Тезом и витриной портала,
 * справа форма; на планшете и телефоне сцена - баннер сверху. В углу сайт Smartup, язык и тема, внизу подвал
 * поддержки. Раскладка и движение: src/ui/auth/auth-page.css.
 */
async function SceneShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const t = await getTranslations('common');
  const tp = await getTranslations('auth.page');
  const showcase: ShowcaseLabels = {
    region: tp('showcase.region'),
    pause: tp('showcase.pause'),
    play: tp('showcase.play'),
    sample: tp('showcase.sample'),
    slides: Object.fromEntries(
      SHOWCASE_SLIDES.map((key) => [
        key,
        {
          tab: tp(`showcase.slides.${key}.tab`),
          kicker: tp(`showcase.slides.${key}.kicker`),
          title: tp(`showcase.slides.${key}.title`),
          text: tp(`showcase.slides.${key}.text`),
        },
      ]),
    ) as ShowcaseLabels['slides'],
    stage: Object.fromEntries(SHOWCASE_STAGE_KEYS.map((key) => [key, tp(`showcase.stage.${key}`)])) as ShowcaseLabels['stage'],
  };
  return (
    <div data-zone="auth" className="auth-page text-base">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-card px-4 py-3 font-semibold text-link focus:not-sr-only focus:fixed focus:start-2 focus:top-2"
      >
        {t('skipToContent')}
      </a>
      <div className="auth-in">
        <AuthScene showcase={<Showcase labels={showcase} tez={<SceneTez />} />} />
        {/* Официальный логотип Smartup, как в образце (1.01): на светлой сцене с чёрной плашкой, в тёмной теме белый */}
        <Logo className="auth-logo" />
        <main id="main" className="auth-main">
          <div className="auth-form">{children}</div>
          <footer className="auth-foot">
            <div className="ln">
              <span>{tp('supportHours')}</span>
              <a href={`tel:${tp('supportPhone').replace(/[^+\d]/g, '')}`}>{tp('supportPhone')}</a>
              <a className="st" href={SMARTUP_SITE} rel="noopener noreferrer">
                smartup24.com
              </a>
            </div>
            {footer && <div className="ln">{footer}</div>}
          </footer>
        </main>
        <div className="auth-ctl">
          <a className="auth-site" href={SMARTUP_SITE} rel="noopener noreferrer" aria-label={tp('site')} title={tp('site')}>
            <span>smartup24.com</span>
            <ArrowUpRight aria-hidden />
          </a>
          <LanguageSwitcher locale={(await getLocale()) as Locale} names={await localeNames()} label={t('language.label')} />
          <ThemeSwitch
            labels={{
              label: t('theme.label'),
              light: t('theme.light'),
              dark: t('theme.dark'),
              system: t('theme.system'),
            }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Оболочка страниц без входа: вход клиента и сотрудника, принятие приглашения, одноразовые ссылки.
 * Сначала телефон: одна колонка, крупные поля, одно главное действие на экране (ТЗ 8.1, UX-C-01).
 */
export async function AuthShell({
  children,
  footer,
  wide = false,
  scene = false,
}: {
  children: ReactNode;
  /** Строка внизу страницы, например ссылка на политику обработки данных. */
  footer?: ReactNode;
  /** Широкая колонка для текста, который читают, а не заполняют. */
  wide?: boolean;
  /** Страницы входа по образцу Smartup Web: сцена со Тезом и витриной, форма рядом (план D1). */
  scene?: boolean;
}) {
  const t = await getTranslations('common');
  if (scene) return <SceneShell footer={footer}>{children}</SceneShell>;
  return (
    <div data-zone="client" className="flex min-h-dvh flex-col bg-background text-base text-foreground">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-card px-4 py-3 font-semibold text-link focus:not-sr-only focus:fixed focus:start-2 focus:top-2"
      >
        {t('skipToContent')}
      </a>
      <header className="flex h-header shrink-0 items-center gap-2 bg-header px-4 text-header-foreground">
        <Logo onDark withProductName />
        <div className="ms-auto flex items-center">
          <LanguageSwitcher locale={(await getLocale()) as Locale} names={await localeNames()} label={t('language.label')} />
          <ThemeSwitch
            labels={{
              label: t('theme.label'),
              light: t('theme.light'),
              dark: t('theme.dark'),
              system: t('theme.system'),
            }}
          />
        </div>
      </header>
      <main id="main" className={`mx-auto flex w-full flex-1 flex-col gap-4 px-4 py-8 ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
        {children}
      </main>
      {footer && <footer className="mx-auto w-full max-w-md px-4 pb-6 text-center text-sm text-secondary-foreground">{footer}</footer>}
    </div>
  );
}
