import { useState } from 'react';
import type { FormEvent } from 'react';
import { contactServiceIds, contactServiceLabels, copy } from '../content';
import type { ContactServiceId, Language } from '../types';
import { Icon } from './Icon';

interface ContactProps {
  language: Language;
  service: ContactServiceId;
  onServiceChange: (service: ContactServiceId) => void;
}

const whatsappNumber = '201040602075';

interface WhatsAppDraft {
  url: string;
  service: ContactServiceId;
}

export function Contact({ language, service, onServiceChange }: ContactProps) {
  const [draft, setDraft] = useState<WhatsAppDraft | null>(null);
  const whatsappUrl = draft?.service === service ? draft.url : null;
  const t = copy[language];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const company = String(data.get('company') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const text = [
      t.whatsappIntro,
      '',
      `${t.name}: ${name}`,
      `${t.email}: ${email}`,
      ...(company ? [`${t.company}: ${company}`] : []),
      `${t.service}: ${contactServiceLabels[service][language]}`,
      '',
      `${t.message}:`,
      message,
    ].join('\n');
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    setDraft({ url, service });
    window.open(url, '_blank', 'noopener,noreferrer');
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
          <form
            className="contact-form"
            onSubmit={handleSubmit}
            onChange={() => setDraft(null)}
          >
            <div className="form-heading">
              <span dir="ltr">YOUR NEXT CHAPTER.</span>
              <Icon />
            </div>
            <fieldset>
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
                  {contactServiceIds.map((id) => (
                    <button
                      type="button"
                      key={id}
                      className={service === id ? 'selected' : ''}
                      onClick={() => {
                        setDraft(null);
                        onServiceChange(id);
                      }}
                      aria-pressed={service === id}
                    >
                      {service === id && <Icon name="check" />}
                      {contactServiceLabels[id][language]}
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
              <button
                className="button button-purple submit-button"
                type="submit"
              >
                {t.submit}
                <Icon />
              </button>
            </fieldset>
            {whatsappUrl && (
              <div className="whatsapp-ready">
                <p role="status">{t.whatsappReady}</p>
                <a
                  className="text-link"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.openWhatsApp}
                  <Icon />
                </a>
              </div>
            )}
            <p className="form-consent">{t.consent}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
