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
      <p className="contact-status" role="status">
        The contact form is not set up yet. Please use the links below.
      </p>
    );
  }

  return (
    <section className="contact-form-wrap" aria-labelledby="contact-form-title">
      <h2 className="sub-title" id="contact-form-title">
        Send a message
      </h2>
      <form className="contact-form" onSubmit={onSubmit}>
        <div className="contact-field">
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" name="name" type="text" required autoComplete="name" maxLength={100} />
        </div>
        <div className="contact-field">
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" maxLength={200} />
        </div>
        <div className="contact-field">
          <label htmlFor="cf-message">Message</label>
          <textarea id="cf-message" name="message" required minLength={10} maxLength={2000} rows={5} />
        </div>
        {/* Honeypot field, hidden from people and from the keyboard. */}
        <input className="hp-field" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </form>
      <p className="contact-status" role="status" aria-live="polite">
        {status === 'sent'
          ? 'Thanks, your message is sent.'
          : status === 'error'
            ? 'Something went wrong. Please try again or use the links below.'
            : ''}
      </p>
    </section>
  );
}
