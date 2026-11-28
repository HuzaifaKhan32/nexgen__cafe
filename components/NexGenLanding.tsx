'use client';

import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import {
  ARENA_IMAGES,
  BookingRecord,
  CAFE_CATEGORIES,
  CAFE_SPOTLIGHT_COPY,
  CafeOrderRecord,
  CafeTabKey,
  ZoneId,
} from '@/lib/arena-data';
import ArenaGridCanvas from './ArenaGridCanvas';
import BookingModal from './BookingModal';
import CafeOrderModal from './CafeOrderModal';
import Navbar from './Navbar';
import SafeImage from './SafeImage';
import VenueInfoModal, { VenueModalTopic } from './VenueInfoModal';

function subscribeLocalStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('nexgen-storage', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('nexgen-storage', callback);
  };
}

function readStorageSnapshot(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '[]';
  } catch {
    return '[]';
  }
}

function NeonLetters({ text, startIndex = 0 }: { text: string; startIndex?: number }) {
  return (
    <>
      {text.split('').map((char, idx) => (
        <span
          key={`${text}-${idx}`}
          className="neon-char"
          style={{ '--i': startIndex + idx } as React.CSSProperties}
        >
          {char}
        </span>
      ))}
    </>
  );
}

function ElectricCurrentLine({
  segments,
}: {
  segments: { text: string; nowrap?: boolean }[];
}) {
  let cursor = 0;

  const renderWordChars = (word: string, keyPrefix: string) =>
    word.split('').map((ch, idx) => {
      const charIndex = cursor++;
      return (
        <span
          key={`${keyPrefix}-${idx}`}
          className="electric-char"
          style={{ '--char-i': charIndex } as React.CSSProperties}
        >
          {ch}
        </span>
      );
    });

  return (
    <>
      {segments.map((segment, segIdx) => {
        if (segment.nowrap) {
          const chars = segment.text.split('').map((ch, idx) => {
            if (ch === ' ') {
              return <React.Fragment key={`nw-sp-${segIdx}-${idx}`}> </React.Fragment>;
            }
            const charIndex = cursor++;
            return (
              <span
                key={`nw-ec-${segIdx}-${idx}`}
                className="electric-char"
                style={{ '--char-i': charIndex } as React.CSSProperties}
              >
                {ch}
              </span>
            );
          });
          return (
            <span key={`seg-${segIdx}`} className="inline-block whitespace-nowrap">
              {chars}
            </span>
          );
        }

        const tokens = segment.text.split(/( +)/);
        return (
          <React.Fragment key={`seg-${segIdx}`}>
            {tokens.map((token, tokIdx) => {
              if (!token) return null;
              if (/^ +$/.test(token)) {
                return <React.Fragment key={`sp-${segIdx}-${tokIdx}`}> </React.Fragment>;
              }
              return (
                <span key={`wd-${segIdx}-${tokIdx}`} className="inline-block whitespace-nowrap">
                  {renderWordChars(token, `ec-${segIdx}-${tokIdx}`)}
                </span>
              );
            })}
          </React.Fragment>
        );
      })}
    </>
  );
}

