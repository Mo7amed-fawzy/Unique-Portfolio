import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { categoryLabels, copy } from '../content';
import type { Language, ServiceId } from '../types';
import { Icon } from './Icon';

interface ContactProps {
  language: Language;
  service: ServiceId;
  onServiceChange: (service: ServiceId) => void;
}

type Submission =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; unavailable: boolean }
  | { status: 'success'; reference: string };

export function Contact({ language, service, onServiceChange }: ContactProps) {
  const [submission, setSubmission] = useState<Submission>({ status: 'idle' });
  const requestId = useRef<string | null>(null);
  const previousPayload = useRef('');
  const t = copy[language];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submission.status === 'pending') return;
    const data = new FormData(event.currentTarget);
    const payload = JSON.stringify({
      name: data.get('name'),
      email: data.get('email'),
      company: data.get('company'),
      service,
      message: data.get('message'),
      website: data.get('website'),
      consent: true,
    });
    if (payload !== previousPayload.current || !requestId.current)
      requestId.current = crypto.randomUUID();
    previousPayload.current = payload;
    setSubmission({ status: 'pending' });
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': requestId.current,
        },
        body: payload,
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        setSubmission({
          status: 'error',
          unavailable: response.status >= 500 || response.status === 404,
        });
        return;
      }
      const result: unknown = await response.json();
      if (
        !result ||
        typeof result !== 'object' ||
        !('reference' in result) ||
        typeof result.reference !== 'string'
      )
        throw new Error('Unconfirmed submission');
      setSubmission({ status: 'success', reference: result.reference });
    } catch {
      setSubmission({ status: 'error', unavailable: false });
    }
  }

  return (
    <section
      className="contact-section"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="container contact-grid">
        <div className="contact-copy">
          <p className="section-kicker">{t.contactKicker}</p>
          <h2 id="contact-heading">
            {t.contactHeading}
            <br />
            <span>{t.contactAccent}</span>
            <Icon name="star" />
          </h2>
          <p>{t.contactBody}</p>
          <div className="contact-brand-art" aria-hidden="true">
            <img src="/assets/symbol.webp" alt="" width="230" height="191" />
            <span dir="ltr">
              GREAT THINGS
              <br />
              START WITH
              <br />
              <em>A CONVERSATION.</em>
            </span>
          </div>
        </div>
        <div className="contact-form-wrap">
          {submission.status === 'success' ? (
            <div className="contact-success" role="status">
              <span className="success-icon">
                <Icon name="check" />
              </span>
              <p className="section-kicker">LET’S MAKE IT UNIQUE.</p>
              <h3>{t.successTitle}</h3>
              <p>{t.successBody}</p>
              <div className="reference">
                {t.reference}
                <strong dir="ltr">{submission.reference}</strong>
              </div>
              <button
                className="button button-purple"
                onClick={() => {
                  requestId.current = null;
                  previousPayload.current = '';
                  setSubmission({ status: 'idle' });
                }}
              >
                {t.sendAnother}
                <Icon />
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-heading">
                <span dir="ltr">YOUR NEXT CHAPTER.</span>
                <Icon />
              </div>
              <fieldset disabled={submission.status === 'pending'}>
                <div className="form-row">
                  <label>
                    {t.name}
                    <span aria-hidden="true"> *</span>
                    <input
                      autoComplete="name"
                      name="name"
                      placeholder={t.namePlaceholder}
                      required
                      minLength={2}
                      maxLength={120}
                    />
                  </label>
                  <label>
                    {t.email}
                    <span aria-hidden="true"> *</span>
                    <input
                      type="email"
                      autoComplete="email"
                      name="email"
                      dir="ltr"
                      placeholder={t.emailPlaceholder}
                      required
                      maxLength={254}
                    />
                  </label>
                </div>
                <label>
                  {t.company}
                  <input
                    name="company"
                    autoComplete="organization"
                    placeholder={t.companyPlaceholder}
                    maxLength={160}
                  />
                </label>
                <div className="service-field">
                  <span id="service-label">{t.service}</span>
                  <div
                    className="form-services"
                    role="group"
                    aria-labelledby="service-label"
                  >
                    {(['branding', 'social', 'motion'] as const).map((id) => (
                      <button
                        type="button"
                        key={id}
                        className={service === id ? 'selected' : ''}
                        onClick={() => onServiceChange(id)}
                        aria-pressed={service === id}
                      >
                        {service === id && <Icon name="check" />}
                        {categoryLabels[id][language]}
                      </button>
                    ))}
                  </div>
                </div>
                <label>
                  {t.message}
                  <span aria-hidden="true"> *</span>
                  <textarea
                    name="message"
                    placeholder={t.messagePlaceholder}
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={3}
                  />
                </label>
                <div className="honey-field" aria-hidden="true">
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <button
                  className="button button-purple submit-button"
                  type="submit"
                >
                  {submission.status === 'pending' ? t.submitting : t.submit}
                  {submission.status === 'pending' ? (
                    <span className="spinner" />
                  ) : (
                    <Icon />
                  )}
                </button>
              </fieldset>
              {submission.status === 'error' && (
                <p role="alert" className="form-error">
                  {submission.unavailable ? t.unavailable : t.formError}
                </p>
              )}
              <p className="form-consent">{t.consent}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
