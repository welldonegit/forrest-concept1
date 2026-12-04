/**
 * Ширины (srcset) и sizes для фото в рамке с object-fit: cover.
 *
 * Фото шире рамки (горизонтальное в высокой рамке) cover вписывает по высоте: видимая ширина =
 * высота рамки × пропорции фото, она больше ширины рамки. Если sizes говорит «ширина рамки»,
 * браузер берёт файл в 2–3 раза меньше нужного и растягивает — мыло. Здесь sizes — видимая ширина
 * (для каждого фото свои пропорции), а верхняя ширина srcset — по расчёту: рамка в наибольшем
 * размере × плотность экрана (2 — компьютер и планшет, 3 — телефон), но не больше оригинала.
 */

export interface CoverFrame {
  /** Медиазапрос sizes; у последней рамки — нет (все остальные ширины окна). */
  media?: string;
  /** Ширина рамки — CSS-выражение для sizes и её наибольшее значение в px при этом медиазапросе. */
  w: string;
  wMax: number;
  /** Пропорции рамки (ширина / высота), если высота следует из ширины (aspect-ratio)… */
  ratio?: number;
  /** …или высота рамки — CSS-выражение и наибольшее значение в px. */
  h?: string;
  hMax?: number;
  /** Плотность экрана, которую покрываем при этом медиазапросе. */
  dpr: number;
}

/** Ступени srcset: между соседними — не больше ~25%, браузер не берёт файл сильно крупнее нужного. */
const LADDER = [320, 400, 480, 600, 760, 960, 1200, 1500, 1900, 2400, 3000, 3800];

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * @param img  размеры оригинала;
 * @param frames рамки по медиазапросам (как в CSS блока);
 * @param zoom увеличение фото внутри рамки (transform: scale при наведении), 1 — нет.
 */
export function coverSrcset(img: { width: number; height: number }, frames: CoverFrame[], zoom = 1) {
  const imgRatio = img.width / img.height;
  let need = 0;
  const sizes = frames.map((f) => {
    const frameRatio = f.ratio ?? f.wMax / (f.hMax ?? Infinity);
    const byHeight = imgRatio > frameRatio;
    let expr: string;
    let px: number;
    if (!byHeight) {
      expr = zoom === 1 ? f.w : `calc(${f.w} * ${round(zoom)})`;
      px = f.wMax;
    } else if (f.ratio) {
      expr = `calc(${f.w} * ${round((imgRatio / f.ratio) * zoom)})`;
      px = (f.wMax / f.ratio) * imgRatio;
    } else {
      expr = `calc(${f.h} * ${round(imgRatio * zoom)})`;
      px = f.hMax! * imgRatio;
    }
    need = Math.max(need, px * zoom * f.dpr);
    return f.media ? `${f.media} ${expr}` : expr;
  });
  const top = Math.min(img.width, Math.ceil(need));
  const widths = [...LADDER.filter((x) => x < top * 0.9), top];
  return { widths, sizes: sizes.join(', ') };
}
