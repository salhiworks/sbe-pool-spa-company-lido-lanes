import { useHref, useSite } from '../site/context';
import { image, text } from '../site/model';
import { PHOTOS } from '../site/photos.generated';
import { LANE_FALLBACK, LANE_IDS, laneNumber } from '../site/lanes';
import { MediaPicture } from './Picture';

/** "Pools built, renewed and *kept.*" → the asterisked words set in the water colour, on a drawn waterline. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

const SIZES_WIDE = '(min-width: 90em) 1360px, 94vw';

/** The bundled photograph: the pool from above, turned to run along the page (upright on phones). */
function BundledHero() {
  const { env } = useSite();
  const wide = PHOTOS['hero-pool'];
  const tall = PHOTOS['hero-pool-tall'];
  const set = (id: string, widths: readonly number[], ext: string) => widths.map((w) => `${env.base}photos/${id}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className="basin-picture">
      <source media="(max-width: 47.99em)" type="image/avif" srcSet={set('hero-pool-tall', tall.widths, 'avif')} sizes="92vw" />
      <source media="(max-width: 47.99em)" type="image/webp" srcSet={set('hero-pool-tall', tall.widths, 'webp')} sizes="92vw" />
      <source type="image/avif" srcSet={set('hero-pool', wide.widths, 'avif')} sizes={SIZES_WIDE} />
      <source type="image/webp" srcSet={set('hero-pool', wide.widths, 'webp')} sizes={SIZES_WIDE} />
      <img src={`${env.base}photos/hero-pool-1024.webp`} alt={wide.alt} width={wide.width} height={wide.height} fetchPriority="high" decoding="async" />
    </picture>
  );
}

/**
 * The basin: the headline painted on the deck above a photograph framed in
 * jointed coping stone, a band of waterline mosaic inside its top edge, and
 * three starting blocks below — one per lane.
 */
export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const secondary = text(v, 'home.secondaryLabel');
  const secondaryLink = text(v, 'home.secondaryLink');
  const showLanes = v['lanes.show'] === true;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-deck">
        <div className="hero-title-block">
          {text(v, 'home.eyebrow') ? <p className="eyebrow hero-eyebrow">{text(v, 'home.eyebrow')}</p> : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline')} />
          </h1>
        </div>
        <div className="hero-side">
          {text(v, 'home.intro') ? <p className="hero-intro">{text(v, 'home.intro')}</p> : null}
          <div className="hero-actions">
            <a className="button button--accent button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Request a quote'}
            </a>
            {secondary && secondaryLink ? (
              <a className="link-arrow" href={secondaryLink.startsWith('#') ? secondaryLink : href(secondaryLink)}>
                {secondary}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <figure className="basin">
        <div className="coping-frame basin-frame">
          <div className="basin-water">
            {own ? <MediaPicture image={own} sizes={SIZES_WIDE} priority className="basin-picture" /> : <BundledHero />}
            <span className="basin-light" aria-hidden="true" />
          </div>
        </div>
        {!own ? <figcaption className="basin-caption">Demonstration photograph · a garden pool from above</figcaption> : null}
      </figure>
      {showLanes ? (
        <nav className="blocks" aria-label="The three lanes">
          <ol>
            {LANE_IDS.map((lane) => (
              <li key={lane}>
                <a href={`#lane-${lane}`} className="block">
                  <span className="block-number" aria-hidden="true">
                    {laneNumber(lane)}
                  </span>
                  <span className="block-name">
                    <span className="visually-hidden">Lane {laneNumber(lane)}: </span>
                    {text(v, `lanes.${lane}.title`) || LANE_FALLBACK[lane]}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </section>
  );
}
