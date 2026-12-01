import { useMounted, useSite } from '../site/context';
import { text } from '../site/model';
import { Coping, Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { BundledPicture } from '../components/Picture';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead
        eyebrow={text(data.values, 'home.primaryCta') || 'Request a quote'}
        title="Tell us about the water"
        intro="Choose your lane — build, renew or care — and answer the few questions that belong to it. About four minutes; rough answers are fine. We see the site before any price."
      />
      <div className="quote-layout">
        <aside className="quote-aside" aria-label="About requesting a quote">
          <section>
            <h2 className="aside-title">A request, not a booking</h2>
            <p>Sending this form asks for a quotation. Nothing is booked, and you are not agreeing to any work or price.</p>
          </section>
          <section>
            <h2 className="aside-title">What happens next</h2>
            <ol className="next-steps">
              <li>We reply to arrange a survey, an inspection or a first visit — or ask for a few photos first, by email.</li>
              <li>You receive a written quotation: what will be done, with what, and which parts are an electrician’s or a builder’s.</li>
              <li>You decide. Nothing is ordered or booked unless you accept it.</li>
            </ol>
          </section>
          <section className="aside-photo-block">
            <Coping className="coping-frame--thin">
              <BundledPicture id="rope" sizes="(min-width: 64em) 320px, 92vw" className="aside-photo" />
            </Coping>
            <h2 className="aside-title">Something wrong right now?</h2>
            <p>If equipment trips the electrics, sparks or smells of burning, keep everyone out of the water and call a qualified electrician; if someone is hurt, call 999. This form is not an emergency line.</p>
          </section>
          {b.phone || b.email ? (
            <section>
              <h2 className="aside-title">Rather talk?</h2>
              <ul className="plain-list contact-alt">
                {b.phone ? (
                  <li>
                    <a href={telHref(b.phone)}>{b.phone}</a>
                  </li>
                ) : null}
                {b.email ? (
                  <li>
                    <a href={`mailto:${b.email}`}>{b.email}</a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}
        </aside>
        <div className="quote-main">
          {mounted && env.engine ? (
            <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
          ) : (
            <div className="quote-card" aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for a quotation by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
