'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { AvatarTerminal } from './AvatarTerminal';
import { PixelAvatar } from './PixelAvatar';
import { AvatarBubble } from './AvatarBubble';
import { RoleTypewriter } from './RoleTypewriter';
import { StatusBadge } from './StatusBadge';
import { profile } from '../lib/content';

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Intro sequence
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-hero-kicker]', { y: 16, opacity: 0, duration: 0.6 })
        .from('[data-hero-name]', { x: -24, opacity: 0, duration: 0.8, ease: 'steps(8)' }, '-=0.2')
        .from('[data-hero-item]', { y: 20, opacity: 0, stagger: 0.08, duration: 0.6 }, '-=0.5')
        .from('[data-hero-avatar]', { scale: 0.7, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' }, '-=0.9');

      // Idle bob and pointer tilt, only on fine pointers (mouse). The bob runs on every frame.
      const frame = root.querySelector<HTMLElement>('[data-hero-avatar-inner]');
      const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      // Idle bob for the avatar
      const bob = finePointer
        ? gsap.to('[data-hero-avatar-inner]', { y: -12, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        : undefined;

      let onMove: ((e: PointerEvent) => void) | undefined;
      let onLeave: (() => void) | undefined;

      if (frame && finePointer) {
        const rotX = gsap.quickTo(frame, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        const rotY = gsap.quickTo(frame, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        gsap.set(frame, { transformPerspective: 800 });

        onMove = (e: PointerEvent) => {
          const box = frame.getBoundingClientRect();
          const x = (e.clientX - box.left) / box.width - 0.5;
          const y = (e.clientY - box.top) / box.height - 0.5;
          rotX(-y * 14);
          rotY(x * 18);
        };
        onLeave = () => {
          rotX(0);
          rotY(0);
        };

        root.addEventListener('pointermove', onMove);
        root.addEventListener('pointerleave', onLeave);
      }

      return () => {
        bob?.kill();
        if (onMove) root.removeEventListener('pointermove', onMove);
        if (onLeave) root.removeEventListener('pointerleave', onLeave);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="top" ref={ref} className="hero-section">
      <div className="container hero">
        <div>
          <p className="hero-kicker pixel" data-hero-kicker>
            Hi, I&apos;m
          </p>
          <h1 className="hero-name" data-hero-name data-text={profile.name}>
            {profile.name}
          </h1>
          <div className="hero-meta">
            <RoleTypewriter roles={profile.roles} />
            <div data-hero-item>
              <StatusBadge />
            </div>
          </div>
          <p className="hero-bio" data-hero-item>
            {profile.bio}
          </p>
          <div className="hero-actions" data-hero-item>
            <Link className="btn btn-primary" href="/work">
              Explore my work
            </Link>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="btn" href="/Zhanzak_Muhammed_CV.pdf" download>
              Download CV
            </a>
          </div>
        </div>

        <AvatarTerminal>
          <div className="avatar-frame" data-hero-avatar>
            <span className="avatar-label" aria-hidden="true">ZM.exe</span>
            <div className="avatar-inner" data-hero-avatar-inner>
              <PixelAvatar />
            </div>
            <AvatarBubble />
          </div>
        </AvatarTerminal>
      </div>
    </section>
  );
}
