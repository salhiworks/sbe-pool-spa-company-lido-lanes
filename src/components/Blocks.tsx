import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, imagePairs, list, monthLabel, paragraphs, text } from '../site/model';
import { LANE_FALLBACK, laneNumber, laneOf } from '../site/lanes';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';
import { Rope } from './Lanes';

/** The bundled photograph for each of the seven default services (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'outdoor-pools': 'svc-outdoor',
  'indoor-pools': 'svc-indoor',
  'hot-tubs-and-swim-spas': 'svc-spa',
  'pool-renovation': 'svc-renovation',
  'plant-room-and-equipment': 'svc-plant',
  'pool-care': 'svc-care',
  'hot-tub-care': 'svc-spa-care',
};

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £450", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** "Lane 2 · Renew" for a service in a lane, else null. */
export function LaneTag({ slug }: { slug: string }) {
  const { data } = useSite();
  const lane = laneOf(slug);
  if (!lane) return null;
  return (
    <p className="lane-tag">
      <span className="lane-tag-number" aria-hidden="true">
        {laneNumber(lane)}
      </span>
      Lane {laneNumber(lane)} · {text(data.values, `lanes.${lane}.title`) || LANE_FALLBACK[lane]}
    </p>
  );
}

/** A photograph set in jointed coping stone. */
export function Coping({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`coping-frame ${className}`.trim()}>{children}</div>;
}

/** Services as a list of short cards (the service page's "also in this lane", the 404). */
export function ServiceList({ services }: { services: Service[] }) {
  const href = useHref();
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  return (
    <ul className="service-list">
      {services.map((s) => (
        <li key={s.slug}>
          <a href={href(`/services/${s.slug}/`)} className="service-card">
            <Coping className="coping-frame--thin">
              <ServiceImage service={s} sizes="(min-width: 64em) 300px, (min-width: 40em) 44vw, 90vw" className="service-card-image" />
            </Coping>
            <span className="service-card-name">{s.name}</span>
            {s.summary ? <span className="service-card-summary">{s.summary}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ProjectMeta({ project }: { project: ProjectSummary }) {
  const { data } = useSite();
  const month = monthLabel(project.completedMonth, data.business.locale);
  const parts = [project.place, month].filter(Boolean);
  return parts.length ? <p className="meta">{parts.join(' · ')}</p> : null;
}

export function ProjectTile({ project, sizes, large = false, headingLevel = 3 }: { project: ProjectSummary; sizes: string; large?: boolean; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`project-tile${large ? ' project-tile--large' : ''}`}>
      <a href={href(`/projects/${project.slug}/`)} className="project-tile-link">
        <Coping className="project-tile-frame">
          <div className="project-tile-image">{cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}</div>
        </Coping>
        <span className="project-tile-tags" aria-hidden="true">
          {hasPair ? <span className="tag">Before / after</span> : null}
          {data.mode !== 'live' ? <span className="tag tag--quiet">Demonstration</span> : null}
        </span>
        <Heading className="project-tile-title">{project.title}</Heading>
      </a>
      <ProjectMeta project={project} />
      {project.services.length ? <p className="project-tile-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and
 * screen reader friendly). Only for a genuine pair the owner uploads.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** How a request works: one length of the pool, the steps as turns along a lane line that ends in a T. */
export function Process() {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head">
        <h2 id="process-title" className="section-title">
          {text(data.values, 'process.title') || 'From a request to a quotation'}
        </h2>
      </div>
      <ol className="length" style={{ ['--steps' as string]: steps.length }}>
        {steps.map((s, i) => (
          <li key={i} className="length-step">
            <span className="length-mark" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3>{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>{q.question}</summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

/** The closing band: deep water under a lane rope. */
export function ClosingBand({ title, body, service }: { title?: string; body?: string; service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = title ?? text(data.values, 'home.closingTitle');
  const text_ = body ?? text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <Rope className="rope--closing" />
      <div className="closing-inner">
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us about the water.'}
        </h2>
        <div className="closing-side">
          {text_ ? <p>{text_}</p> : null}
          <a className="button button--water button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request a quote'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
