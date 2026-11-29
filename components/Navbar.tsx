'use client';

import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { ARENA_IMAGES, getWhatsAppBookingUrl } from '@/lib/arena-data';
import SafeImage from './SafeImage';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenCafeOrder: () => void;
  bookingCount: number;
}

export default function Navbar({
  onOpenBooking,
  onOpenCafeOrder,
  bookingCount,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant bg-ground/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-gutter-md py-gutter-md md:px-page-margin">
        <a
          href="#top"
          className="flex items-center shrink-0 whitespace-nowrap"
          aria-label="NEXGEN ARENA & CAFE Home"
        >
          <div className="relative h-10 w-28 md:h-14 md:w-36 lg:h-16 lg:w-44">
            <SafeImage
              src={ARENA_IMAGES.logo}
              alt="NEXGEN ARENA & CAFE"
              fill
              sizes="180px"
              priority
              className="object-contain object-left"
            />
          </div>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg lg:flex">
          <a
            href="#zones"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface"
          >
            Zones
          </a>
          <a
            href="#ps5-slots"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface"
          >
            Gaming
          </a>
          <a
            href="#cafe"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface"
          >
            Cafe
          </a>
          <a
            href="#events"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface"
          >
            Schedule
          </a>
          <a
            href="#location"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface"
          >
            Location
          </a>
          <a
            href={getWhatsAppBookingUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 font-body text-label-lg text-sky-blue transition-colors duration-state-change ease-state-change hover:text-on-surface cursor-pointer"
          >
            Book Now{bookingCount > 0 ? ` (${bookingCount})` : ''}
          </a>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <a
            href={getWhatsAppBookingUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex arcade-btn arcade-btn-red items-center justify-center gap-2 text-white px-6 py-2.5 font-headline text-[18px] leading-none font-bold uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Now</span>
          </a>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`lg:hidden hamburger-btn arcade-btn arcade-btn-blue inline-flex h-11 w-11 flex-col items-center justify-center gap-[4px] p-2 cursor-pointer ${
              menuOpen ? 'is-open' : ''
            }`}
          >
            <span className="hamburger-line hamburger-line-1" />
            <span className="hamburger-line hamburger-line-2" />
            <span className="hamburger-line hamburger-line-3" />
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Menu Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`lg:hidden mobile-menu-panel px-gutter-md ${menuOpen ? 'is-open' : ''}`}
      >
        <div className="mobile-menu-inner">
          <div className="mb-gutter-md rounded-lg border-2 border-electric-blue/40 card-navy edge-light-dual p-gutter-lg flex flex-col gap-gutter-md">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              <a
                href="#zones"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link flex items-center justify-between rounded-md px-3 py-2 font-headline text-title-md uppercase tracking-wider text-on-surface transition-colors hover:bg-electric-blue/15 hover:text-sky-blue"
              >
                <span>Zones</span>
                <ChevronRight className="h-4 w-4 text-sky-blue" aria-hidden="true" />
              </a>
              <a
                href="#ps5-slots"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link flex items-center justify-between rounded-md px-3 py-2 font-headline text-title-md uppercase tracking-wider text-on-surface transition-colors hover:bg-electric-blue/15 hover:text-sky-blue"
              >
                <span>Gaming</span>
                <ChevronRight className="h-4 w-4 text-sky-blue" aria-hidden="true" />
              </a>
              <a
                href="#cafe"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link flex items-center justify-between rounded-md px-3 py-2 font-headline text-title-md uppercase tracking-wider text-on-surface transition-colors hover:bg-electric-blue/15 hover:text-sky-blue"
              >
                <span>Cafe</span>
                <ChevronRight className="h-4 w-4 text-sky-blue" aria-hidden="true" />
              </a>
              <a
                href="#events"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link flex items-center justify-between rounded-md px-3 py-2 font-headline text-title-md uppercase tracking-wider text-on-surface transition-colors hover:bg-electric-blue/15 hover:text-sky-blue"
              >
                <span>Schedule</span>
                <ChevronRight className="h-4 w-4 text-sky-blue" aria-hidden="true" />
              </a>
              <a
                href="#location"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link flex items-center justify-between rounded-md px-3 py-2 font-headline text-title-md uppercase tracking-wider text-on-surface transition-colors hover:bg-electric-blue/15 hover:text-sky-blue"
              >
                <span>Location</span>
                <ChevronRight className="h-4 w-4 text-sky-blue" aria-hidden="true" />
              </a>
            </nav>

            <div className="border-t border-outline-variant pt-gutter-md flex flex-col gap-3">
              <a
                href={getWhatsAppBookingUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="mobile-menu-link arcade-btn arcade-btn-red inline-flex w-full items-center justify-center gap-2 text-white px-5 py-3 font-headline text-[18px] leading-none font-bold uppercase tracking-wider cursor-pointer"
              >
                <span>Book Now{bookingCount > 0 ? ` (${bookingCount})` : ''}</span>
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={getWhatsAppBookingUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="mobile-menu-link arcade-btn arcade-btn-blue inline-flex items-center justify-center gap-1.5 text-white px-3 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider cursor-pointer"
                >
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenCafeOrder();
                  }}
                  className="mobile-menu-link arcade-btn arcade-btn-blue inline-flex items-center justify-center gap-1.5 text-white px-3 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider cursor-pointer"
                >
                  <span>Order Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
