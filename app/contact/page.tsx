import type { Metadata } from 'next';
import { ContactForm } from '../../components/ContactForm';
import { SocialIcon } from '../../components/SocialIcon';
import { profile, socials } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Contact — Zhanzak Muhammed',
};

export default function ContactPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Contact</h1>
      <div className="contact-layout">
        <ContactForm />
        <aside className="contact-aside" aria-label="Social links">
          <h2 className="contact-aside-title pixel">Elsewhere</h2>
          <ul className="social-grid social-grid--compact">
            {socials.map((social, i) => (
              <li key={social.key}>
                <a
                  className={i === 0 ? 'btn btn-primary social-btn' : 'btn social-btn'}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <SocialIcon name={social.key} />
                  <span className="social-text">
                    <span className="social-label">{social.label}</span>
                    <span className="social-handle">{social.handle}</span>
                  </span>
                </a>
              </li>
            ))}
            {profile.email ? (
              <li>
                <a className="btn social-btn" href={`mailto:${profile.email}`}>
                  <SocialIcon name="email" />
                  <span className="social-text">
                    <span className="social-label">Email</span>
                    <span className="social-handle">{profile.email}</span>
                  </span>
                </a>
              </li>
            ) : null}
          </ul>
        </aside>
      </div>
    </div>
  );
}
