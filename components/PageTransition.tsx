'use client';

import {
  createContext,
  use,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { whenBooted } from '../lib/boot';

// A layout effect runs before paint. The server has no layout, so it gets a plain effect to avoid a React warning.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const MOTION = '(prefers-reduced-motion: no-preference)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const EXIT_SECONDS = 0.15;
const ENTER_SECONDS = 0.3;
// If a navigation never reaches the new page (for example, a failed request), clicks are unlocked after this.
const LOCK_FAILSAFE_MS = 1500;

// Holds the next page back until the exit on the old page has finished.
type Gate = { from: string; isOpen: boolean; promise: Promise<void>; open: () => void };

function createGate(from: string): Gate {
  let resolve = () => {};
  const gate: Gate = {
    from,
    isOpen: false,
    promise: new Promise<void>((done) => {
      resolve = done;
    }),
    open: () => {
      gate.isOpen = true;
      resolve();
    },
  };
  return gate;
}

type Controller = {
  go: (href: string) => void;
  stage: RefObject<HTMLDivElement | null>;
  busy: RefObject<boolean>;
  gate: RefObject<Gate | null>;
};

// Stops any tween on a page that stays mounted and makes it fully visible again.
function showPage(el: HTMLElement) {
  gsap.killTweensOf(el);
  gsap.set(el, { clearProps: 'opacity,transform' });
}

const TransitionContext = createContext<Controller | null>(null);

function useController(): Controller {
  const controller = useContext(TransitionContext);
  if (!controller) throw new Error('Transition hooks need TransitionProvider in the layout.');
  return controller;
}

// One controller for every way of leaving a page: links, the palette and the mobile nav.
// The exit and router.push start together. The new page is shown once both the exit and the route
// are ready, and then runs its own enter animation (see PageFade).
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const stage = useRef<HTMLDivElement | null>(null);
  const busy = useRef(false);
  const lockTimer = useRef<number | undefined>(undefined);
  const gate = useRef<Gate | null>(null);

  // Back and forward have no exit. They also end a running one, which could otherwise leave
  // the current page faded if the history entry has the same path.
  useEffect(() => {
    const onPopState = () => {
      window.clearTimeout(lockTimer.current);
      gate.current?.open();
      busy.current = false;
      if (stage.current) showPage(stage.current);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const go = useCallback(
    (href: string) => {
      // Clicks during a running transition do nothing, so a double click cannot skip the animation.
      if (busy.current) return;
      const el = stage.current;
      const samePage = href.split(/[?#]/)[0] === pathname;
      const instant =
        !el || samePage || href.includes('#') || window.matchMedia(REDUCED).matches || !window.matchMedia(MOTION).matches;
      if (instant) {
        // A page left faded by a navigation that never arrived must not stay invisible.
        if (el && samePage) showPage(el);
        router.push(href);
        return;
      }

      busy.current = true;
      const hold = createGate(pathname);
      gate.current = hold;
      window.clearTimeout(lockTimer.current);
      // Also opens the gate: in a hidden tab the tween does not run, and the route must not wait for it.
      lockTimer.current = window.setTimeout(() => {
        hold.open();
        busy.current = false;
      }, LOCK_FAILSAFE_MS);

      gsap.to(el, {
        opacity: 0,
        y: -12,
        duration: EXIT_SECONDS,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          // Every page's ScrollTriggers belong to the page that is leaving.
          ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
          hold.open();
        },
      });
      router.push(href);
    },
    [pathname, router],
  );

  const value = useMemo(() => ({ go, stage, busy, gate }), [go]);
  return <TransitionContext.Provider value={value}>{children}</TransitionContext.Provider>;
}

// Returns go(href): the navigation with the exit animation. Used by the command palette.
export function useTransitionNavigate() {
  return useController().go;
}

function isPlainClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const target = e.currentTarget.target;
  return !target || target === '_self';
}

// A next/link that runs the exit animation first. Modified clicks and external links behave as usual.
export function TransitionLink({ href, onClick, onPointerEnter, onFocus, ...rest }: ComponentProps<typeof Link>) {
  const { go, busy } = useController();
  const router = useRouter();

  // Loads the route when the user shows intent, so it is ready at the click. Next does nothing here in dev.
  const prefetch = () => {
    if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) router.prefetch(href);
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return;
    if (!isPlainClick(e)) return;
    e.preventDefault();
    if (busy.current) return;
    go(href);
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        prefetch();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        prefetch();
      }}
      {...rest}
    />
  );
}

function PageFade({
  children,
  isNav,
  stage,
  busy,
}: {
  children: ReactNode;
  isNav: boolean;
  stage: RefObject<HTMLDivElement | null>;
  busy: RefObject<boolean>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    stage.current = el;

    // A route change starts at the top, unless the URL names a hash target. Next also scrolls, but the
    // page's own smooth scrolling would animate there, so the reset is instant.
    if (isNav && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }

    const mm = gsap.matchMedia();
    let cancelWait = () => {};
    mm.add(MOTION, () => {
      // Hidden before the first paint. The first visit waits for the boot screen, so the enter plays where the user can see it.
      gsap.set(el, { opacity: 0, y: 12 });
      cancelWait = whenBooted(() => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: ENTER_SECONDS,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          onComplete: () => {
            busy.current = false;
          },
        });
      });
    });

    return () => {
      cancelWait();
      mm.revert();
      if (stage.current === el) stage.current = null;
    };
  }, []);

  // Runs after the children's own effects, so their ScrollTriggers already exist.
  useEffect(() => {
    if (isNav) ScrollTrigger.refresh();
  }, [isNav]);

  return <div ref={ref}>{children}</div>;
}

// Fades and lifts the page content. It runs on the first load and after every route change.
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { stage, busy, gate } = useController();
  // Set after the first commit, so the first render is not a route change.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);

  // Suspending here makes React keep the old page on screen while the new route is already loading.
  // This works because Next navigates inside a React transition.
  const hold = gate.current;
  if (hold && !hold.isOpen && pathname !== hold.from) use(hold.promise);

  return (
    <PageFade key={pathname} isNav={mounted.current} stage={stage} busy={busy}>
      {children}
    </PageFade>
  );
}
