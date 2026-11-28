'use client';

import { BookOpen, Inbox, Pause, Play, Sparkles } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { cn } from '@/ui/cn';
import { SHOWCASE_SLIDES, type ShowcaseLabels, type ShowcaseSlide } from './showcase-slides';

/** Сколько показывается слайд, пока показ не остановлен. */
const SLIDE_MS = 8000;

const ICONS = { tickets: Inbox, solutions: BookOpen, tez: Sparkles } as const;

/** Окно портала на сцене: пример экрана к слайду. Данные демонстрационные, это подписано. */
function Stage({ slide, labels }: { slide: ShowcaseSlide; labels: ShowcaseLabels }) {
  const s = labels.stage;
  return (
    <div className="sc-win">
      <div className="sc-win-bar">
        <i />
        <i />
        <i />
        <span className="sc-win-url">hub.smartup24.com</span>
        <span className="sc-win-sample">{labels.sample}</span>
      </div>
      <div className="sc-win-body">
        {slide === 'tickets' && (
          <>
            <b className="sc-win-h">{s.tickets}</b>
            {(
              [
                ['SUP-1070', s.ticket1, s.statusWork, 'blue'],
                ['SUP-1068', s.ticket2, s.statusWait, 'orange'],
                ['SUP-1042', s.ticket3, s.statusDone, 'green'],
              ] as const
            ).map(([id, title, status, tone]) => (
              <span key={id} className="sc-row">
                <span className="sc-row-id">{id}</span>
                <span className="sc-row-t">{title}</span>
                <span className={cn('sc-pill', tone)}>{status}</span>
              </span>
            ))}
          </>
        )}
        {slide === 'solutions' && (
          <>
            <b className="sc-win-h">{s.article}</b>
            {[s.step1, s.step2, s.step3].map((step, i) => (
              <span key={step} className="sc-step">
                <span className="sc-step-n">{i + 1}</span>
                {step}
              </span>
            ))}
          </>
        )}
        {slide === 'tez' && (
          <>
            <span className="sc-msg me">{s.question}</span>
            <span className="sc-msg tez">
              {/* Значок Теза для светлого и тёмного фона, нужный показывает CSS (раздел 8.13 ТЗ) */}
              {/* eslint-disable-next-line @next/next/no-img-element -- next/image добавляет встроенный стиль, а его запрещает CSP */}
              <img className="on-light" src="/brand/tez/tez-icon.svg" width={24} height={24} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element -- то же */}
              <img className="on-dark" src="/brand/tez/tez-icon-on-dark.svg" width={24} height={24} alt="" />
              <span>{s.answer}</span>
            </span>
            <span className="sc-acts">
              <span className="sc-act pri">{s.helped}</span>
              <span className="sc-act">{s.notHelped}</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Витрина портала в сцене страницы входа (образец Smartup Web, панель .wl-pan): подпись, заголовок, текст,
 * вкладки и пауза. Слайды сменяются сами раз в 8 секунд, при настройке «меньше движения» стоят на месте.
 */
export function Showcase({ labels, tez }: { labels: ShowcaseLabels; tez?: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SHOWCASE_SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, playing, reduced]);

  const slide = SHOWCASE_SLIDES[index] ?? 'tickets';
  const text = labels.slides[slide];
  const PauseIcon = playing && !reduced ? Pause : Play;

  return (
    <>
      {/* Окно с примером экрана и Тез над ним: масштабируются под размер сцены (образец, .wl-stage 520x480) */}
      <div className="sc-area" aria-hidden="true">
        <div className="sc-stage">
          <Stage slide={slide} labels={labels} />
          <div className="sc-air">{tez}</div>
        </div>
      </div>
      <section className="auth-pan" aria-label={labels.region}>
        <span className="auth-pk">{text.kicker}</span>
        <span className="auth-ph" aria-live={playing ? 'off' : 'polite'}>
          {text.title}
        </span>
        <p className="auth-ptx">{text.text}</p>
        <div className="auth-tabs" role="tablist" aria-label={labels.region}>
          {SHOWCASE_SLIDES.map((key, i) => {
            const Icon = ICONS[key];
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={labels.slides[key].tab}
                title={labels.slides[key].tab}
                className={cn('auth-tab', i === index && 'on')}
                onClick={() => {
                  setIndex(i);
                  setPlaying(false);
                }}
              >
                <Icon aria-hidden />
              </button>
            );
          })}
          {!reduced && (
            <button
              type="button"
              className="auth-tab ps"
              aria-label={playing ? labels.pause : labels.play}
              title={playing ? labels.pause : labels.play}
              onClick={() => setPlaying((p) => !p)}
            >
              <PauseIcon aria-hidden />
            </button>
          )}
        </div>
      </section>
    </>
  );
}
