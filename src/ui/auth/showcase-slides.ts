// Слайды витрины на странице входа: про портал поддержки, а не про модули Smartup (план D1, задача 3).
// Отдельный файл без 'use client': список нужен и серверной оболочке, и клиентской витрине.

export const SHOWCASE_SLIDES = ['tickets', 'solutions', 'tez'] as const;
export type ShowcaseSlide = (typeof SHOWCASE_SLIDES)[number];

export const SHOWCASE_STAGE_KEYS = [
  'tickets',
  'ticket1',
  'ticket2',
  'ticket3',
  'statusWork',
  'statusWait',
  'statusDone',
  'article',
  'step1',
  'step2',
  'step3',
  'question',
  'answer',
  'helped',
  'notHelped',
] as const;

type SlideText = { tab: string; kicker: string; title: string; text: string };

export type ShowcaseLabels = {
  region: string;
  pause: string;
  play: string;
  sample: string;
  slides: Record<ShowcaseSlide, SlideText>;
  stage: Record<(typeof SHOWCASE_STAGE_KEYS)[number], string>;
};
