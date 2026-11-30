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

const NAV_ITEMS = [
  { href: '#zones', label: 'Zones' },
  { href: '#ps5-slots', label: 'Gaming' },
  { href: '#cafe', label: 'Cafe' },
  { href: '#events', label: 'Schedule' },
  { href: '#location', label: 'Location' },
] as const;

export default function Navbar({
  onOpenCafeOrder,
  bookingCount,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');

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
          onClick={() => setActiveHref('')}
          className="flex items-center shrink-0 whitespace-nowrap transition-transform duration-150 active:scale-95"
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

        <nav aria-label="Primary navigation" className="hidden items-center gap-2 lg:flex">
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeHref === item.href;
            const isRed = idx % 2 === 1;

            const activeClasses = isRed
              ? 'border-[#FF5263] bg-crimson-red/20 text-white shadow-[inset_0_0_8px_rgba(255,42,60,0.45),0_0_12px_rgba(255,42,60,0.65)]'
              : 'border-[#5EB8FF] bg-electric-blue/20 text-white shadow-[inset_0_0_8px_rgba(56,152,255,0.45),0_0_12px_rgba(30,107,255,0.65)]';

            const idleClasses = isRed
              ? 'border-transparent text-on-surface-variant hover:border-crimson-red/40 hover:bg-crimson-red/10 hover:text-on-surface active:border-[#FF5263] active:bg-crimson-red/25'
              : 'border-transparent text-on-surface-variant hover:border-electric-blue/40 hover:bg-electric-blue/10 hover:text-on-surface active:border-[#5EB8FF] active:bg-electric-blue/25';

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActiveHref(item.href)}
                aria-current={isActive ? 'location' : undefined}
                className={`whitespace-nowrap shrink-0 rounded-full border px-4 py-1.5 font-headline text-[15px] font-bold uppercase tracking-wider transition-all duration-150 active:translate-y-[2px] active:scale-[0.97] ${
                  isActive ? activeClasses : idleClasses
                }`}
              >
                {item.label}
              </a>
            );
          })}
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
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeHref === item.href;
                const isRed = idx % 2 === 1;

                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setActiveHref(item.href);
                      setMenuOpen(false);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`mobile-menu-link flex items-center justify-between rounded-md border px-3.5 py-2.5 font-headline text-title-md uppercase tracking-wider transition-all duration-150 active:translate-y-[1.5px] active:scale-[0.98] ${
                      isActive
                        ? isRed
                          ? 'border-[#FF5263] bg-crimson-red/20 text-white shadow-[inset_0_0_8px_rgba(255,42,60,0.4),0_0_10px_rgba(255,42,60,0.5)]'
                          : 'border-[#5EB8FF] bg-electric-blue/20 text-white shadow-[inset_0_0_8px_rgba(56,152,255,0.4),0_0_10px_rgba(30,107,255,0.5)]'
                        : 'border-transparent text-on-surface hover:border-electric-blue/35 hover:bg-electric-blue/15 hover:text-sky-blue'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight
                      className={`h-4 w-4 ${
                        isActive && isRed ? 'text-crimson-red' : 'text-sky-blue'
                      }`}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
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
