'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, ExternalLink, MapPin, MessageSquare, Phone, X } from 'lucide-react';
import { NEXGEN_MAPS_URL, getWhatsAppBookingUrl } from '@/lib/arena-data';

export type VenueModalTopic = 'directions' | 'instagram' | 'discord' | null;

interface VenueInfoModalProps {
  topic: VenueModalTopic;
  onClose: () => void;
  onOpenBooking: () => void;
}

export default function VenueInfoModal({
  topic,
  onClose,
  onOpenBooking,
}: VenueInfoModalProps) {
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [topic, onClose]);

  const title =
    topic === 'directions'
      ? 'Find NEXGEN ARENA & CAFE'
      : topic === 'instagram'
      ? '@NEXGENARENACAFE on Instagram'
      : 'NEXGEN Discord Squad Hub';

  return (
    <AnimatePresence>
      {topic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="venue-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-ground/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-lg border-2 border-electric-blue/45 card-navy edge-light-blue p-gutter-xl text-on-surface"
          >
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-gutter-md">
              <div>
                <span className="font-label text-label-md uppercase tracking-widest text-sky-blue">
                  D:25 Block L North Nazimabad, Karachi
                </span>
                <h2
                  id="venue-modal-title"
                  className="font-headline text-headline-md uppercase text-on-surface"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close venue info dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline bg-surface-container text-on-surface-variant hover:border-sky-blue hover:text-on-surface cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-gutter-lg flex flex-col gap-gutter-md">
              {topic === 'directions' ? (
                <>
                  <div className="flex items-start gap-3 rounded-md border border-outline bg-surface-container p-gutter-md">
                    <MapPin className="mt-0.5 h-5 w-5 text-crimson-red shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-headline text-title-md text-on-surface">
                        D:25 Block L North Nazimabad, North Block L Nazimabad, Karachi, Pakistan.
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Valet &amp; dedicated late-night parking available right beside the Padel
                        entrance until 5:30 AM.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-md border border-outline bg-surface-container p-gutter-md">
                    <Clock className="mt-0.5 h-5 w-5 text-sky-blue shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-headline text-title-md text-on-surface">
                        4:00 PM – 5:00 AM Daily
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Mon–Thu: Family Only · Fri–Sun: Mixed Get-Together
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-md border border-outline bg-surface-container p-gutter-md">
                    <Phone className="mt-0.5 h-5 w-5 text-warm-amber shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-headline text-title-md text-on-surface tabular-nums">
                        <a href="tel:03202300053" className="hover:text-sky-blue transition-colors">
                          03202300053
                        </a>{' '}
                        · hello@nexgenarena.cafe
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Floor desk answers calls during all open hours.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-3 rounded-md border border-outline bg-surface-container p-gutter-md">
                  <MessageSquare
                    className="mt-0.5 h-5 w-5 text-sky-blue shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-2">
                    <p className="font-headline text-title-md text-on-surface">
                      {topic === 'instagram'
                        ? 'Nightly Padel brackets, CS LAN highlights & Cafe drops'
                        : 'Find Padel partners & 5-stack Counter-Strike squads'}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {topic === 'instagram'
                        ? 'Follow @nexgenarenacafe for late-night match clips, weekend tournament brackets, and seasonal shake drops.'
                        : 'Join discord.gg/nexgen-arena to team up for Friday–Sunday mixed match nights and reserve adjoining PS5/PC bays.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-2 flex flex-wrap justify-end gap-3">
                {topic === 'directions' && (
                  <a
                    href={NEXGEN_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="arcade-btn arcade-btn-blue inline-flex items-center gap-1.5 px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="arcade-btn arcade-btn-blue px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  <span>Close</span>
                </button>
                <a
                  href={getWhatsAppBookingUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="arcade-btn arcade-btn-red inline-flex items-center gap-1.5 px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  <span>Book Now</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
