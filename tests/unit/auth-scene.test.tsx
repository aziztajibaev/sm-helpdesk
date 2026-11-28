import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { AuthScene, SCENE_CYCLE_SECONDS, SCENE_LAMPS, SceneTez } from '@/ui/auth/AuthScene';
import { greetingKey } from '@/ui/auth/greeting-key';
import { Showcase } from '@/ui/auth/Showcase';
import { SHOWCASE_SLIDES } from '@/ui/auth/showcase-slides';

// Страницы входа по образцу Smartup Web «Авторизация» (план D1).

const css = readFileSync('src/ui/auth/auth-page.css', 'utf8');

const showcaseLabels = {
  region: 'Возможности портала',
  pause: 'Остановить показ',
  play: 'Продолжить показ',
  sample: 'Данные на экране - пример',
  slides: Object.fromEntries(
    SHOWCASE_SLIDES.map((key) => [key, { tab: key, kicker: `k-${key}`, title: `t-${key}`, text: `x-${key}` }]),
  ) as Record<(typeof SHOWCASE_SLIDES)[number], { tab: string; kicker: string; title: string; text: string }>,
  stage: {
    tickets: 'Мои обращения',
    ticket1: 'Не печатается накладная',
    ticket2: 'Ошибка при закрытии смены',
    ticket3: 'Новый пользователь',
    statusWork: 'В работе',
    statusWait: 'Ждём ответа',
    statusDone: 'Решено',
    article: 'Как распечатать накладную повторно',
    step1: 'Откройте накладную',
    step2: 'Нажмите «Печать»',
    step3: 'Выберите принтер',
    question: 'Не печатается накладная',
    answer: 'Похоже, это уже решали. Откройте решение.',
    helped: 'Помогло',
    notHelped: 'Не помогло',
  },
};

test('приветствие по времени суток, как в образце: 5-11, 12-17, 18-22, 23-4', () => {
  expect([5, 11].map(greetingKey)).toEqual(['morning', 'morning']);
  expect([12, 17].map(greetingKey)).toEqual(['day', 'day']);
  expect([18, 22].map(greetingKey)).toEqual(['evening', 'evening']);
  expect([23, 0, 4].map(greetingKey)).toEqual(['night', 'night', 'night']);
});

test('сцена: карта дня и ночи в WebP, облака, машины, фонари, Тез; украшение скрыто от экранного доступа', () => {
  const html = renderToStaticMarkup(<AuthScene showcase={<SceneTez />} />);
  expect(html).toMatch(/<div class="auth-scene"><div class="sc-deco" aria-hidden="true">/);
  expect(html).toContain('/brand/auth-scene/map-day.webp');
  expect(html).toContain('/brand/auth-scene/map-night.webp');
  expect(html.match(/class="sc-cl /g)).toHaveLength(2);
  expect(html.match(/class="sc-car /g)).toHaveLength(8);
  expect(html.match(/class="sc-lp"/g)).toHaveLength(SCENE_LAMPS.length);
  expect(html).toContain('/brand/tez/parts/f-wl.svg');
  // CSP запрещает встроенные стили: положения фонарей заданы классами в CSS
  expect(html).not.toContain('style=');
  SCENE_LAMPS.forEach((_, i) => expect(css).toContain(`.sc-lp:nth-child(${i + 1}){`));
});

test('день и ночь сменяются раз в 3 минуты, переход 45 секунд; в тёмной теме ночь', () => {
  expect(SCENE_CYCLE_SECONDS).toBe(360);
  expect(css).toMatch(/animation:auth-night 360s /);
  // 135 с день, 45 с переход, 135 с ночь, 45 с переход обратно
  expect(css).toContain('@keyframes auth-night{0%,37.5%{opacity:0}50%,87.5%{opacity:1}100%{opacity:0}}');
  expect(css).toMatch(/\.dark \.auth-scene \.sc-night,[^{]*\{[^}]*opacity:1/);
});

test('при настройке "меньше движения" сцена неподвижна', () => {
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion:reduce)'));
  expect(reduced).toContain('.auth-page *{animation:none!important');
});

test('стили входа без значений цвета: только токены', () => {
  expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
});

test('витрина: три слайда про портал, вкладки и пауза; без цифр, которых нет в утверждённых', () => {
  expect(SHOWCASE_SLIDES).toEqual(['tickets', 'solutions', 'tez']);
  const html = renderToStaticMarkup(<Showcase labels={showcaseLabels} tez={<SceneTez />} />);
  // Окно примера и Тез - украшение; панель со вкладками доступна
  expect(html).toMatch(/<div class="sc-area" aria-hidden="true">/);
  expect(html).toContain('class="sc-tez"');
  expect(html.match(/role="tab"/g)).toHaveLength(3);
  expect(html).toContain('aria-selected="true"');
  expect(html).toContain('aria-label="Остановить показ"');
  expect(html).toContain('t-tickets');
  expect(html).toContain('Данные на экране - пример');
  expect(html).not.toContain('style=');
});

test('файлы сцены в public собраны из файлов образца в docs/brand/auth-scene', () => {
  for (const file of readdirSync('public/brand/auth-scene')) {
    expect(file).toMatch(/\.webp$/);
    expect(existsSync(`docs/brand/auth-scene/${file.replace(/\.webp$/, '.png')}`)).toBe(true);
  }
});
