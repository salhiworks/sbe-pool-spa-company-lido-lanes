// The request form: the engine's headless form controller (…/form) through its
// React bindings (…/react), laid out as one length of the pool in five short
// steps — your lane, then the questions that belong to it (your plans, the
// pool now, or the care), where and when, you, check. The lane is how the
// visitor finds the right service: Build, Renew or Care (src/site/lanes.ts);
// the engine only ever sees the service, and each service carries its own
// questions. The controller owns every rule — validation, the request key,
// retries, a changed form, a paused business, the receipt; this file only
// arranges the fields and the copy.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import type { ContactMethod, FormQuestion, ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { text } from '../site/model';
import { isLane, LANE_FALLBACK, LANE_IDS, laneNumber, laneOf, type LaneId } from '../site/lanes';
import { telHref } from '../components/Layout';

type LaneChoice = LaneId | 'other';
/** The second step is named for the lane: what a new pool, a renovation or care needs to know. */
const DETAILS_LABEL: Record<LaneChoice, string> = { build: 'Your plans', renew: 'The pool now', care: 'The care', other: 'The details' };
export const STEP_LABELS = (lane: LaneChoice | null) => ['Your lane', lane ? DETAILS_LABEL[lane] : 'The details', 'Where and when', 'Your details', 'Check and send'] as const;
export const STEPS = STEP_LABELS(null);
/** Questions about timing go with "where and when" (step 3); every other question belongs to the lane's own step (step 2). */
const WHEN_KEYS = new Set(['swim_by', 'work_when', 'care_start']);
const LAST = STEPS.length - 1;
/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The service',
  'location.area': 'Town or area',
  'location.postcode': 'Postcode',
  'location.address': 'Address',
  description: 'Anything else we should know?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the form says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the security check above, then send your request again.',
  challengeFailed: 'The security check did not go through, so nothing was sent. Please complete it again, then send your request.',
  challengeUnavailable: 'The security check is not available at the moment, so nothing was sent. Please try again in a few minutes, or call or email us.',
} as const;

type Bound = ReturnType<typeof bindField>;

/**
 * One length of the pool: the five steps as marks along a lane line that
 * ends in a T at the far wall; the done steps can be revisited.
 */
