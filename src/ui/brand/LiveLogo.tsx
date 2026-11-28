/* eslint-disable @next/next/no-img-element -- next/image добавляет встроенный стиль, а его запрещает CSP (docs/decisions/0002) */
import { cn } from '@/ui/cn';
import { LOGO_ASSETS, TEZ_PARTS } from './tez-assets';

/** Как часто Тез облетает логотип. Совпадает с длительностью анимаций в live-logo.css. */
export const LIVE_LOGO_CYCLE_SECONDS = 180;

/**
 * Живой логотип Smartup для тёмной шапки (образец Smartup Web, вариант lg-D): раз в 3 минуты Тез вылетает из знака,
 * облетает слово со вспышкой и возвращается в знак. Знак и слово - один официальный файл, разрезанный рамками.
 * Тез и вспышка - украшение: скрыты от экранного доступа. Движение и его отключение: src/ui/brand/live-logo.css.
 */
export function LiveLogo({ className }: { className?: string }) {
  const logo = `/brand/logo/${LOGO_ASSETS.onDark.file}`;
  const part = (file: string) => <img src={`/brand/tez/parts/${file}`} alt="" />;
  return (
    <span className={cn('live-logo', className)}>
      <span className="lg-ring" aria-hidden="true" />
      <span className="lg-sp" aria-hidden="true" />
      <span className="lg-mark">
        <img src={logo} width={LOGO_ASSETS.onDark.width} height={LOGO_ASSETS.onDark.height} alt="Smartup" />
      </span>
      <span className="lg-word" aria-hidden="true">
        <img src={logo} width={LOGO_ASSETS.onDark.width} height={LOGO_ASSETS.onDark.height} alt="" />
      </span>
      <span className="lg-sheen" aria-hidden="true" />
      <span className="lg-tez" aria-hidden="true">
        <span className="lg-t">
          {part(TEZ_PARTS.tail)}
          <span className="lg-wl">{part(TEZ_PARTS.wingLeft)}</span>
          <span className="lg-wr">{part(TEZ_PARTS.wingRight)}</span>
          {part(TEZ_PARTS.body)}
        </span>
      </span>
    </span>
  );
}
