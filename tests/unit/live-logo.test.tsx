import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { LIVE_LOGO_CYCLE_SECONDS, LiveLogo } from '@/ui/brand/LiveLogo';
import { TEZ_PARTS } from '@/ui/brand/tez-assets';

// Живой логотип в тёмной шапке по образцу Smartup Web (docs/decisions/0165-live-logo.md).

const css = readFileSync('src/ui/brand/live-logo.css', 'utf8');

test('Тез облетает логотип раз в 3 минуты, полёт из образца длится 6 секунд', () => {
  expect(LIVE_LOGO_CYCLE_SECONDS).toBe(180);
  for (const part of ['mark', 'sheen', 'tez', 'depth', 'ring', 'spark'])
    expect(css).toMatch(new RegExp(`animation:[^;]*live-logo-${part} 180s `));
  // Полёт занимает первые 6 из 180 секунд: последний кадр полёта Теза на 60% от 6 с, то есть на 2% цикла
  expect(css).toContain('2%,100%{opacity:0;transform:translate(0,0) rotate(0deg) scale(.5)}');
  expect(css).not.toMatch(/\b240s\b/);
});

test('при настройке "меньше движения" логотип неподвижен и Тез не виден', () => {
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion:reduce)'));
  expect(reduced).toContain('.live-logo *{animation:none!important}');
  expect(reduced).toContain('.live-logo .lg-tez');
});

test('цвета только из токенов бренда, без значений в файле', () => {
  expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  expect(css).toContain('var(--brand-green)');
});

test('разметка: один доступный логотип, Тез и вспышка скрыты от экранного доступа', () => {
  const html = renderToStaticMarkup(<LiveLogo />);
  expect(html).toContain('class="live-logo"');
  expect(html.match(/alt="Smartup"/g)).toHaveLength(1);
  expect(html).toMatch(/class="lg-tez" aria-hidden="true"/);
  for (const file of Object.values(TEZ_PARTS)) expect(html).toContain(`/brand/tez/parts/${file}`);
  // CSP запрещает встроенные стили
  expect(html).not.toContain('style=');
});

test('части Теза для полёта совпадают с файлами пакета бренда', () => {
  for (const file of Object.values(TEZ_PARTS))
    expect(readFileSync(`public/brand/tez/parts/${file}`)).toEqual(readFileSync(`docs/brand/tez/parts/${file}`));
});
