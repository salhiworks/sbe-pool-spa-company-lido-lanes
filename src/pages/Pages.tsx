import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { flag, image, imagePairs, list, monthLabel, paragraphs, splitDescription, text } from '../site/model';
import { LANE_FALLBACK, LANE_IDS, laneNumber, laneOf, servicesByLane } from '../site/lanes';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { BeforeAfter, ClosingBand, Coping, Faq, LaneTag, PageHead, Process, ProjectMeta, ProjectTile, ServiceImage, ServiceList, priceOf } from '../components/Blocks';
import { Hero } from '../components/Hero';
import { Lanes, Rope } from '../components/Lanes';
import { telHref } from '../components/Layout';

// ---- Home -------------------------------------------------------------------

/** Water, power and permission: three plain notes beside the overflow channel's mosaic. */
function Notes() {
  const { data } = useSite();
  const v = data.values;
  const notes = list<{ title?: string; body?: string }>(v, 'home.notes').filter((n) => (n.title ?? '').trim());
  if (!notes.length) return null;
  return (
    <section className="section notes" aria-labelledby="notes-title">
      <div className="notes-side">
        <h2 id="notes-title" className="display notes-title">
          {text(v, 'home.notesTitle') || 'Water, power and permission.'}
        </h2>
        <Coping className="notes-photo">
          <BundledPicture id="svc-plant" sizes="(min-width: 64em) 30vw, 90vw" />
        </Coping>
      </div>
      <ol className="notes-list">
        {notes.map((n, i) => (
          <li key={i} className="note">
            <span className="note-tile" aria-hidden="true" />
            <h3 className="note-title">{n.title}</h3>
            {paragraphs(n.body ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length ? featured : data.projects).slice(0, 3);
  return (
    <>
      <Hero />
      {flag(v, 'lanes.show') ? <Lanes /> : <ServicesByLane headingLevel={3} title={text(v, 'lanes.title') || 'Services'} />}
      <Notes />
      {work.length ? (
        <section className="section work" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <h2 id="work-title" className="section-title">
              {text(v, 'home.workTitle') || 'Work in the water'}
            </h2>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <div className={`work-grid work-grid--${work.length}`}>
            {work.map((p, i) => (
              <ProjectTile key={p.slug} project={p} large={i === 0} sizes={i === 0 ? '(min-width: 64em) 58vw, 92vw' : '(min-width: 64em) 34vw, 92vw'} />
            ))}
          </div>
          {data.projects.length > work.length ? (
            <p className="section-more">
              <a className="link-arrow" href={href('/projects/')}>
                All projects
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      <Process />
      {data.areas.length ? (
        <section className="section areas-strip" aria-labelledby="areas-strip-title">
          <h2 id="areas-strip-title" className="eyebrow">
            {text(v, 'areas.title') || 'Where we work'}
          </h2>
          <p className="areas-strip-list">{data.areas.map((a) => a.name).join(' · ')}</p>
          <a className="link-arrow" href={href('/areas/')}>
            Service areas
          </a>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

function ServiceRow({ slug, index, headingLevel }: { slug: string; index: number; headingLevel: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug)!;
  const price = priceOf(service, data.business);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`service-row${index % 2 ? ' service-row--flip' : ''}`}>
      <Coping className="service-row-frame">
        <ServiceImage service={service} sizes="(min-width: 64em) 40vw, 92vw" className="service-row-image" />
      </Coping>
      <div className="service-row-text">
        <Heading className="display service-row-title">
          <a href={href(`/services/${service.slug}/`)}>{service.name}</a>
        </Heading>
        {service.summary ? <p className="service-row-summary">{service.summary}</p> : null}
        <dl className="spec">
          {price ? (
            <div>
              <dt>Price</dt>
              <dd>{price}</dd>
            </div>
          ) : null}
          {service.priceNote ? (
            <div>
              <dt>Quotation</dt>
              <dd>{service.priceNote}</dd>
            </div>
          ) : null}
        </dl>
        <a className="link-arrow" href={href(`/services/${service.slug}/`)}>
          About {service.name.toLowerCase()}
        </a>
      </div>
    </article>
  );
}

/** Every service, lane by lane (the services page; the home page when the lanes are switched off). */
function ServicesByLane({ headingLevel, title }: { headingLevel: 2 | 3; title?: string }) {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const groups = servicesByLane(data.services);
  let index = 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const RowHeading = headingLevel === 2 ? 3 : 3;
  return (
    <div className="lane-groups">
      {title ? (
        <div className="section-head">
          <h2 className="section-title">{title}</h2>
        </div>
      ) : null}
      {LANE_IDS.map((lane) =>
        groups[lane].length ? (
          <section key={lane} className="lane-group" aria-labelledby={`group-${lane}`}>
            <header className="lane-group-head">
              <span className="lane-group-number" aria-hidden="true">
                {laneNumber(lane)}
              </span>
              <Heading id={`group-${lane}`} className="display lane-group-title">
                <span className="lane-group-kicker">Lane {laneNumber(lane)}</span> {text(v, `lanes.${lane}.title`) || LANE_FALLBACK[lane]}
              </Heading>
              {text(v, `lanes.${lane}.line`) ? <p className="lane-group-line">{text(v, `lanes.${lane}.line`)}</p> : null}
              <a className="link-arrow" href={href(`/quote/?lane=${lane}`)}>
                Start in lane {laneNumber(lane)}
              </a>
            </header>
            {groups[lane].map((s) => (
              <ServiceRow key={s.slug} slug={s.slug} index={index++} headingLevel={RowHeading as 3} />
            ))}
          </section>
        ) : null,
      )}
      {groups.other.length ? (
        <section className="lane-group" aria-labelledby="group-other">
          <header className="lane-group-head">
            <Heading id="group-other" className="display lane-group-title">
              Also
            </Heading>
          </header>
          {groups.other.map((s) => (
            <ServiceRow key={s.slug} slug={s.slug} index={index++} headingLevel={3} />
          ))}
        </section>
      ) : null}
      {!data.services.length ? <p className="empty">Services will appear here once they are published.</p> : null}
    </div>
  );
}

export function ServicesPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow={text(data.values, 'brand.descriptor')} title="Services" intro={text(data.values, 'lanes.intro')} />
      <div className="rope-photo">
        <BundledPicture id="rope" sizes="100vw" priority className="rope-photo-image" />
      </div>
      <ServicesByLane headingLevel={2} />
      <Process />
      <ClosingBand />
    </>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 4);
  const lane = laneOf(slug);
  const sameLane = data.services.filter((s) => s.slug !== slug && laneOf(s.slug) === lane);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Services</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <LaneTag slug={service.slug} />
          <h1 id="service-title" className="display page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          <dl className="spec spec--large">
            {price ? (
              <div>
                <dt>Price</dt>
                <dd>{price}</dd>
              </div>
            ) : null}
            {service.priceNote ? (
              <div>
                <dt>Quotation</dt>
                <dd>{service.priceNote}</dd>
              </div>
            ) : null}
          </dl>
          <a className="button button--accent button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Request a quote for {service.name.toLowerCase()}
          </a>
        </div>
        <Coping className="service-hero-frame">
          <ServiceImage service={service} sizes="(min-width: 82em) 560px, (min-width: 48em) 44vw, 92vw" priority className="service-hero-image" />
        </Coping>
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="included">
              <h2 className="eyebrow">Included</h2>
              <ul>
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title" className="section-title">
              {service.name}: examples
            </h2>
          </div>
          <div className="project-grid">
            {related.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 92vw" />
            ))}
          </div>
        </section>
      ) : null}
      {sameLane.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="section-head">
            <h2 id="others-title" className="section-title">
              Also in this lane
            </h2>
          </div>
          <ServiceList services={sameLane} />
        </section>
      ) : null}
      <p className="section-more section">
        <a className="link-arrow" href={href('/services/')}>
          All services
        </a>
      </p>
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Projects ---------------------------------------------------------------

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const [filter, setFilter] = useState<string | null>(null);
  const used = data.services.filter((s) => data.projects.some((p) => p.services.some((ps) => ps.slug === s.slug)));
  const shown = filter ? data.projects.filter((p) => p.services.some((s) => s.slug === filter)) : data.projects;
  return (
    <>
      <PageHead eyebrow="Projects" title={text(data.values, 'home.workTitle') || 'Work in the water'} intro={text(data.values, 'home.workIntro')} />
      {mounted && used.length > 1 ? (
        <div className="filters" role="group" aria-label="Show projects by service">
          <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.slug} type="button" className="chip" aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'project' : 'projects'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="project-grid project-grid--page">
          {shown.map((p) => (
            <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 92vw" headingLevel={2} />
          ))}
        </div>
      ) : (
        <p className="empty">Projects will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) return summary ? <LoadingPage /> : <NotFoundPage />;
  const { pairs, others } = imagePairs(project.images);
  const cover = pairs[0]?.after ?? others[0] ?? null;
  const gallery = pairs.length ? others : others.slice(1);
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 2);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Projects</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <PageHead title={project.title} intro={project.summary ?? undefined}>
        {data.mode !== 'live' ? <p className="demo-note">Demonstration project — stock photographs, not this business's own work.</p> : null}
      </PageHead>
      {cover ? (
        <Coping className="project-cover-frame">
          <MediaPicture image={cover} sizes="(min-width: 90em) 1320px, 92vw" priority className="project-cover" />
        </Coping>
      ) : null}
      <section className="section project-body" aria-label="The project">
        <div className="prose">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="spec spec--column">
          {project.place ? (
            <div>
              <dt>Place</dt>
              <dd>{project.place}</dd>
            </div>
          ) : null}
          {month ? (
            <div>
              <dt>Completed</dt>
              <dd>{month}</dd>
            </div>
          ) : null}
          {project.services.length ? (
            <div>
              <dt>Services</dt>
              <dd>
                <ul className="plain-list">
                  {project.services.map((s) => (
                    <li key={s.slug}>
                      <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {gallery.length ? (
        <section className="section" aria-label="More photographs">
          <div className="gallery">
            {gallery.map((img, i) => (
              <MediaPicture key={i} image={img} sizes="(min-width: 64em) 44vw, 100vw" className="gallery-image" />
            ))}
          </div>
        </section>
      ) : null}
      {more.length ? (
        <section className="section" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="section-title">
              More projects
            </h2>
          </div>
          <div className="project-grid">
            {more.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 92vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead eyebrow="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About the business">
        <Coping className="about-frame">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 40vw, 92vw" className="about-image" /> : <BundledPicture id="about" sizes="(min-width: 64em) 40vw, 92vw" className="about-image" />}
        </Coping>
        <div className="prose">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section" aria-labelledby="principles-title">
          <div className="section-head">
            <h2 id="principles-title" className="section-title">
              How we work
            </h2>
          </div>
          <ul className="principles">
            {principles.map((p, i) => (
              <li key={i}>
                <span className="principle-number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{p.title}</h3>
                {p.body ? <p>{p.body}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'areas.image');
  return (
    <>
      <PageHead eyebrow="Service areas" title={text(v, 'areas.title') || 'Where we work'} intro={text(v, 'areas.intro')} />
      <Coping className="wide-frame">
        {own ? <MediaPicture image={own} sizes="(min-width: 90em) 1320px, 92vw" priority className="wide-image" /> : <BundledPicture id="areas" sizes="(min-width: 90em) 1320px, 92vw" priority className="wide-image" />}
      </Coping>
      <section className="section" aria-labelledby="area-list-title">
        <div className="section-head">
          <h2 id="area-list-title" className="section-title">
            Areas
          </h2>
        </div>
        {data.areas.length ? (
          <table className="area-table">
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Postcodes</th>
              </tr>
            </thead>
            <tbody>
              {data.areas.map((a) => (
                <tr key={a.name}>
                  <th scope="row">{a.name}</th>
                  <td>{a.postcodePrefixes.length ? a.postcodePrefixes.join(', ') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Ask us whether we work in your area.</p>
        )}
        <p className="section-more">
          <a className="link-arrow" href={href('/quote/')}>
            Not listed? Ask anyway
          </a>
        </p>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section contact-grid" aria-label="Ways to reach us">
        <div className="contact-form-card">
          <Rope className="rope--card" />
          <h2 className="display contact-card-title">Request a quote</h2>
          <p>Choose a lane — build, renew or care — and answer a few questions. It is not a booking: you decide once you have the quotation.</p>
          <a className="button button--water button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request a quote'}
          </a>
        </div>
        <dl className="spec spec--column contact-details">
          {b.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt>Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt>Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt>Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead eyebrow="404" title="Page not found" intro="The page may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-arrow" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/services/')}>
              Services
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-arrow" href={href('/projects/')}>
                Projects
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-arrow" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}
