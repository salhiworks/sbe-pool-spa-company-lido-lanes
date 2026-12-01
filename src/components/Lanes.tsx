// The signature: the pool seen from above, three lanes wide. Each lane is a
// kind of request — Build, Renew, Care — with its number painted at the
// wall, its services, what the request form will ask in it, and a start that
// opens the form already in that lane. Lane ropes between them carry red
// floats at both ends, as real ones do. Choosing a lane draws its floor line
// out to the T at the far wall (CSS: hover and keyboard focus alike, with or
// without JavaScript); moving across the water sends out ripples (decorative,
// once the page is interactive, never with reduced motion).
import { useEffect, useRef } from 'react';
import { useHref, useSite } from '../site/context';
import { lines, text } from '../site/model';
import { LANE_FALLBACK, LANE_IDS, laneNumber, servicesByLane, type LaneId } from '../site/lanes';
import { BundledPicture } from './Picture';

/** A lane rope: a cable of floats, red near each wall. */
export function Rope({ className = '' }: { className?: string }) {
  return (
    <div className={`rope ${className}`.trim()} aria-hidden="true">
      <span className="rope-end" />
      <span className="rope-mid" />
      <span className="rope-end" />
    </div>
  );
}

/** Rings on the water where the pointer moves or taps. Decorative only. */
function useRipples(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const pool = ref.current;
    if (!pool || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = 0;
    let live = 0;
    const ring = (x: number, y: number, big: boolean) => {
      if (live > 14) return;
      const r = document.createElement('span');
      r.className = big ? 'ripple ripple--big' : 'ripple';
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      pool.append(r);
      live++;
      r.addEventListener('animationend', () => {
        r.remove();
        live--;
      });
    };
    const at = (e: PointerEvent, big: boolean) => {
      const box = pool.getBoundingClientRect();
      ring(e.clientX - box.left, e.clientY - box.top, big);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - last < 110) return;
      last = now;
      at(e, false);
    };
    const down = (e: PointerEvent) => at(e, true);
    pool.addEventListener('pointermove', move);
    pool.addEventListener('pointerdown', down);
    pool.dataset.ripples = 'on';
    return () => {
      pool.removeEventListener('pointermove', move);
      pool.removeEventListener('pointerdown', down);
      delete pool.dataset.ripples;
    };
  }, [ref]);
}

function Lane({ lane }: { lane: LaneId }) {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const n = laneNumber(lane);
  const name = text(v, `lanes.${lane}.title`) || LANE_FALLBACK[lane];
  const services = servicesByLane(data.services)[lane];
  const asks = lines(text(v, `lanes.${lane}.asks`));
  return (
    <article className={`lane lane--${lane}`} id={`lane-${lane}`} aria-labelledby={`lane-${lane}-title`}>
      <span className="lane-floor" aria-hidden="true">
        <span className="lane-line" />
        <span className="lane-t" />
      </span>
      <span className="lane-number" aria-hidden="true">
        {n}
      </span>
      <div className="lane-body">
        <div className="lane-head">
          <p className="lane-kicker">Lane {n}</p>
          <h3 id={`lane-${lane}-title`} className="display lane-title">
            {name}
          </h3>
          {text(v, `lanes.${lane}.line`) ? <p className="lane-line-text">{text(v, `lanes.${lane}.line`)}</p> : null}
        </div>
        {services.length ? (
          <ul className="lane-services" aria-label={`${name}: services`}>
            {services.map((s) => (
              <li key={s.slug}>
                <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
              </li>
            ))}
          </ul>
        ) : null}
        {asks.length ? (
          <div className="lane-asks">
            <p className="lane-asks-title">The form asks</p>
            <ul>
              {asks.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <a className="button button--water" href={href(`/quote/?lane=${lane}`)}>
          Start in lane {n}
          <span className="visually-hidden">: {name}</span>
        </a>
      </div>
    </article>
  );
}

export function Lanes() {
  const { data } = useSite();
  const v = data.values;
  const pool = useRef<HTMLDivElement>(null);
  useRipples(pool);
  return (
    <section className="lanes" id="lanes" aria-labelledby="lanes-title">
      <div className="lanes-head">
        <h2 id="lanes-title" className="display lanes-heading">
          {text(v, 'lanes.title') || 'Choose your lane'}
        </h2>
        {text(v, 'lanes.intro') ? <p className="lanes-intro">{text(v, 'lanes.intro')}</p> : null}
      </div>
      <div className="pool coping-frame">
        <div className="pool-water" ref={pool}>
          <BundledPicture id="water" sizes="(min-width: 90em) 1320px, 96vw" className="pool-texture" alt="" />
          <Rope className="rope--wall" />
          {LANE_IDS.map((lane, i) => (
            <div key={lane} className="lane-wrap">
              <Lane lane={lane} />
              {i < LANE_IDS.length - 1 ? <Rope /> : null}
            </div>
          ))}
          <Rope className="rope--wall" />
        </div>
      </div>
    </section>
  );
}
