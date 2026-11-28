import { LocalTime } from './LocalTime';
import { SocialIcon } from './SocialIcon';
import { profile, socials } from '../lib/content';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <nav aria-label="Social">
          <ul className="footer-social">
            {socials.map((social) => (
              <li key={social.key}>
                <a
                  className="footer-social-link"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${social.label} profile`}
                >
                  <SocialIcon name={social.key} size={24} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        © {new Date().getFullYear()} {profile.name}. Built with Next.js and GSAP
        <LocalTime />
      </div>
    </footer>
  );
}