export default function NexGenLanding() {
  const [activeCafeTab, setActiveCafeTab] = useState<CafeTabKey>('burgers');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingInitialZone, setBookingInitialZone] = useState<ZoneId>('padel-court');
  const [bookingScheduleHint, setBookingScheduleHint] = useState<'family' | 'mixed' | null>(null);
  const [cafeModalOpen, setCafeModalOpen] = useState(false);
  const [venueModalTopic, setVenueModalTopic] = useState<VenueModalTopic>(null);

  const rawBookings = useSyncExternalStore(
    subscribeLocalStorage,
    () => readStorageSnapshot('nexgen_bookings_v1'),
    () => '[]'
  );
  const rawOrders = useSyncExternalStore(
    subscribeLocalStorage,
    () => readStorageSnapshot('nexgen_orders_v1'),
    () => '[]'
  );

  const bookings: BookingRecord[] = useMemo(() => {
    try {
      return JSON.parse(rawBookings);
    } catch {
      return [];
    }
  }, [rawBookings]);

  const orders: CafeOrderRecord[] = useMemo(() => {
    try {
      return JSON.parse(rawOrders);
    } catch {
      return [];
    }
  }, [rawOrders]);

  const handleAddBooking = (booking: BookingRecord) => {
    const next = [booking, ...bookings];
    try {
      window.localStorage.setItem('nexgen_bookings_v1', JSON.stringify(next));
      window.dispatchEvent(new Event('nexgen-storage'));
    } catch {
      // Ignore
    }
  };

  const handleCancelBooking = (id: string) => {
    const next = bookings.filter((b) => b.id !== id);
    try {
      window.localStorage.setItem('nexgen_bookings_v1', JSON.stringify(next));
      window.dispatchEvent(new Event('nexgen-storage'));
    } catch {
      // Ignore
    }
  };

  const handlePlaceOrder = (order: CafeOrderRecord) => {
    const next = [order, ...orders];
    try {
      window.localStorage.setItem('nexgen_orders_v1', JSON.stringify(next));
      window.dispatchEvent(new Event('nexgen-storage'));
    } catch {
      // Ignore
    }
  };

  const openBooking = (zoneId: ZoneId = 'padel-court', hint: 'family' | 'mixed' | null = null) => {
    setBookingInitialZone(zoneId);
    setBookingScheduleHint(hint);
    setBookingModalOpen(true);
  };

  // Scroll reveal, neon ignition & 3D tilt perspective cards
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Neon ignition observer
    const neonTargets = document.querySelectorAll(
      '.neon-outline-red, .neon-outline-blue, .neon-outline-amber, .tubelight-left-blue, .tubelight-right-red'
    );
    let neonObserver: IntersectionObserver | null = null;
    if (neonTargets.length) {
      if (prefersReduced || !('IntersectionObserver' in window)) {
        neonTargets.forEach((el) => el.classList.add('is-ignited'));
      } else {
        neonObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-ignited');
                neonObserver?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15, rootMargin: '0px 0px -4% 0px' }
        );
        neonTargets.forEach((el) => neonObserver?.observe(el));
      }
    }

    // 2. Scroll reveal observer
    const revealTargets = document.querySelectorAll('[data-scroll-reveal]');
    let revealObserver: IntersectionObserver | null = null;
    if (revealTargets.length) {
      if (prefersReduced || !('IntersectionObserver' in window)) {
        revealTargets.forEach((el) => el.classList.add('is-revealed'));
      } else {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                revealObserver?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
        );
        revealTargets.forEach((el) => revealObserver?.observe(el));
      }
    }

    // 3. 3D perspective tilt cards
    const cleanups: (() => void)[] = [];
    if (!prefersReduced) {
      const cards = document.querySelectorAll<HTMLElement>('[data-tilt-card]');
      const layerDepths: Record<string, { z: number; shift: number }> = {
        image: { z: 12, shift: 3.5 },
        text: { z: 20, shift: 5 },
        badge: { z: 28, shift: 7 },
        cta: { z: 34, shift: 8.5 },
      };

      cards.forEach((card) => {
        const maxTilt = card.getAttribute('data-tilt-card') === 'high' ? 5.5 : 4.5;
        const layers = card.querySelectorAll<HTMLElement>('[data-tilt-layer]');
        const stage = card.closest('.physical-stage');
        const backplate = stage ? stage.querySelector<HTMLElement>('.physical-backplate') : null;
        const isWhite = card.classList.contains('card-white-physical');

        const onEnter = () => {
          card.classList.add('is-tilting');
        };

        const onMove = (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const nx = (px - 0.5) * 2;
          const ny = (py - 0.5) * 2;

          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

          const rotY = nx * maxTilt;
          const rotX = -ny * maxTilt;

          card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(6px)`;

          if (backplate) {
            const bx = (-nx * 3.5 + 4).toFixed(2);
            const by = (-ny * 3.5 + 6).toFixed(2);
            backplate.style.transform = `translate3d(${bx}px, ${by}px, -8px)`;
          }

          const sx = (-nx * 10 + 14).toFixed(1);
          const sy = (-ny * 10 + 24).toFixed(1);
          const isBlueNeon =
            card.classList.contains('smoked-glass-blue') ||
            card.classList.contains('shadow-env-blue') ||
            card.classList.contains('edge-light-blue');
          const isRedNeon =
            card.classList.contains('smoked-glass-red') ||
            card.classList.contains('shadow-env-red') ||
            card.classList.contains('edge-light-red');
          const isDualNeon =
            card.classList.contains('shadow-env-dual') ||
            card.classList.contains('edge-light-dual');

          if (isBlueNeon) {
            card.style.boxShadow =
              'inset 0 0 0 1px rgba(232,248,255,0.56), ' +
              'inset 0 0 14px rgba(86,178,255,0.54), ' +
              '0 0 7px rgba(162,224,255,0.98), ' +
              '0 0 22px rgba(30,107,255,0.86), ' +
              '0 0 40px rgba(30,107,255,0.42), ' +
              `${sx}px ${sy}px 52px -8px rgba(0,0,0,0.95)`;
          } else if (isRedNeon) {
            card.style.boxShadow =
              'inset 0 0 0 1px rgba(255,232,236,0.54), ' +
              'inset 0 0 14px rgba(255,76,94,0.54), ' +
              '0 0 7px rgba(255,152,164,0.98), ' +
              '0 0 22px rgba(255,42,60,0.86), ' +
              '0 0 40px rgba(255,42,60,0.42), ' +
              `${sx}px ${sy}px 52px -8px rgba(0,0,0,0.95)`;
          } else if (isDualNeon) {
            card.style.boxShadow =
              'inset 0 0 0 1px rgba(232,248,255,0.52), ' +
              'inset 2px 2px 12px rgba(56,152,255,0.46), ' +
              'inset -2px -2px 12px rgba(255,42,60,0.44), ' +
              '-4px -3px 8px rgba(138,214,255,0.96), ' +
              '4px 3px 8px rgba(255,120,136,0.94), ' +
              '-10px -8px 24px rgba(30,107,255,0.74), ' +
              '10px 8px 24px rgba(255,42,60,0.70), ' +
              '0 0 38px rgba(30,107,255,0.28), ' +
              `${sx}px ${sy}px 54px -8px rgba(0,0,0,0.95)`;
          } else if (isWhite) {
            card.style.boxShadow =
              'inset 0 0 0 1px rgba(232,248,255,0.54), ' +
              '0 0 7px rgba(138,214,255,0.96), ' +
              '0 0 22px rgba(30,107,255,0.80), ' +
              '0 0 38px rgba(30,107,255,0.34), ' +
              `${sx}px ${sy}px 52px -6px rgba(0,0,0,0.95)`;
          } else {
            card.style.boxShadow =
              'inset 0 0 0 1px rgba(218,242,255,0.46), ' +
              '0 0 6px rgba(132,210,255,0.95), ' +
              '0 0 18px rgba(30,107,255,0.74), ' +
              '0 0 34px rgba(30,107,255,0.32), ' +
              `${sx}px ${sy}px 50px -8px rgba(0,0,0,0.94)`;
          }

          layers.forEach((layer) => {
            const kind = layer.getAttribute('data-tilt-layer') || '';
            if (kind === 'backplate') return;
            const cfg = layerDepths[kind] || { z: 14, shift: 4 };
            const tx = (nx * cfg.shift).toFixed(2);
            const ty = (ny * cfg.shift).toFixed(2);
            layer.style.transform = `translate3d(${tx}px, ${ty}px, ${cfg.z}px)`;
          });
        };

        const onLeave = () => {
          card.classList.remove('is-tilting');
          card.style.transform = '';
          card.style.boxShadow = '';
          if (backplate) {
            backplate.style.transform = '';
          }
          layers.forEach((layer) => {
            if (layer.getAttribute('data-tilt-layer') === 'backplate') return;
            layer.style.transform = '';
          });
        };

        card.addEventListener('mouseenter', onEnter);
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);

        cleanups.push(() => {
          card.removeEventListener('mouseenter', onEnter);
          card.removeEventListener('mousemove', onMove);
          card.removeEventListener('mouseleave', onLeave);
        });
      });
    }

    return () => {
      neonObserver?.disconnect();
      revealObserver?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <>
      <Navbar
        onOpenBooking={() => openBooking('padel-court', null)}
        onOpenCafeOrder={() => setCafeModalOpen(true)}
        bookingCount={bookings.length}
      />

      <div className="relative">
        {/* Continuous Dark Weathered Brick Wallpaper Carried Across Entire Page */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 site-brick-backdrop" />
          <div className="absolute inset-0 site-brick-vignette" />
        </div>

        <main id="top" className="relative z-10 overflow-x-clip">
          <ArenaGridCanvas />

        {/* 2. Hero Section (Full-Viewport Centered Cinematic Venue Presentation) */}
        <section className="relative z-10 flex w-full min-h-[480px] sm:min-h-[540px] md:min-h-[calc(100dvh-5.5rem)] items-center justify-center overflow-hidden border-b border-outline-variant bg-ground">
          {/* Layer 1 & 2: Venue Photography + Red/Blue Venue Spotlights */}
          <div className="absolute inset-0">
            <SafeImage
              src={ARENA_IMAGES.heroLounge}
              alt="NEXGEN ARENA & CAFE dark gaming lounge with PS5 stations and cafe energy"
              fill
              sizes="100vw"
              priority
              className="object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ground/80 via-ground/40 to-ground" />
            <div className="absolute inset-0 bg-gradient-to-r from-ground/85 via-transparent to-ground/85" />
            <div
              className="absolute -left-24 -top-12 h-[320px] w-[360px] md:h-[500px] md:w-[580px] rounded-full atmo-blue"
              aria-hidden="true"
            />
            <div
              className="absolute -right-20 bottom-0 h-[300px] w-[340px] md:h-[480px] md:w-[560px] rounded-full atmo-red"
              aria-hidden="true"
            />
          </div>

          {/* Layer 4: Oversized Ghost Typography */}
          <svg
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block h-44 w-[760px] select-none"
            viewBox="0 0 760 176"
            aria-hidden="true"
          >
            <text
              x="380"
              y="146"
              textAnchor="middle"
              fill="#efe9df14"
              fontFamily="Barlow Condensed, sans-serif"
              fontSize="168"
              fontWeight="900"
              letterSpacing="-4"
            >
              NEXGEN
            </text>
          </svg>

          <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-gutter-md md:gap-gutter-lg px-gutter-md py-10 sm:py-12 text-center md:px-page-margin md:py-section-lg">
            <p
              data-hero-reveal
              style={{ '--hero-delay': '80ms' } as React.CSSProperties}
              aria-label="NEXGEN ARENA & CAFE · 4 PM – 5 AM"
              className="font-headline text-headline-sm sm:text-headline-md md:text-headline-lg lg:text-display-md uppercase tracking-wider text-on-surface"
            >
              <span aria-hidden="true">
                <ElectricCurrentLine
                  segments={[
                    { text: 'NEXGEN ARENA & CAFE · ' },
                    { text: '4 PM – 5 AM', nowrap: true },
                  ]}
                />
              </span>
            </p>

            {/* Dominant Editorial Statement inside Offset Hot-Red Poster Shape with Electric-Blue Backing */}
            <div
              data-hero-reveal
              style={{ '--hero-delay': '220ms' } as React.CSSProperties}
              className="relative my-gutter-xs md:my-gutter-sm inline-block max-w-full"
            >
              <div
                className="pointer-events-none absolute -inset-1 translate-x-2 translate-y-2 md:translate-x-2.5 md:translate-y-2.5 rotate-1 rounded-sm bg-electric-blue/90 neon-border-red"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -inset-1 -translate-x-1.5 -translate-y-1.5 -rotate-2 rounded-sm bg-ground/90 neon-border-white"
                aria-hidden="true"
              />
              <div className="relative -rotate-1 rounded-sm bg-crimson-red px-5 py-2.5 md:px-10 md:py-5 neon-border-blue">
                <h1 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-crimson-red tracking-tight">
                  PLAY. EAT. REPEAT.
                </h1>
              </div>
            </div>

            <p
              data-hero-reveal
              style={{ '--hero-delay': '380ms' } as React.CSSProperties}
              className="font-body text-body-md sm:text-body-lg text-on-surface max-w-md text-pretty"
            >
              Food. Games. Friends. Late nights.
            </p>

            <div
              data-hero-reveal
              style={{ '--hero-delay': '520ms' } as React.CSSProperties}
              className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-gutter-md pt-gutter-xs"
            >
              <button
                type="button"
                onClick={() => openBooking('padel-court', null)}
                className="arcade-btn arcade-btn-red inline-flex shrink-0 items-center justify-center gap-2 text-on-crimson-red px-6 py-3 sm:px-7 md:px-8 md:py-3.5 font-headline text-[18px] sm:text-[20px] leading-none font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer"
              >
                <span>BOOK YOUR SLOT</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setCafeModalOpen(true)}
                className="arcade-btn arcade-btn-blue inline-flex shrink-0 items-center justify-center gap-2 text-on-surface px-6 py-3 sm:px-7 md:px-8 md:py-3.5 font-headline text-[18px] sm:text-[20px] leading-none font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer"
              >
                <span>ORDER NOW</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. Timings & Crowd Schedule Strip */}
        <section className="relative z-10 mx-auto max-w-7xl px-gutter-md pt-section-sm pb-gutter-md md:px-page-margin md:pt-section-md">
          <div className="grid grid-cols-2 gap-gutter-lg border-y border-outline-variant py-gutter-lg lg:grid-cols-4">
            <div
              data-scroll-reveal="up"
              style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
              className="flex items-center gap-gutter-sm"
            >
              <span className="font-headline text-headline-md text-sky-blue tabular-nums">
                4 PM–5 AM
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">Open Daily</span>
            </div>

            <div
              data-scroll-reveal="up"
              style={{ '--reveal-delay': '110ms' } as React.CSSProperties}
              className="flex items-center gap-gutter-sm"
            >
              <span className="font-headline text-headline-md text-crimson-red tabular-nums">
                MON–THU
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">Family Only</span>
            </div>

            <div
              data-scroll-reveal="up"
              style={{ '--reveal-delay': '220ms' } as React.CSSProperties}
              className="flex items-center gap-gutter-sm"
            >
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                FRI–SUN
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Mixed Get-Together
              </span>
            </div>

            <div
              data-scroll-reveal="up"
              style={{ '--reveal-delay': '330ms' } as React.CSSProperties}
              className="flex items-center gap-gutter-sm"
            >
              <span className="font-headline text-headline-md text-warm-amber tabular-nums">
                100%
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Sports, Gaming &amp; Cafe
              </span>
            </div>
          </div>
        </section>

        {/* 4. Quick Category Strip (Smoked-Glass Cards + Patterned Neon Washes Over Continuous Brick) */}
        <section id="zones" className="relative z-10 overflow-x-clip py-section-sm md:py-section-md">
          {/* Rhythmic Crimson/Cobalt Ambient Light Field Over Carried-On Brick Wallpaper */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 zones-brick-neon-field" />
            <div className="absolute inset-0 zones-brick-neon-highlight" />
          </div>

          <div
            className="hidden lg:block tubelight-left-blue top-24 bottom-24 z-10"
            style={{ '--tube-i': 0 } as React.CSSProperties}
            aria-hidden="true"
          />
          <svg
            className="pointer-events-none absolute right-12 top-6 z-10 hidden lg:block h-5 w-48"
            viewBox="0 0 192 20"
            aria-hidden="true"
          >
            <text
              x="192"
              y="14"
              textAnchor="end"
              fill="rgba(239,233,223,0.14)"
              fontFamily="Source Code Pro, monospace"
              fontSize="11"
              fontWeight="600"
              letterSpacing="1.5"
            >
              SEC-01 // NEXGEN FLOOR
            </text>
          </svg>
          <span
            className="pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 z-10 hidden xl:block select-none neon-outline-red"
            style={{ fontSize: '128px' }}
            aria-hidden="true"
          >
            <NeonLetters text="PLAY" />
          </span>

          <div className="relative z-10 mx-auto max-w-7xl px-gutter-md md:px-page-margin">
            <div className="mb-4 block xl:hidden select-none">
              <span
                className="neon-outline-red inline-block"
                style={{ fontSize: 'clamp(48px, 13vw, 72px)' }}
                aria-hidden="true"
              >
                <NeonLetters text="PLAY" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
              {/* Card 1: Sports Arena (7 cols — Cobalt Blue Neon Wash) */}
              <div
                data-scroll-reveal="card-left"
                style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-7 transition-transform duration-state-change ease-state-change"
              >
                <div className="zone-ambient-wash zone-wash-blue-tl" aria-hidden="true" />
                <article
                  data-tilt-card="high"
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-tl-xl rounded-tr-md rounded-br-xl rounded-bl-md smoked-glass-card smoked-glass-blue text-on-surface"
                >
                  <div
                    data-tilt-layer="image"
                    className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-ground"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.sportsArena}
                      alt="NEXGEN Sports Arena Padel Court and Cricket Bowling Machine"
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A14]/75 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg md:p-gutter-xl">
                    <div className="flex flex-col gap-gutter-xs" data-tilt-layer="text">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h2 className="font-headline text-headline-sm text-on-surface">
                          Sports Arena
                        </h2>
                        <span
                          data-tilt-layer="badge"
                          className="arcade-pill arcade-pill-blue text-on-electric-blue px-3 py-1 font-label text-label-md uppercase tracking-wider whitespace-nowrap shrink-0"
                        >
                          LIVE · COURTS
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant max-w-lg">
                        Padel Court · Cricket with Bowling Machine.
                      </p>
                    </div>
                    <div data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('padel-court', null)}
                        className="inline-flex items-center gap-1.5 font-headline text-label-lg uppercase tracking-wider text-on-surface transition-colors duration-state-change ease-state-change hover:text-sky-blue cursor-pointer"
                      >
                        <span>Explore Arena</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              {/* Card 2: Digital Gaming (5 cols — Crimson Red Neon Wash) */}
              <div
                data-scroll-reveal="card-right"
                style={{ '--reveal-delay': '140ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-5 transition-transform duration-state-change ease-state-change"
              >
                <div className="zone-ambient-wash zone-wash-red-tr" aria-hidden="true" />
                <article
                  data-tilt-card="med"
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-tl-md rounded-tr-xl rounded-br-md rounded-bl-xl smoked-glass-card smoked-glass-red text-on-surface"
                >
                  <div
                    data-tilt-layer="image"
                    className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-ground"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.digitalGaming}
                      alt="NEXGEN Digital Gaming PS5 pods and Counter-Strike PC setups"
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A14]/75 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
                    <div className="flex flex-col gap-gutter-xs" data-tilt-layer="text">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h2 className="font-headline text-title-lg text-on-surface">
                          Digital Gaming
                        </h2>
                        <span
                          data-tilt-layer="badge"
                          className="arcade-pill arcade-pill-red text-on-electric-blue px-3 py-1 font-label text-label-md uppercase tracking-wider whitespace-nowrap shrink-0"
                        >
                          PS5 &amp; PC
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        PS5 · Counter-Strike PC Games.
                      </p>
                    </div>
                    <div data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('ps5-lounge', null)}
                        className="inline-flex items-center gap-1.5 font-headline text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change ease-state-change hover:text-crimson-red cursor-pointer"
                      >
                        <span>See Gaming Rigs</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              {/* Card 3: Indoor & Table Games (5 cols — Crimson Red Neon Wash) */}
              <div
                data-scroll-reveal="card-left"
                style={{ '--reveal-delay': '140ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-5 transition-transform duration-state-change ease-state-change"
              >
                <div className="zone-ambient-wash zone-wash-red-bl" aria-hidden="true" />
                <article
                  data-tilt-card="med"
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-tl-md rounded-tr-xl rounded-br-md rounded-bl-xl smoked-glass-card smoked-glass-red text-on-surface"
                >
                  <div
                    data-tilt-layer="image"
                    className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-ground"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.tableGames}
                      alt="NEXGEN Indoor and Table Games Snooker, Pool, Carrom, and Foosball"
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A14]/75 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
                    <div className="flex flex-col gap-gutter-xs" data-tilt-layer="text">
                      <h2 className="font-headline text-title-lg text-on-surface">
                        Indoor &amp; Table Games
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant text-balance">
                        Snooker Table · Pool Table · Daboo / Carrom · Patti / Foosball.
                      </p>
                    </div>
                    <div data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('snooker-table', null)}
                        className="inline-flex items-center gap-1.5 font-headline text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change ease-state-change hover:text-crimson-red cursor-pointer"
                      >
                        <span>Book a Table</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              {/* Card 4: Café & Lounge (7 cols — Cobalt Blue Neon Wash) */}
              <div
                data-scroll-reveal="card-right"
                style={{ '--reveal-delay': '260ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-7 transition-transform duration-state-change ease-state-change"
              >
                <div className="zone-ambient-wash zone-wash-blue-br" aria-hidden="true" />
                <article
                  data-tilt-card="high"
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-tl-xl rounded-tr-md rounded-br-xl rounded-bl-md smoked-glass-card smoked-glass-blue text-on-surface"
                >
                  <div
                    data-tilt-layer="image"
                    className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-ground"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.cafeLounge}
                      alt="NEXGEN Cafe food, drinks, and lounge experience"
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070A14]/75 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg md:p-gutter-xl">
                    <div className="flex flex-col gap-gutter-xs" data-tilt-layer="text">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h2 className="font-headline text-headline-sm text-on-surface">
                          Café &amp; Lounge
                        </h2>
                        <span
                          data-tilt-layer="badge"
                          className="arcade-pill arcade-pill-dark text-warm-amber px-3 py-1 font-label text-label-md uppercase tracking-wider whitespace-nowrap shrink-0"
                        >
                          Open Till 5 AM
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant max-w-lg">
                        Café Food · Drinks · Lounge Experience.
                      </p>
                    </div>
                    <div data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => setCafeModalOpen(true)}
                        className="inline-flex items-center gap-1.5 font-headline text-label-lg uppercase tracking-wider text-on-surface transition-colors duration-state-change ease-state-change hover:text-sky-blue cursor-pointer"
                      >
                        <span>View Cafe Menu</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Staggered Feature Showcase */}
        <section id="ps5-slots" className="relative z-10 overflow-x-clip py-section-sm md:py-section-md">
          {/* Controlled Ambient Neon Light Field Over Brick Wallpaper */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 showcase-brick-neon-field" />
            <div className="absolute inset-0 showcase-brick-neon-highlight" />
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 top-16 h-[560px] overflow-hidden opacity-[0.08]"
            aria-hidden="true"
          >
            <SafeImage
              src={ARENA_IMAGES.heroLounge}
              alt=""
              fill
              sizes="100vw"
              ariaHidden
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ground/55 via-transparent to-ground/55" />
          </div>

          <span
            className="pointer-events-none absolute right-14 -top-4 z-10 hidden xl:block select-none neon-outline-blue"
            style={{ fontSize: '124px' }}
            aria-hidden="true"
          >
            <NeonLetters text="ARENA" />
          </span>
          <span
            className="pointer-events-none absolute left-14 bottom-32 z-10 hidden xl:block select-none neon-outline-red"
            style={{ fontSize: '112px' }}
            aria-hidden="true"
          >
            <NeonLetters text="COMPETE" />
          </span>
          <div
            className="hidden lg:block tubelight-right-red top-10 h-72 z-10"
            style={{ '--tube-i': 1 } as React.CSSProperties}
            aria-hidden="true"
          />
          <div
            className="hidden lg:block tubelight-left-blue bottom-16 h-72 z-10"
            style={{ '--tube-i': 2 } as React.CSSProperties}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-7xl px-gutter-md md:px-page-margin">
            <div className="-mt-4 mb-5 block xl:hidden select-none">
              <span
                className="neon-outline-blue inline-block"
                style={{ fontSize: 'clamp(46px, 12vw, 68px)' }}
                aria-hidden="true"
              >
                <NeonLetters text="ARENA" />
              </span>
            </div>

            <div className="flex flex-col gap-section-md">
              {/* Block 1: Sports Arena */}
              <div className="grid grid-cols-1 items-center gap-gutter-lg lg:grid-cols-12">
                <div data-scroll-reveal="left" className="relative lg:col-span-7">
                  <div className="zone-ambient-wash zone-wash-blue-tl" aria-hidden="true" />
                  <div className="relative z-10 overflow-hidden rounded-lg border-2 border-electric-blue/30 bg-navy-surface edge-light-blue -rotate-2 transition-transform duration-300 ease-out hover:rotate-0">
                    <div className="relative aspect-[16/10] w-full">
                      <SafeImage
                        src={ARENA_IMAGES.sportsArena}
                        alt="NEXGEN Sports Arena Padel Court and Cricket Bowling Machine"
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
                <div data-scroll-reveal="right" className="physical-stage lg:col-span-5">
                  <div className="zone-ambient-wash zone-wash-blue-br" aria-hidden="true" />
                  <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                  <article
                    data-tilt-card="high"
                    className="flex flex-col justify-between gap-gutter-lg rounded-lg border-2 border-electric-blue/35 card-white-physical shadow-env-blue p-gutter-xl"
                  >
                    <div className="card-specular" aria-hidden="true" />
                    <header className="flex flex-col gap-gutter-sm" data-tilt-layer="text">
                      <span
                        data-tilt-layer="badge"
                        className="w-fit arcade-pill arcade-pill-blue text-on-electric-blue px-3 py-1 font-label text-label-md uppercase tracking-widest"
                      >
                        Sports Arena
                      </span>
                      <h2 className="font-headline text-headline-md text-on-light-card">
                        Padel Court &amp; Cricket Bowling Machine
                      </h2>
                      <p className="font-body text-body-md text-light-card-muted">
                        Floodlit Padel matches and high-speed Cricket bowling machine sessions built
                        for serious rallies and squad rivalries.
                      </p>
                    </header>
                    <footer data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('padel-court', null)}
                        className="inline-flex items-center gap-2 font-headline text-label-lg uppercase tracking-wider text-on-light-card transition-colors duration-state-change ease-state-change hover:text-electric-blue cursor-pointer"
                      >
                        <span>Reserve Court / Pitch</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </footer>
                  </article>
                </div>
              </div>

              {/* Block 2: Digital Gaming */}
              <div className="grid grid-cols-1 items-center gap-gutter-lg lg:grid-cols-12">
                <div
                  data-scroll-reveal="left"
                  className="physical-stage order-2 lg:order-1 lg:col-span-4"
                >
                  <div className="zone-ambient-wash zone-wash-red-bl" aria-hidden="true" />
                  <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                  <article
                    data-tilt-card="med"
                    className="flex flex-col justify-between gap-gutter-lg rounded-lg border-2 border-crimson-red/35 card-white-physical shadow-env-red p-gutter-xl"
                  >
                    <div className="card-specular" aria-hidden="true" />
                    <header className="flex flex-col gap-gutter-sm" data-tilt-layer="text">
                      <span
                        data-tilt-layer="badge"
                        className="w-fit arcade-pill arcade-pill-red text-on-crimson-red px-3 py-1 font-label text-label-md uppercase tracking-widest"
                      >
                        Digital Gaming
                      </span>
                      <h2 className="font-headline text-headline-md text-on-light-card">
                        PS5 &amp; Counter-Strike PCs
                      </h2>
                      <p className="font-body text-body-md text-light-card-muted">
                        4K PS5 lounge setups and high-refresh Counter-Strike PC stations tuned for
                        zero-lag competitive play.
                      </p>
                    </header>
                    <footer data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('ps5-lounge', null)}
                        className="inline-flex items-center gap-2 font-headline text-label-lg uppercase tracking-wider text-on-light-card transition-colors duration-state-change ease-state-change hover:text-crimson-red cursor-pointer"
                      >
                        <span>Book Gaming Rig</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </footer>
                  </article>
                </div>
                <div data-scroll-reveal="right" className="relative order-1 lg:order-2 lg:col-span-8">
                  <div className="zone-ambient-wash zone-wash-red-tr" aria-hidden="true" />
                  <div className="relative z-10 overflow-hidden rounded-lg border-2 border-crimson-red/25 bg-navy-surface edge-light-red rotate-2 transition-transform duration-300 ease-out hover:rotate-0">
                    <div className="relative aspect-[16/9] w-full">
                      <SafeImage
                        src={ARENA_IMAGES.digitalGaming}
                        alt="NEXGEN PS5 pods and Counter-Strike PC gaming stations"
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="block xl:hidden select-none -mb-6">
                <span
                  className="neon-outline-red inline-block"
                  style={{ fontSize: 'clamp(42px, 11vw, 64px)' }}
                  aria-hidden="true"
                >
                  <NeonLetters text="COMPETE" />
                </span>
              </div>

              {/* Block 3: Indoor & Table Games */}
              <div className="grid grid-cols-1 items-center gap-gutter-lg lg:grid-cols-12">
                <div data-scroll-reveal="left" className="relative lg:col-span-7">
                  <div className="zone-ambient-wash zone-wash-blue-tl" aria-hidden="true" />
                  <div className="relative z-10 overflow-hidden rounded-lg border-2 border-electric-blue/25 bg-navy-surface edge-light-blue -rotate-2 transition-transform duration-300 ease-out hover:rotate-0">
                    <div className="relative aspect-[16/10] w-full">
                      <SafeImage
                        src={ARENA_IMAGES.tableGames}
                        alt="NEXGEN Indoor and Table Games Snooker, Pool, Daboo Carrom, and Patti Foosball"
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
                <div data-scroll-reveal="right" className="physical-stage lg:col-span-5">
                  <div className="zone-ambient-wash zone-wash-blue-br" aria-hidden="true" />
                  <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                  <article
                    data-tilt-card="high"
                    className="flex flex-col justify-between gap-gutter-lg rounded-lg border-2 border-electric-blue/35 card-white-physical shadow-env-blue p-gutter-xl"
                  >
                    <div className="card-specular" aria-hidden="true" />
                    <header className="flex flex-col gap-gutter-sm" data-tilt-layer="text">
                      <span
                        data-tilt-layer="badge"
                        className="w-fit arcade-pill arcade-pill-blue text-on-electric-blue px-3 py-1 font-label text-label-md uppercase tracking-widest"
                      >
                        Indoor &amp; Table Games
                      </span>
                      <h2 className="font-headline text-headline-md text-on-light-card">
                        Snooker, Pool, Daboo &amp; Patti
                      </h2>
                      <p className="font-body text-body-md text-light-card-muted">
                        Tournament-grade Snooker Table, Pool Table, Daboo / Carrom boards, and Patti
                        / Foosball tables for late-night rounds.
                      </p>
                    </header>
                    <footer data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => openBooking('snooker-table', null)}
                        className="inline-flex items-center gap-2 font-headline text-label-lg uppercase tracking-wider text-on-light-card transition-colors duration-state-change ease-state-change hover:text-electric-blue cursor-pointer"
                      >
                        <span>Book a Table</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </footer>
                  </article>
                </div>
              </div>

              {/* Block 4: Café & Lounge */}
              <div className="grid grid-cols-1 items-center gap-gutter-lg lg:grid-cols-12">
                <div
                  data-scroll-reveal="left"
                  className="physical-stage order-2 lg:order-1 lg:col-span-5"
                >
                  <div className="zone-ambient-wash zone-wash-red-bl" aria-hidden="true" />
                  <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                  <article
                    data-tilt-card="med"
                    className="flex flex-col justify-between gap-gutter-lg rounded-lg border-2 border-crimson-red/35 card-white-physical shadow-env-dual p-gutter-xl"
                  >
                    <div className="card-specular" aria-hidden="true" />
                    <header className="flex flex-col gap-gutter-sm" data-tilt-layer="text">
                      <span
                        data-tilt-layer="badge"
                        className="w-fit arcade-pill arcade-pill-dark text-warm-amber px-3 py-1 font-label text-label-md uppercase tracking-widest"
                      >
                        Café &amp; Lounge
                      </span>
                      <h2 className="font-headline text-headline-md text-on-light-card">
                        Café Food, Drinks &amp; Lounge
                      </h2>
                      <p className="font-body text-body-md text-light-card-muted">
                        Refuel between matches with loaded café food, signature drinks, and relaxed
                        lounge seating till 5 AM.
                      </p>
                    </header>
                    <footer data-tilt-layer="cta">
                      <button
                        type="button"
                        onClick={() => setCafeModalOpen(true)}
                        className="inline-flex items-center gap-2 font-headline text-label-lg uppercase tracking-wider text-on-light-card transition-colors duration-state-change ease-state-change hover:text-crimson-red cursor-pointer"
                      >
                        <span>See Cafe Favorites</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </footer>
                  </article>
                </div>
                <div data-scroll-reveal="right" className="relative order-1 lg:order-2 lg:col-span-7">
                  <div className="zone-ambient-wash zone-wash-red-tr" aria-hidden="true" />
                  <div className="relative z-10 overflow-hidden rounded-lg border-2 border-warm-amber/25 bg-navy-surface edge-light-amber rotate-2 transition-transform duration-300 ease-out hover:rotate-0">
                    <div className="relative aspect-[16/10] w-full">
                      <SafeImage
                        src={ARENA_IMAGES.cafeLounge}
                        alt="NEXGEN Cafe and lounge food and iced drinks"
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Reservation Banner & Timings / Crowd Schedule */}
        <section
          id="reserve"
          className="relative z-10 mx-auto max-w-7xl px-gutter-md py-section-sm md:px-page-margin md:py-section-md"
        >
          <div className="relative overflow-hidden rounded-lg border-2 border-electric-blue/30 card-navy edge-light-dual">
            <div className="absolute inset-0">
              <SafeImage
                src={ARENA_IMAGES.heroLounge}
                alt="NEXGEN lounge interior"
                fill
                sizes="100vw"
                className="object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ground/95 via-ground/80 to-ground/60" />
            </div>

            <div className="relative grid grid-cols-1 items-center gap-gutter-xl p-gutter-xl lg:grid-cols-12 lg:p-section-sm">
              <div data-scroll-reveal="left" className="flex flex-col gap-gutter-sm lg:col-span-7">
                <span className="font-label text-label-md uppercase tracking-widest text-sky-blue">
                  Open Daily · 4:00 PM to 5:00 AM
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                  Lock in your court, rig, or table before peak hours
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Monday–Thursday: Family Only · Friday–Sunday: Mixed Get-Together
                </p>
              </div>

              <div data-scroll-reveal="right" className="physical-stage lg:col-span-5">
                <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                <div
                  data-tilt-card="high"
                  className="flex flex-col gap-gutter-md rounded-lg border-2 border-crimson-red/35 card-white-physical shadow-env-red p-gutter-xl"
                >
                  <div className="card-specular" aria-hidden="true" />
                  <div className="flex items-center gap-gutter-sm" data-tilt-layer="text">
                    <CalendarCheck className="h-6 w-6 text-crimson-red" aria-hidden="true" />
                    <span className="font-headline text-title-lg text-on-light-card">
                      Walk Right In
                    </span>
                  </div>
                  <p
                    data-tilt-layer="text"
                    className="font-body text-body-md text-light-card-muted text-pretty"
                  >
                    Pick your zone, choose your time, and walk right in.
                  </p>
                  <button
                    type="button"
                    data-tilt-layer="cta"
                    onClick={() => openBooking('padel-court', null)}
                    className="arcade-btn arcade-btn-red inline-flex w-full items-center justify-center gap-2 text-on-crimson-red px-6 py-3.5 font-headline text-[19px] leading-none font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <span>Reserve Your Spot</span>
                    <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Stacked Overlapping Tilted Ribbons */}
        <section className="relative z-10 mx-auto max-w-6xl px-gutter-md py-section-sm md:px-page-margin md:py-section-md">
          <div
            data-scroll-reveal="up"
            className="relative flex flex-col items-center gap-gutter-lg text-center"
          >
            <div
              className="pointer-events-none absolute -inset-x-10 -inset-y-10 ribbons-ambient-wash"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-center gap-gutter-xs">
              <p className="font-body text-body-md text-on-surface">All Under One Roof.</p>
              <p className="font-body text-body-md text-on-surface-variant">
                Discover What Makes NEXGEN Different.
              </p>
            </div>

            <div className="relative z-10 flex w-full max-w-4xl flex-col items-center gap-gutter-xs py-gutter-md">
              <div className="inline-flex rotate-2 items-center justify-center bg-electric-blue text-on-electric-blue px-6 py-2 md:px-12 md:py-2.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.85)]">
                <span className="whitespace-nowrap font-display text-headline-sm sm:text-headline-md md:text-display-md uppercase tracking-tight leading-none">
                  PADEL, CRICKET &amp; SNOOKBALL
                </span>
              </div>

              <div className="inline-flex -rotate-1 items-center justify-center bg-crimson-red text-on-crimson-red px-6 py-2 md:px-12 md:py-2.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.85)]">
                <span className="whitespace-nowrap font-display text-headline-sm sm:text-headline-md md:text-display-md uppercase tracking-tight leading-none">
                  SNOOKER, POOL &amp; PATTI FOOSBALL
                </span>
              </div>

              <div className="inline-flex rotate-1 items-center justify-center bg-warm-amber text-on-warm-amber px-10 py-2 md:px-16 md:py-2.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.85)]">
                <span className="whitespace-nowrap font-display text-headline-md md:text-display-md uppercase tracking-tight leading-none">
                  PS5 &amp; CS PC
                </span>
              </div>

              <div className="inline-flex -rotate-2 items-center justify-center bg-light-card text-on-light-card px-8 py-2 md:px-14 md:py-2.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.85)]">
                <span className="whitespace-nowrap font-display text-headline-md md:text-display-md uppercase tracking-tight leading-none">
                  4 PM – 5 AM
                </span>
              </div>
            </div>

            <p className="relative z-10 font-body text-body-sm text-on-surface-variant">
              And much more ...
            </p>
          </div>
        </section>

        {/* 8. Cafe & Food Spotlight */}
        <section id="cafe" className="relative z-10 py-section-sm md:py-section-md">
          <div className="pointer-events-none absolute inset-0 atmo-cafe-warm" aria-hidden="true" />
          <div
            className="hidden lg:block tubelight-left-blue top-4 h-56"
            style={{ '--tube-i': 3 } as React.CSSProperties}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute left-14 top-4 hidden xl:block select-none neon-outline-amber"
            style={{ fontSize: '112px' }}
            aria-hidden="true"
          >
            <NeonLetters text="EAT" />
          </span>
          <svg
            className="pointer-events-none absolute right-12 top-4 hidden lg:block h-5 w-48"
            viewBox="0 0 192 20"
            aria-hidden="true"
          >
            <text
              x="192"
              y="14"
              textAnchor="end"
              fill="rgba(255,184,0,0.22)"
              fontFamily="Source Code Pro, monospace"
              fontSize="11"
              fontWeight="600"
              letterSpacing="1.5"
            >
              SEC-03 // CAFE COUNTER
            </text>
          </svg>

          <div className="relative mx-auto max-w-7xl px-gutter-md md:px-page-margin">
            <div className="mb-4 block xl:hidden select-none">
              <span
                className="neon-outline-amber inline-block"
                style={{ fontSize: 'clamp(48px, 13vw, 72px)' }}
                aria-hidden="true"
              >
                <NeonLetters text="EAT" />
              </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-gutter-xl rounded-lg border-2 border-warm-amber/25 card-navy edge-light-amber p-gutter-xl lg:grid-cols-12">
              <div data-scroll-reveal="left" className="flex flex-col gap-gutter-lg lg:col-span-5">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md uppercase tracking-widest text-warm-amber">
                    NexGen Cafe
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                    Fuel up before, during, and after the game.
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {CAFE_SPOTLIGHT_COPY[activeCafeTab]}
                  </p>
                </div>

                <div
                  className="flex flex-wrap items-center gap-gutter-sm"
                  role="tablist"
                  aria-label="Cafe menu categories"
                >
                  {CAFE_CATEGORIES.map((cat) => {
                    const isActive = cat.key === activeCafeTab;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCafeTab(cat.key)}
                        className={`cafe-pill arcade-btn px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'arcade-btn-red text-on-crimson-red'
                            : 'arcade-btn-blue text-on-surface'
                        }`}
                      >
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

              </div>

              <div data-scroll-reveal="right" className="relative lg:col-span-7 lg:-mr-6 lg:-my-6">
                <div
                  className="pointer-events-none absolute -top-12 -right-12 h-52 w-52 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 184, 0, 0.36) 0%, rgba(255, 184, 0, 0.12) 48%, transparent 74%)',
                  }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 184, 0, 0.32) 0%, rgba(255, 184, 0, 0.10) 48%, transparent 74%)',
                  }}
                  aria-hidden="true"
                />
                <div className="relative z-10 aspect-video w-full overflow-hidden rounded-lg bg-ground edge-light-amber">
                  <SafeImage
                    src={ARENA_IMAGES.cafeFeast}
                    alt="Loaded double burger, seasoned fries, and iced shake at NexGen Cafe"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Crowd Schedule & Match Nights */}
        <section id="events" className="relative z-10 py-section-sm md:py-section-md">
          <div className="relative mx-auto max-w-7xl px-gutter-md md:px-page-margin">
            <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 items-stretch">
              {/* Left Card (Fri–Sun Mixed Get-Together & Match Nights - 7 cols) */}
              <div
                data-scroll-reveal="feature-left"
                style={{ '--reveal-delay': '0ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-7"
              >
                <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                <button
                  type="button"
                  data-tilt-card="high"
                  onClick={() => openBooking('cs-pc', 'mixed')}
                  className="group flex h-full w-full flex-col justify-between gap-gutter-lg overflow-hidden rounded-lg border-2 border-crimson-red/35 card-white-physical shadow-env-red p-gutter-xl text-left cursor-pointer"
                >
                  <div className="card-specular" aria-hidden="true" />
                  <header className="flex w-full flex-col gap-gutter-sm" data-tilt-layer="text">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span
                        data-tilt-layer="badge"
                        className="arcade-pill arcade-pill-red gap-1.5 text-on-crimson-red px-3 py-1 font-label text-label-md uppercase tracking-widest whitespace-nowrap"
                      >
                        FRI–SUN · MIXED GET-TOGETHER
                      </span>
                      <span className="font-label text-label-md uppercase tracking-widest text-light-card-muted">
                        4:00 PM – 5:00 AM
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-md text-on-light-card">
                      Weekend Squads &amp; Match Nights
                    </h2>
                    <p className="font-body text-body-md text-light-card-muted max-w-md">
                      Padel brackets, Counter-Strike LANs, Snooker challenges, and group lounge
                      booths till 5 AM.
                    </p>
                  </header>
                  <div
                    data-tilt-layer="image"
                    className="relative aspect-video w-full overflow-hidden rounded-md bg-ground"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.partyNight}
                      alt="Friends hosting a match night party at NEXGEN ARENA"
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
              </div>

              {/* Right Card (Mon–Thu Family Only - 5 cols) */}
              <div
                data-scroll-reveal="feature-right"
                style={{ '--reveal-delay': '150ms' } as React.CSSProperties}
                className="physical-stage lg:col-span-5"
              >
                <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                <article className="h-full">
                  <button
                    type="button"
                    data-tilt-card="med"
                    onClick={() => openBooking('padel-court', 'family')}
                    className="group flex h-full w-full flex-col justify-between gap-gutter-lg overflow-hidden rounded-lg border-2 border-electric-blue/35 card-white-physical shadow-env-blue p-gutter-xl text-left cursor-pointer"
                  >
                    <div className="card-specular" aria-hidden="true" />
                    <header className="flex w-full flex-col gap-gutter-sm" data-tilt-layer="text">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <span
                          data-tilt-layer="badge"
                          className="arcade-pill arcade-pill-blue text-on-electric-blue px-3 py-1 font-label text-label-md uppercase tracking-widest whitespace-nowrap"
                        >
                          MON–THU · FAMILY ONLY
                        </span>
                      </div>
                      <h2 className="font-headline text-headline-md text-on-light-card">
                        Family Sessions &amp; Cafe
                      </h2>
                      <p className="font-body text-body-md text-light-card-muted">
                        Dedicated family-friendly evenings across Padel, Bowling Machine, Carrom,
                        Foosball, and Café Lounge.
                      </p>
                    </header>
                    <div
                      data-tilt-layer="image"
                      className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-ground"
                    >
                      <SafeImage
                        src={ARENA_IMAGES.familySession}
                        alt="NEXGEN family session controller and iced coffee combo"
                        fill
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
                      />
                    </div>
                  </button>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Social Proof / Testimonials */}
        <section className="relative z-10 py-section-sm md:py-section-md">
          <div className="relative mx-auto max-w-7xl px-gutter-md md:px-page-margin">
            <div className="flex flex-col gap-gutter-xl">
              <div
                data-scroll-reveal="up"
                className="flex flex-col gap-gutter-xs md:flex-row md:items-end md:justify-between"
              >
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface text-balance">
                  REAL VIBES FROM NEXGEN ARENA &amp; CAFE
                </h2>
                <span className="font-label text-label-md uppercase tracking-widest text-sky-blue">
                  From the Floor · Open Till 5 AM
                </span>
              </div>

              <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12 items-stretch">
                {/* Lead Quote Overlapping Dark Venue Photography (7 cols) */}
                <div data-scroll-reveal="left" className="physical-stage lg:col-span-7">
                  <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
                  <article
                    data-tilt-card="high"
                    className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-lg border-2 border-electric-blue/35 edge-light-blue p-gutter-xl"
                  >
                    <SafeImage
                      src={ARENA_IMAGES.partyNight}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      ariaHidden
                      className="object-cover opacity-25"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-ground via-ground/80 to-ground/55"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-col gap-gutter-md" data-tilt-layer="text">
                      <span className="font-label text-label-md uppercase tracking-widest text-sky-blue">
                        Padel &amp; PS5 Regular
                      </span>
                      <p className="font-headline text-headline-md text-on-surface text-pretty">
                        &ldquo;An hour on the Padel court, straight into 4K PS5 matches and smash
                        burgers till 3 AM. Nothing else in town has this energy.&rdquo;
                      </p>
                    </div>
                    <div
                      className="relative z-10 flex items-center justify-between border-t border-outline-variant pt-gutter-sm"
                      data-tilt-layer="cta"
                    >
                      <span className="font-headline text-label-lg text-on-surface">Rohan K.</span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        Friday Mixed Get-Together
                      </span>
                    </div>
                  </article>
                </div>

                {/* Stacked Asymmetric Quotes (5 cols) */}
                <div
                  data-scroll-reveal="right"
                  className="flex flex-col justify-between gap-gutter-md lg:col-span-5"
                >
                  <div className="physical-stage flex-1">
                    <div
                      className="physical-backplate"
                      data-tilt-layer="backplate"
                      aria-hidden="true"
                    />
                    <article
                      data-tilt-card="med"
                      className="flex h-full flex-col justify-between gap-gutter-sm rounded-lg border-2 border-crimson-red/35 card-white-physical shadow-env-red p-gutter-lg"
                    >
                      <p
                        data-tilt-layer="text"
                        className="font-body text-body-md text-on-light-card text-pretty"
                      >
                        &ldquo;The Cricket bowling machine and Counter-Strike PCs are dialled in.
                        Clean setup, great café drinks, and zero wait.&rdquo;
                      </p>
                      <div className="flex items-center justify-between" data-tilt-layer="cta">
                        <span className="font-headline text-label-lg text-on-light-card">
                          Maya T.
                        </span>
                        <span className="font-body text-body-sm text-light-card-muted">
                          Sports &amp; CS PC
                        </span>
                      </div>
                    </article>
                  </div>

                  <div className="physical-stage flex-1">
                    <div
                      className="physical-backplate"
                      data-tilt-layer="backplate"
                      aria-hidden="true"
                    />
                    <article
                      data-tilt-card="med"
                      className="flex h-full flex-col justify-between gap-gutter-sm rounded-lg border-2 border-electric-blue/35 card-white-physical shadow-env-blue p-gutter-lg"
                    >
                      <p
                        data-tilt-layer="text"
                        className="font-body text-body-md text-on-light-card text-pretty"
                      >
                        &ldquo;Monday–Thursday family nights are our go-to. Snooker, Daboo,
                        Foosball, and loaded fries for everyone.&rdquo;
                      </p>
                      <div className="flex items-center justify-between" data-tilt-layer="cta">
                        <span className="font-headline text-label-lg text-on-light-card">
                          Devansh S.
                        </span>
                        <span className="font-body text-body-sm text-light-card-muted">
                          Family Night Regular
                        </span>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Final Cinematic CTA Moment */}
        <section className="relative z-10 overflow-hidden border-t border-outline-variant bg-ground/45 py-section-lg">
          <div className="absolute inset-0">
            <SafeImage
              src={ARENA_IMAGES.heroLounge}
              alt=""
              fill
              sizes="100vw"
              ariaHidden
              className="object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ground/60 via-ground/35 to-ground/65" />
          </div>

          <div className="relative mx-auto max-w-4xl px-gutter-md md:px-page-margin">
            <div data-scroll-reveal="up" className="physical-stage">
              <div className="physical-backplate" data-tilt-layer="backplate" aria-hidden="true" />
              <div
                data-tilt-card="high"
                className="flex flex-col items-center gap-gutter-lg rounded-lg border-2 border-electric-blue/35 card-white-physical shadow-env-dual px-gutter-xl py-section-sm text-center"
              >
                <span
                  data-tilt-layer="badge"
                  className="arcade-pill arcade-pill-blue text-on-electric-blue px-3.5 py-1 font-label text-label-md uppercase tracking-widest whitespace-nowrap"
                >
                  Open Daily · 4:00 PM – 5:00 AM
                </span>
                <h2
                  data-tilt-layer="text"
                  className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-light-card tracking-tight"
                >
                  SEE YOU AT NEXGEN.
                </h2>
                <div
                  data-tilt-layer="cta"
                  className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs"
                >
                  <button
                    type="button"
                    onClick={() => openBooking('padel-court', null)}
                    className="arcade-btn arcade-btn-red inline-flex shrink-0 items-center justify-center gap-2 text-on-crimson-red px-7 py-3.5 font-headline text-[19px] leading-none font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer"
                  >
                    <span>BOOK YOUR SLOT</span>
                    <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCafeModalOpen(true)}
                    className="arcade-btn arcade-btn-blue inline-flex shrink-0 items-center justify-center gap-2 text-on-surface px-7 py-3.5 font-headline text-[19px] leading-none font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer"
                  >
                    <span>ORDER NOW</span>
                    <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 overflow-hidden border-t border-outline-variant bg-ground/60 pt-section-lg pb-section-sm">
        <div className="relative mx-auto flex max-w-7xl flex-col gap-section-md px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-12">
            <div className="flex flex-col gap-gutter-md md:col-span-4">
              <div className="relative h-14 w-40 md:h-20 md:w-52 lg:h-24 lg:w-60">
                <SafeImage
                  src={ARENA_IMAGES.logo}
                  alt="NEXGEN ARENA & CAFE"
                  fill
                  sizes="240px"
                  className="object-contain object-left"
                />
              </div>
              <p className="font-body text-body-md text-on-surface-variant max-w-sm text-pretty">
                NEXGEN ARENA &amp; CAFE — Sports arena, PS5 &amp; Counter-Strike gaming, indoor
                tables, and late-night café fuel.
              </p>
              <div className="flex items-center gap-gutter-md font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                <button
                  type="button"
                  onClick={() => setVenueModalTopic('instagram')}
                  className="hover:text-sky-blue cursor-pointer"
                >
                  Instagram
                </button>
                <button
                  type="button"
                  onClick={() => setVenueModalTopic('discord')}
                  className="hover:text-sky-blue cursor-pointer"
                >
                  Discord
                </button>
                <button
                  type="button"
                  onClick={() => setVenueModalTopic('directions')}
                  className="hover:text-crimson-red cursor-pointer"
                >
                  Directions
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-xl sm:grid-cols-4 md:col-span-8">
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-label-lg uppercase tracking-wider text-on-surface">
                  Navigation
                </h3>
                <a
                  href="#zones"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
                >
                  Zones
                </a>
                <a
                  href="#ps5-slots"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
                >
                  Gaming
                </a>
                <a
                  href="#events"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
                >
                  Schedule
                </a>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-label-lg uppercase tracking-wider text-on-surface">
                  Cafe
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCafeTab('burgers');
                    setCafeModalOpen(true);
                  }}
                  className="text-left font-body text-body-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  Burgers &amp; Fries
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCafeTab('shakes');
                    setCafeModalOpen(true);
                  }}
                  className="text-left font-body text-body-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  Shakes &amp; Coffee
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCafeTab('latenight');
                    setCafeModalOpen(true);
                  }}
                  className="text-left font-body text-body-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  Late-Night Bites
                </button>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-label-lg uppercase tracking-wider text-on-surface">
                  Location &amp; Hours
                </h3>
                <span className="font-body text-body-sm text-on-surface-variant">
                  4:00 PM – 5:00 AM Daily
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Mon–Thu: Family · Fri–Sun: Mixed
                </span>
                <button
                  type="button"
                  onClick={() => setVenueModalTopic('directions')}
                  className="text-left font-body text-body-sm text-on-surface-variant hover:text-sky-blue cursor-pointer"
                >
                  D:25 Block L North Nazimabad, North Block L Nazimabad, Karachi, Pakistan.
                </button>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-label-lg uppercase tracking-wider text-on-surface">
                  Contact
                </h3>
                <a
                  href="mailto:hello@nexgenarena.cafe"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface"
                >
                  hello@nexgenarena.cafe
                </a>
                <a
                  href="tel:03202300053"
                  className="font-body text-body-sm text-on-surface-variant hover:text-on-surface tabular-nums"
                >
                  03202300053
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-outline-variant pt-gutter-lg flex flex-col items-center justify-between gap-gutter-sm sm:flex-row">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
              NEXGEN ARENA &amp; CAFE
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Play. Eat. Repeat.
            </span>
          </div>
        </div>

        <div className="mx-auto mt-section-sm flex w-full max-w-7xl items-center justify-center px-gutter-md py-6 md:px-page-margin select-none">
          <div
            className="pointer-events-none inline-flex items-baseline justify-center"
            style={{ fontSize: 'clamp(64px, 18vw, 220px)' }}
            aria-hidden="true"
          >
            <span className="neon-outline-blue">
              <NeonLetters text="NEX" startIndex={0} />
            </span>
            <span className="neon-outline-red">
              <NeonLetters text="GEN" startIndex={3} />
            </span>
          </div>
        </div>
      </footer>
      </div>

      {/* Interactive Modals */}
      <BookingModal
        isOpen={bookingModalOpen}
        initialZoneId={bookingInitialZone}
        initialScheduleHint={bookingScheduleHint}
        bookings={bookings}
        onAddBooking={handleAddBooking}
        onCancelBooking={handleCancelBooking}
        onClose={() => setBookingModalOpen(false)}
      />

      <CafeOrderModal
        isOpen={cafeModalOpen}
        initialCategory={activeCafeTab}
        onPlaceOrder={handlePlaceOrder}
        recentOrders={orders}
        onClose={() => setCafeModalOpen(false)}
      />

      <VenueInfoModal
        topic={venueModalTopic}
        onClose={() => setVenueModalTopic(null)}
        onOpenBooking={() => openBooking('padel-court', null)}
      />
    </>
  );
}
