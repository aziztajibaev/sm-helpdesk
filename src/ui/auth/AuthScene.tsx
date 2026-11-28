/* eslint-disable @next/next/no-img-element -- next/image добавляет встроенный стиль, а его запрещает CSP (docs/decisions/0002) */
import { TEZ_PARTS, TEZ_PARTS_LIGHT } from '@/ui/brand/tez-assets';

/** Сцена меняет день и ночь раз в 3 минуты: полный круг день + ночь. Совпадает с auth-page.css. */
export const SCENE_CYCLE_SECONDS = 360;

/**
 * Фонари вдоль дорог: положение на карте в px и задержка включения (образец Smartup Web, 1.01-login.html, .sc-lp).
 * Положения переведены в классы auth-page.css (правило .sc-lp:nth-child), встроенных стилей нет.
 */
export const SCENE_LAMPS: readonly (readonly [left: number, top: number, delay: number])[] = [
  [-40, 277, 2.98], [-1, 446, 2.03], [-20, 180, 4.78], [38, 247, 1.6], [77, 420, 4.15], [58, 154, 3.21],
  [116, 277, 1.52], [155, 446, 3.99], [136, 180, 1.41], [194, 247, 3.59], [233, 420, 1.58], [214, 154, 1.7],
  [272, 277, 3.53], [311, 446, 5.75], [292, 180, 1.88], [350, 247, 2.43], [389, 420, 4.65], [370, 154, 6.41],
  [428, 277, 4.37], [467, 446, 3.38], [448, 180, 6.57], [506, 247, 1.46], [545, 420, 5.92], [526, 154, 2.79],
  [584, 277, 1.99], [623, 446, 1.85], [604, 180, 2.9], [315, -40, 5.69], [145, 0, 2.19], [286, 40, 4.4],
  [118, 80, 4.71], [315, 120, 3.25], [145, 160, 4.21], [286, 200, 1.55], [118, 240, 1.53], [315, 280, 2.33],
  [145, 320, 4.94], [286, 360, 3.55], [118, 400, 2.93], [315, 440, 4.42], [145, 480, 3.69], [286, 520, 2.85],
  [118, 560, 5.57], [315, 600, 5.04], [145, 640, 2.54], [286, 680, 4.36], [118, 720, 4.09],
];

/** Машины: дорога и цвет из образца (h - вдоль, v - поперёк; cb синяя, cg зелёная, cd серая, без класса белая). */
const CARS = ['h1 cb', 'h2', 'h3 cd', 'h4 cg', 'h5 cd', 'v1 v', 'v2 v cb', 'v3 v cg'] as const;

const tezPart = (file: string, className?: string) => <img className={className} src={`/brand/tez/parts/${file}`} alt="" />;

/** Тез над окном витрины: парит на месте. В светлой теме хвост и тело чёрные, в тёмной белые, нужный набор показывает CSS. */
export function SceneTez() {
  return (
    <span className="sc-tez">
      <span className="sc-t">
        {tezPart(TEZ_PARTS_LIGHT.tail, 'on-light')}
        {tezPart(TEZ_PARTS.tail, 'on-dark')}
        <span className="sc-wl">{tezPart(TEZ_PARTS.wingLeft)}</span>
        <span className="sc-wr">{tezPart(TEZ_PARTS.wingRight)}</span>
        {tezPart(TEZ_PARTS_LIGHT.body, 'on-light')}
        {tezPart(TEZ_PARTS.body, 'on-dark')}
      </span>
    </span>
  );
}

/**
 * Сцена страницы входа по образцу Smartup Web (1.01): карта города, по дорогам едут машины, плывут облака.
 * Днём светлая карта, ночью тёмная, загораются фонари и фары. Карта и облака - украшение, скрыты от экранного
 * доступа. Поверх стоит витрина портала (showcase): окно с примером экрана, Тез и панель со вкладками.
 */
export function AuthScene({ showcase }: { showcase?: React.ReactNode }) {
  return (
    <div className="auth-scene">
      <div className="sc-deco" aria-hidden="true">
        <div className="sc-g">
          <img className="sc-map" src="/brand/auth-scene/map-day.webp" width={1120} height={1280} alt="" />
          <img className="sc-map sc-night" src="/brand/auth-scene/map-night.webp" width={1120} height={1280} alt="" />
          <div className="sc-rd">
            {SCENE_LAMPS.map(([left, top]) => (
              <span key={`${left}:${top}`} className="sc-lp" />
            ))}
            {CARS.map((car) => (
              <span key={car} className={`sc-car ${car}`}>
                <i className="hl" />
                <i className="tl" />
              </span>
            ))}
          </div>
        </div>
        <img className="sc-cl c1" src="/brand/auth-scene/cloud.webp" width={460} height={280} alt="" />
        <img className="sc-cl c2" src="/brand/auth-scene/cloud.webp" width={460} height={280} alt="" />
        <div className="sc-lit" />
        <div className="sc-fade" />
      </div>
      {showcase}
    </div>
  );
}