function Length({ labels, step, go }: { labels: readonly string[]; step: number; go?: (n: number) => void }) {
  return (
    <ol className="steps" aria-label="Steps" style={{ ['--progress' as string]: `${(step / (labels.length - 1)) * 100}%` }}>
      {labels.map((label, i) => (
        <li key={i} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={go && i === step ? 'step' : undefined}>
          {go && i < step ? (
            <button type="button" className="steps-back" onClick={() => go(i)}>
              <span className="steps-no">{i + 1}</span> <span className="steps-label">{label}</span>
              <span className="visually-hidden"> (done — change)</span>
            </button>
          ) : (
            <span className="steps-item">
              <span className="steps-no">{i + 1}</span> <span className="steps-label">{label}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** A lane to choose: its number on the wall, its name and its line. */
function LaneCard({ lane, name, line, checked, onChange, id }: { lane: LaneChoice; name: string; line: string; checked: boolean; onChange: () => void; id?: string }) {
  return (
    <label className={`choice lane-choice lane-choice--${lane}`}>
      <input id={id} type="radio" name="lane" checked={checked} onChange={onChange} />
      <span className="lane-choice-body">
        <span className="lane-choice-number" aria-hidden="true">
          {lane === 'other' ? '+' : laneNumber(lane)}
        </span>
        <span>
          <span className="choice-title">{lane === 'other' ? name : `Lane ${laneNumber(lane)} · ${name}`}</span>
          {line ? <span className="choice-help">{line}</span> : null}
        </span>
      </span>
    </label>
  );
}

/**
 * The form's first step, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`quote-skeleton ${className}`.trim()} aria-hidden="true">
      <Length labels={STEPS} step={0} />
      <p className="quote-step-title">{STEPS[0]}</p>
      <div className="field">
        <p className="field-label">What do you need?</p>
        <div className="choices choices--lanes">
          {LANE_IDS.map((lane) => (
            <div key={lane} className={`choice lane-choice lane-choice--${lane}`}>
              <span className="lane-choice-body">
                <span className="lane-choice-number">{laneNumber(lane)}</span>
                <span>
                  <span className="choice-title">
                    Lane {laneNumber(lane)} · {text(data.values, `lanes.${lane}.title`) || LANE_FALLBACK[lane]}
                  </span>
                  <span className="choice-help">{text(data.values, `lanes.${lane}.line`)}</span>
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="quote-nav">
        <span />
        <span className="button button--accent button--large">Continue</span>
      </div>
    </div>
  );
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, children }: { b: Bound; legend: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      <div className="choices">{children}</div>
    </fieldset>
  );
}

function Choice({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="choice">
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Choice id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Choice>
          <Choice type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Choice>
        </Group>
      );
    case 'number': {
      const unit = q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className="input-unit">
            <input {...b.inputProps} className="input input--short" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={5} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Field b={area} label="Area or town">
            <input {...area.inputProps} className="input" type="text" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
          </Field>
          <Field b={postcode} label="Postcode" optional>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
          </Field>
        </Group>
      );
    }
    default:
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
  }
}

function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial'): string {
  if (draft === null || draft === undefined || draft === '') return '—';
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? '—';
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : '—';
  if (q.kind === 'yesNo') return draft === true ? 'Yes' : draft === false ? 'No' : '—';
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || '—';
  }
  if (q.kind === 'number' && q.config.unit === 'area') return `${String(draft)} ${units === 'imperial' ? 'sq ft' : 'm²'}`;
  if (q.kind === 'number' && q.config.unit === 'length') return `${String(draft)} ${units === 'imperial' ? 'ft' : 'm'}`;
  return String(draft).trim() || '—';
}

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const query = useRef(new URLSearchParams(location.search)).current;
  const initialService = query.get('service');
  const initialLane = query.get('lane');
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  const [lane, setLane] = useState<LaneChoice | null>(() => (initialService ? (laneOf(initialService) ?? 'other') : isLane(initialLane) ? initialLane : null));
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;
  const v = data.values;
  const laneOfService = (slug: string): LaneChoice => laneOf(slug) ?? 'other';
  const inLane = (choice: LaneChoice | null) => (f && choice ? f.services.filter((s) => laneOfService(s.slug) === choice) : []);
  const lanesOffered: LaneChoice[] = f ? [...LANE_IDS.filter((l) => inLane(l).length), ...(inLane('other').length ? (['other'] as const) : [])] : [];
  const labels = STEP_LABELS(lane);
  const laneName = (l: LaneChoice) => (l === 'other' ? 'Something else' : text(v, `lanes.${l}.title`) || LANE_FALLBACK[l]);
  const laneLine = (l: LaneChoice) => (l === 'other' ? 'Another service we offer.' : text(v, `lanes.${l}.line`));

  // A service chosen elsewhere (a link, a changed form) puts the visitor in its lane.
  useEffect(() => {
    if (state.service && laneOfService(state.service) !== lane) setLane(laneOfService(state.service));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.service]);

  const chooseLane = (next: LaneChoice) => {
    setLane(next);
    const options = inLane(next);
    if (state.service && laneOfService(state.service) === next) return;
    // A lane with one service needs no second choice; otherwise the visitor picks one.
    form.selectService(options.length === 1 ? options[0]!.slug : '');
  };

  const stepFields = (n: number): string[] => {
    if (!f) return [];
    const keys = (pick: (key: string) => boolean) => (service?.questions ?? []).filter((q) => pick(q.key)).map((q) => `answers.${q.key}`);
    if (n === 0) return ['service'];
    if (n === 1) return keys((k) => !WHEN_KEYS.has(k));
    if (n === 2) return [...keys((k) => WHEN_KEYS.has(k)), ...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`), ...(f.description !== 'hidden' ? ['description'] : [])];
    if (n === 3) return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const stepOf = (field: string): number | null => {
    for (let n = 0; n < LAST; n++) if (stepFields(n).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    return null;
  };
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): go to its step first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = stepOf(target);
    if (n !== null && n !== step) {
      pendingFocus.current = target;
      setStep(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    moved.current = false;
  }, [step]);

  // The summary of a step's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setStep(n);
  };
  const next = () => {
    const fields = stepFields(step);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    go(step + 1);
  };

  const contactBlock = (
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
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="quote-card" aria-busy="true">
        <InquiryAnnouncer state={state} />
        <QuoteSkeleton />
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">The form could not be loaded</h2>
        <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
        {contactBlock}
        <button type="button" className="button button--accent" onClick={() => void form.load()}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">Online requests are paused</h2>
        <p>We are not taking requests through the website right now. Please call or email instead:</p>
        {contactBlock}
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    const visit = lane === 'build' ? 'to arrange a survey of the site' : lane === 'renew' ? 'to arrange an inspection' : lane === 'care' ? 'to arrange a first visit' : 'with any questions';
    return (
      <div className="quote-card receipt" id={fieldDomId('receipt')} tabIndex={-1}>
        <InquiryAnnouncer state={state} />
        <Length labels={labels} step={LAST + 1} />
        <p className="eyebrow">{demo ? 'Demo request recorded' : 'Request received'}</p>
        <h2 className="quote-card-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — we have your request.'}</h2>
        {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
        <dl className="spec spec--column">
          <div>
            <dt>Reference</dt>
            <dd className="receipt-reference">{state.receipt.reference}</dd>
          </div>
          <div>
            <dt>Received</dt>
            <dd>{received}</dd>
          </div>
          {service ? (
            <div>
              <dt>Service</dt>
              <dd>{service.name}</dd>
            </div>
          ) : null}
        </dl>
        <h3>What happens next</h3>
        <ol className="next-steps">
          <li>
            We read your request and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''}, usually {visit}.
          </li>
          <li>You receive a written quotation: what will be done, with what and by whom.</li>
          <li>Nothing is booked unless you accept the quotation.</li>
        </ol>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            form.reset();
            setLane(null);
            go(0);
          }}
        >
          Start another request
        </button>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', data.areas.length > 0);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notes = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  const serviceField = bindField(form, state, 'service');
  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a
              href={`#${fieldDomId(k)}`}
              onClick={(e) => {
                e.preventDefault();
                focusField(k);
              }}
            >
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const services = data.services;
  const laneServices = inLane(lane);
  const detailQuestions = service?.questions.filter((q) => !WHEN_KEYS.has(q.key)) ?? [];
  const whenQuestions = service?.questions.filter((q) => WHEN_KEYS.has(q.key)) ?? [];
  const reviewRow = (q: FormQuestion) => (
    <div key={q.key}>
      <dt>{q.label}</dt>
      <dd>{display(q, values.answers[q.key], units)}</dd>
    </div>
  );
  const change = (n: number, what: string) => (
    <dd className="review-change">
      <button type="button" className="link-button" onClick={() => go(n)}>
        Change<span className="visually-hidden"> {what}</span>
      </button>
    </dd>
  );
  // Before a lane is chosen the error links to the first lane; afterwards, to the first service.
  const serviceTarget = lane && laneServices.length > 1 ? 'services' : 'lanes';
  return (
    <form
      className="quote-card quote-form"
      data-lane={lane ?? undefined}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < LAST) next();
        else void form.submit();
      }}
    >
      <InquiryAnnouncer state={state} />
      <Length labels={labels} step={step} go={go} />
      <h2 className="quote-step-title" ref={headingRef} tabIndex={-1}>
        <span className="visually-hidden">
          Step {step + 1} of {labels.length}:{' '}
        </span>
        {labels[step]}
      </h2>
      {state.urgent && f.urgentNotice ? (
        <div className="notice notice--urgent" role="note">
          <p>{f.urgentNotice}</p>
          {b.phone ? (
            <p>
              <a href={telHref(b.phone)}>Call {b.phone}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {state.status === 'review' ? (
        <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
          <p>
            <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
          </p>
          <ul>
            {state.changes.map((c, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    const n = stepOf(c.field);
                    if (n !== null) go(n);
                  }}
                >
                  {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                </button>{' '}
                — {c.kind === 'service_unavailable' ? 'this service is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
              </li>
            ))}
          </ul>
          <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
            I’ve checked them
          </button>
        </div>
      ) : null}
      {errorSummary}

      <div className="quote-step" hidden={step !== 0}>
        <fieldset className={`field${serviceField.error && serviceTarget === 'lanes' ? ' field--error' : ''}`}>
          <legend className="field-label">What do you need?</legend>
          {serviceField.error && serviceTarget === 'lanes' ? (
            <p className="field-error" id={serviceField.errorId}>
              <span className="visually-hidden">Error: </span>
              {serviceField.error}
            </p>
          ) : null}
          <div className="choices choices--lanes">
            {lanesOffered.map((l, i) => (
              <LaneCard key={l} lane={l} name={laneName(l)} line={laneLine(l)} checked={lane === l} onChange={() => chooseLane(l)} id={i === 0 && serviceTarget === 'lanes' ? fieldDomId('service') : undefined} />
            ))}
          </div>
        </fieldset>
        {lane && laneServices.length > 1 ? (
          <Group b={serviceField} legend={lane === 'other' ? 'Which service?' : `Which service in lane ${laneNumber(lane as LaneId)}?`}>
            {laneServices.map((s, i) => {
              const summary = services.find((x) => x.slug === s.slug)?.summary;
              return (
                <label key={s.slug} className="choice choice--card">
                  <input id={i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                  <span>
                    <span className="choice-title">{s.name}</span>
                    {summary ? <span className="choice-help">{summary}</span> : null}
                  </span>
                </label>
              );
            })}
          </Group>
        ) : null}
        {lane && laneServices.length === 1 && service ? <p className="quote-step-note">In this lane: {service.name}.</p> : null}
      </div>

      <div className="quote-step" hidden={step !== 1}>
        {detailQuestions.length ? (
          detailQuestions.map((q) => <Question key={q.key} q={q} state={state} form={form} units={units} />)
        ) : (
          <p className="quote-step-empty">Nothing more to ask about {service ? service.name.toLowerCase() : 'this service'} — continue to where and when.</p>
        )}
      </div>

      <div className="quote-step" hidden={step !== 2}>
        {whenQuestions.map((q) => (
          <Question key={q.key} q={q} state={state} form={form} units={units} />
        ))}
        {f.location.area !== 'hidden' ? (
          <Field b={area} label="Town or area" optional={f.location.area !== 'required'} help={data.areas.length ? `For example ${data.areas.slice(0, 3).map((a) => a.name).join(', ')}. No street address yet — we ask for it when we arrange a visit.` : null}>
            <input {...area.inputProps} className="input" type="text" autoComplete="address-level2" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
            {data.areas.length ? (
              <datalist id="area-suggestions">
                {data.areas.map((a) => (
                  <option key={a.name} value={a.name} />
                ))}
              </datalist>
            ) : null}
          </Field>
        ) : null}
        {f.location.postcode !== 'hidden' ? (
          <Field b={postcode} label="Postcode" optional={f.location.postcode !== 'required'}>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="postal-code" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
          </Field>
        ) : null}
        {f.location.address !== 'hidden' ? (
          <Field b={address} label="Address" optional={f.location.address !== 'required'}>
            <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
          </Field>
        ) : null}
        {f.description !== 'hidden' ? (
          <Field b={notes} label="Anything else we should know?" optional={f.description !== 'required'} help="The garden, the building, a date to work to, anything unusual. Please don’t include bank or card details, gate or alarm codes, or when the house is empty.">
            <textarea {...notes.inputProps} className="input" rows={5} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
          </Field>
        ) : null}
      </div>

      <div className="quote-step" hidden={step !== 3}>
        <Field b={name} label="Your name">
          <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
        </Field>
        {state.errors['contact.emailOrPhone'] ? (
          <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
            {state.errors['contact.emailOrPhone']}
          </p>
        ) : null}
        <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
          <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
        </Field>
        <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
          <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
        </Field>
        {f.contact.preferred.length > 1 ? (
          <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional>
            {f.contact.preferred.map((m, i) => (
              <Choice key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                {METHOD_LABEL[m]}
              </Choice>
            ))}
          </Group>
        ) : null}
        {f.consent ? (
          <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
            {state.errors.consent ? (
              <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                {state.errors.consent}
              </p>
            ) : null}
            <label className="choice">
              <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
              <span>
                {f.consent.text}
                {f.consent.privacyPolicyUrl ? (
                  <>
                    {' '}
                    <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                  </>
                ) : null}
              </span>
            </label>
          </div>
        ) : null}
        <div className="hp" aria-hidden="true">
          <label>
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="quote-step" hidden={step !== LAST}>
        <dl className="review">
          <div className="review-group">
            <dt>Lane</dt>
            <dd>{lane ? (lane === 'other' ? laneName(lane) : `Lane ${laneNumber(lane)} · ${laneName(lane)}`) : '—'}</dd>
            {change(0, 'the lane and the service')}
          </div>
          <div>
            <dt>Service</dt>
            <dd>{service?.name ?? '—'}</dd>
          </div>
          {detailQuestions.length ? (
            <div className="review-group">
              <dt>{labels[1]}</dt>
              <dd />
              {change(1, labels[1].toLowerCase())}
            </div>
          ) : null}
          {detailQuestions.map(reviewRow)}
          <div className="review-group">
            <dt>Where</dt>
            <dd>{[values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—'}</dd>
            {change(2, 'where and when')}
          </div>
          {whenQuestions.map(reviewRow)}
          {f.description !== 'hidden' ? (
            <div>
              <dt>Notes</dt>
              <dd className="review-long">{values.description.trim() || '—'}</dd>
            </div>
          ) : null}
          <div className="review-group">
            <dt>Your details</dt>
            <dd>{[values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') || '—'}</dd>
            {values.contact.preferred ? <dd>Reply by {METHOD_LABEL[values.contact.preferred].toLowerCase()}</dd> : null}
            {change(3, 'your details')}
          </div>
        </dl>
        <div className="quote-terms">
          <p>
            <strong>This asks for a quotation — it is not a booking.</strong> You are not agreeing to any work or price. We reply with questions or to arrange a visit, then send a written quotation; nothing is ordered or booked unless you accept it.
          </p>
          {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
          {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
        </div>
        {step === LAST ? <Turnstile turnstile={turnstile} className="quote-check" unavailableText="The security check could not load. Please reload the page, or call or email us." /> : null}
        {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
          <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
            <p>
              <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
            </p>
          </div>
        ) : state.submitError ? (
          <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
            {state.retrySafe ? (
              <p>We could not confirm that your request arrived. Check your connection and send again — it will not be sent twice.</p>
            ) : state.submitError.code === 'RATE_LIMITED' ? (
              <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
            ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
              <p>{CHECK_SAYS.challengeRequired}</p>
            ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
              <p>{CHECK_SAYS.challengeFailed}</p>
            ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
              <p>{CHECK_SAYS.challengeUnavailable}</p>
            ) : (
              <p>Your request could not be sent. Please try again, or call or email us.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="quote-nav">
        {step > 0 ? (
          <button type="button" className="button button--quiet" onClick={() => go(step - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="button button--accent button--large" disabled={state.status === 'submitting'}>
          {step < LAST ? 'Continue' : state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send request'}
        </button>
      </div>
    </form>
  );
}
