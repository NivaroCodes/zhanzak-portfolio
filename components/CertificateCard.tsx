'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import type { Certificate } from '../lib/content';
import { SetIcon } from '../lib/pixelIcon';
import { Badge } from './Badge';
import { TiltCard } from './TiltCard';

const MAX_TILT = 4; // degrees
const FOCUSABLE = 'button, a[href]';

// A certificate card with artwork and a Details dialog.
// The artwork is decorative: the text beside it names the certificate.
export function CertificateCard({ certificate }: { certificate: Certificate }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLSpanElement>(null);
  const titleId = useId();
  const { title, event, year, role, team, contribution, result, links, file, badgeImage, icon, dates, thumb } = certificate;
  const date = dates ?? String(year);

  // The scan line runs once, when most of the artwork is in view.
  useEffect(() => {
    const art = artRef.current;
    const scan = scanRef.current;
    if (!art || !scan || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        scan.dataset.run = '';
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(art);
    return () => observer.disconnect();
  }, []);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    dialog.scrollTop = 0;
  };

  // A tap or click anywhere on the card opens the dialog. The keyboard uses the Details button.
  const onCardClick = (e: MouseEvent<HTMLDivElement>) => {
    // The button has its own handler. A click that ends a text selection is not a request to open.
    if ((e.target as Element).closest('button') || window.getSelection()?.toString()) return;
    open();
  };

  // A modal dialog still lets Tab leave for the browser's own controls, so Tab wraps around here.
  const onDialogKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    e.preventDefault();
    const at = items.indexOf(document.activeElement as HTMLElement);
    const step = e.shiftKey ? -1 : 1;
    const next = at < 0 ? (e.shiftKey ? items.length - 1 : 0) : (at + step + items.length) % items.length;
    items[next].focus();
  };

  return (
    <>
      <div className="cert-hit" onClick={onCardClick}>
        <div className="cert-raise">
          <TiltCard className="cert-card" maxTilt={MAX_TILT}>
            <div className="cert-frame">
              <div className="cert-art" ref={artRef} aria-hidden="true">
                {thumb ? (
                  <>
                    <img
                      className="cert-art-pixel"
                      src={thumb.replace(/\.webp$/, '-pixel.webp')}
                      alt=""
                      width={24}
                      height={14}
                    />
                    <Image className="cert-art-full" src={thumb} alt="" width={640} height={360} sizes="(max-width: 640px) 100vw, 640px" unoptimized />
                  </>
                ) : icon && !badgeImage ? (
                  <SetIcon name={icon} size={64} />
                ) : (
                  <Badge kind="certificate" image={badgeImage} />
                )}
                <span className="cert-scan" ref={scanRef} />
              </div>
            </div>
            <p className="cert-event">{event}</p>
            <h3 className="cert-title">{title}</h3>
            <p className="cert-date">{date}</p>
            <span className="tag">{role}</span>
            <button type="button" className="btn cert-open" ref={openerRef} aria-haspopup="dialog" onClick={open}>
              Details<span className="sr-only"> about {title}</span>
            </button>
          </TiltCard>
        </div>
      </div>

      {/* Outside the card, so clicks and focus in the dialog do not count for the card. */}
      <dialog
        ref={dialogRef}
        className="cert-dialog"
        aria-labelledby={titleId}
        onKeyDown={onDialogKeyDown}
        // Runs after Escape and after the close button. Safari does not focus a clicked button by itself.
        onClose={() => openerRef.current?.focus({ preventScroll: true })}
      >
        <div className="cert-dialog-bar">
          <button type="button" className="btn cert-close" onClick={() => dialogRef.current?.close()} aria-label="Close">
            ✕
          </button>
        </div>
        {/* Lazy: an image in a closed dialog loads only when the dialog opens. */}
        {thumb ? <Image className="cert-dialog-art" src={thumb} alt="" width={640} height={360} loading="lazy" unoptimized /> : null}
        <div className="cert-dialog-body">
          <h2 id={titleId}>{title}</h2>
          <p className="cert-dialog-date">{date}</p>
          <dl className="cert-facts">
            <dt>Role</dt>
            <dd>{role}</dd>
            {team ? (
              <>
                <dt>Team</dt>
                <dd>{team}</dd>
              </>
            ) : null}
            <dt>Case</dt>
            <dd>{certificate.case}</dd>
          </dl>
          <h3>Contribution</h3>
          <ul>
            {contribution.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3>Result</h3>
          <p>{result}</p>
          {links.length || file ? (
            <ul className="cert-links">
              {links.map((link) => (
                <li key={link.label}>
                  <a className="btn" href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
              {file ? (
                <li>
                  <a className="btn btn-primary" href={file} target="_blank" rel="noopener noreferrer">
                    View certificate
                  </a>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
