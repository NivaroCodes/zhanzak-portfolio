'use client';

import { useState, type FormEvent } from 'react';

// Formspree form ID, for example "xabcdefg". Set NEXT_PUBLIC_FORMSPREE_ID in .env.local and in Vercel.
const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID ?? '';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot: people leave this field empty, bots tend to fill it in. Pretend it worked, send nothing.
    if (data.get('_gotcha')) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  if (!FORM_ID) {
    return (
      <section className="contact-card">
        <p className="contact-status" role="status">
          The contact form is not set up yet. Please use the links on the right.
        </p>
      </section>
    );
  }

  return (
    <section className="contact-card" aria-labelledby="contact-form-title">
      <div className="contact-card-head">
        <h2 className="contact-card-title pixel" id="contact-form-title">
          Send a message
        </h2>
        <span className="contact-card-badge pixel">Direct</span>
      </div>

      <form className="contact-form" onSubmit={onSubmit}>
        <div className="contact-row">
          <div className="contact-field">
            <label htmlFor="cf-name">Name</label>
            <input
              id="cf-name"
              name="name"
              type="text"
              placeholder="Your name"
              required
              autoComplete="name"
              maxLength={100}
            />
          </div>
          <div className="contact-field">
            <label htmlFor="cf-email">Email</label>
            <input
              id="cf-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              autoComplete="email"
              maxLength={200}
            />
          </div>
        </div>

        <div className="contact-field">
          <label htmlFor="cf-message">Message</label>
          <textarea
            id="cf-message"
            name="message"
            placeholder="Tell me about your project, role, or idea..."
            required
            minLength={10}
            maxLength={2000}
            rows={4}
          />
        </div>

        {/* Honeypot field, hidden from people and from the keyboard. */}
        <input className="hp-field" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />

        <div className="contact-actions">
          <button type="submit" className="btn btn-primary contact-submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <p
            className={`contact-status${status === 'sent' ? ' is-sent' : status === 'error' ? ' is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {status === 'sent'
              ? 'Thanks! Your message is sent.'
              : status === 'error'
                ? 'Something went wrong. Try again or use the links.'
                : ''}
          </p>
        </div>
      </form>
    </section>
  );
}
