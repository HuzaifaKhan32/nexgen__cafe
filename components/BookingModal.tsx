'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  BOOKABLE_ZONES,
  BookingRecord,
  TIME_SLOTS,
  ZoneId,
  getScheduleTypeForDate,
} from '@/lib/arena-data';

interface BookingModalProps {
  isOpen: boolean;
  initialZoneId?: ZoneId;
  initialScheduleHint?: 'family' | 'mixed' | null;
  bookings: BookingRecord[];
  onAddBooking: (booking: BookingRecord) => void;
  onCancelBooking: (id: string) => void;
  onClose: () => void;
}

function getDefaultDate(hint?: 'family' | 'mixed' | null): string {
  const now = new Date();
  if (hint === 'family') {
    // Advance to next Mon-Thu if currently Fri-Sun
    const day = now.getDay();
    if (day === 0 || day === 5 || day === 6) {
      const add = day === 5 ? 3 : day === 6 ? 2 : 1;
      now.setDate(now.getDate() + add);
    }
  } else if (hint === 'mixed') {
    // Advance to next Fri-Sun if currently Mon-Thu
    const day = now.getDay();
    if (day >= 1 && day <= 4) {
      now.setDate(now.getDate() + (5 - day));
    }
  }
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function BookingModal(props: BookingModalProps) {
  return (
    <AnimatePresence>
      {props.isOpen ? <BookingModalInner {...props} /> : null}
    </AnimatePresence>
  );
}

function BookingModalInner({
  initialZoneId = 'padel-court',
  initialScheduleHint = null,
  bookings,
  onAddBooking,
  onCancelBooking,
  onClose,
}: BookingModalProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'passes'>('book');
  const [zoneId, setZoneId] = useState<ZoneId>(initialZoneId);
  const [date, setDate] = useState<string>(() => getDefaultDate(initialScheduleHint));
  const [timeSlot, setTimeSlot] = useState<string>('8:00 PM');
  const [durationHours, setDurationHours] = useState<number>(2);
  const [players, setPlayers] = useState<number>(4);
  const [guestName, setGuestName] = useState<string>('');
  const [guestContact, setGuestContact] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedZone = useMemo(
    () => BOOKABLE_ZONES.find((z) => z.id === zoneId) ?? BOOKABLE_ZONES[0],
    [zoneId]
  );

  const scheduleType = useMemo(() => getScheduleTypeForDate(date), [date]);
  const totalEstimate = selectedZone.ratePerHour * durationHours;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedContact = guestContact.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const phoneOk = /^[+\d\s()-]{7,}$/.test(trimmedContact);
    if (!emailOk && !phoneOk) {
      setErrorMsg('Please enter a valid phone number or email address.');
      return;
    }

    const newBooking: BookingRecord = {
      id: `NX-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now().toString().slice(-3)}`,
      zoneId: selectedZone.id,
      zoneName: selectedZone.name,
      date,
      scheduleType,
      timeSlot,
      durationHours,
      players: Math.min(players, selectedZone.maxPlayers),
      guestName: trimmedName,
      guestContact: trimmedContact,
      totalEstimate,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onAddBooking(newBooking);
    setConfirmedBooking(newBooking);
    setErrorMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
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
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-electric-blue/50 card-navy edge-light-dual p-gutter-lg md:p-gutter-xl text-on-surface"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase tracking-widest text-sky-blue">
                  Open Daily · 4:00 PM – 5:00 AM
                </span>
                <h2
                  id="booking-modal-title"
                  className="font-headline text-headline-md uppercase text-on-surface"
                >
                  Reserve Your Arena Slot
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close reservation dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline bg-surface-container text-on-surface-variant hover:border-sky-blue hover:text-on-surface cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="mt-gutter-md flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className={`px-4 py-2 font-headline text-label-md uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'book'
                    ? 'bg-crimson-red text-on-crimson-red'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                New Reservation
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('passes')}
                className={`px-4 py-2 font-headline text-label-md uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'passes'
                    ? 'bg-electric-blue text-on-electric-blue'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                My Passes ({bookings.length})
              </button>
            </div>

            {activeTab === 'passes' ? (
              <div className="mt-gutter-lg flex flex-col gap-gutter-md">
                {bookings.length === 0 ? (
                  <div className="rounded-lg border border-outline-variant bg-surface-container p-gutter-xl text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      No active slot passes yet. Lock in a court, rig, or table to walk right in.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('book')}
                      className="mt-gutter-md arcade-btn arcade-btn-red inline-flex items-center justify-center px-6 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                    >
                      <span>Book First Slot</span>
                    </button>
                  </div>
                ) : (
                  bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-gutter-md rounded-lg border border-electric-blue/35 bg-light-card p-gutter-lg text-on-light-card sm:flex-row sm:items-center"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-label-md font-semibold text-electric-blue tabular-nums">
                            {b.id}
                          </span>
                          <span className="text-light-card-muted">·</span>
                          <span className="font-label text-label-sm uppercase tracking-wider text-crimson-red">
                            {b.scheduleType}
                          </span>
                        </div>
                        <h3 className="font-headline text-title-lg text-on-light-card">
                          {b.zoneName}
                        </h3>
                        <p className="font-body text-body-sm text-light-card-muted tabular-nums">
                          {b.date} at {b.timeSlot} · {b.durationHours} hr · {b.players} players ·{' '}
                          {b.guestName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <span className="font-headline text-title-lg text-on-light-card tabular-nums">
                          ${b.totalEstimate}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(b.id)}
                          aria-label={`Cancel booking ${b.id}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-crimson-red/30 text-crimson-red hover:bg-crimson-red/10 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : confirmedBooking ? (
              <div className="mt-gutter-lg rounded-lg border-2 border-electric-blue/40 card-white-physical shadow-env-blue p-gutter-xl text-on-light-card">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 text-electric-blue shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-label text-label-sm uppercase tracking-widest text-electric-blue">
                      Slot Confirmed · Walk Right In
                    </span>
                    <h3 className="font-headline text-headline-md text-on-light-card">
                      Pass {confirmedBooking.id}
                    </h3>
                  </div>
                </div>

                <div className="mt-gutter-lg grid grid-cols-2 gap-gutter-md border-y border-outline/20 py-gutter-md text-body-sm">
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-card-muted">
                      Zone
                    </span>
                    <span className="font-headline text-title-md text-on-light-card">
                      {confirmedBooking.zoneName}
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-card-muted">
                      Schedule Window
                    </span>
                    <span className="font-headline text-title-md text-crimson-red">
                      {confirmedBooking.scheduleType}
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-card-muted">
                      Date &amp; Time
                    </span>
                    <span className="font-body font-semibold text-on-light-card tabular-nums">
                      {confirmedBooking.date} · {confirmedBooking.timeSlot} (
                      {confirmedBooking.durationHours}h)
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-sm uppercase text-light-card-muted">
                      Estimated Total
                    </span>
                    <span className="font-headline text-title-lg text-on-light-card tabular-nums">
                      ${confirmedBooking.totalEstimate}
                    </span>
                  </div>
                </div>

                <p className="mt-gutter-md font-body text-body-sm text-light-card-muted">
                  Show pass <strong className="font-mono text-on-light-card">{confirmedBooking.id}</strong>{' '}
                  at the NEXGEN floor desk. Want to pre-order smash burgers or shakes for your booth?
                </p>

                <div className="mt-gutter-lg flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="arcade-btn arcade-btn-blue px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <span>Book Another Zone</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="arcade-btn arcade-btn-red px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <span>Done</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-gutter-lg flex flex-col gap-gutter-lg">
                {/* Zone Selector */}
                <div className="flex flex-col gap-2">
                  <label className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                    1. Select Zone
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {BOOKABLE_ZONES.map((z) => {
                      const active = z.id === zoneId;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => {
                            setZoneId(z.id);
                            setPlayers((prev) => Math.min(prev, z.maxPlayers));
                          }}
                          className={`flex flex-col items-start gap-1 rounded-md border p-3 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-crimson-red bg-crimson-red/15 text-on-surface'
                              : 'border-outline bg-surface-container hover:border-sky-blue/60 text-on-surface-variant'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="font-headline text-title-md text-on-surface">
                              {z.name}
                            </span>
                            <span className="font-mono text-label-md text-warm-amber tabular-nums">
                              ${z.ratePerHour}/hr
                            </span>
                          </div>
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {z.category} · Up to {z.maxPlayers} players
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date & Schedule Indicator */}
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-date"
                      className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                    >
                      2. Choose Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={date}
                      min={getDefaultDate()}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface focus:border-sky-blue focus:outline-none"
                    />
                    <span
                      className={`font-label text-label-sm uppercase tracking-wider ${
                        scheduleType === 'Family Only' ? 'text-sky-blue' : 'text-crimson-red'
                      }`}
                    >
                      {scheduleType === 'Family Only'
                        ? 'Mon–Thu · Family Only Session'
                        : 'Fri–Sun · Mixed Get-Together'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-duration"
                        className="font-label text-label-md uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5"
                      >
                        <Clock className="h-3.5 w-3.5 text-sky-blue" aria-hidden="true" />
                        <span>Hours</span>
                      </label>
                      <select
                        id="booking-duration"
                        value={durationHours}
                        onChange={(e) => setDurationHours(Number(e.target.value))}
                        className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface focus:border-sky-blue focus:outline-none"
                      >
                        <option value={1}>1 Hour</option>
                        <option value={2}>2 Hours</option>
                        <option value={3}>3 Hours</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-players"
                        className="font-label text-label-md uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5"
                      >
                        <Users className="h-3.5 w-3.5 text-sky-blue" aria-hidden="true" />
                        <span>Players</span>
                      </label>
                      <select
                        id="booking-players"
                        value={Math.min(players, selectedZone.maxPlayers)}
                        onChange={(e) => setPlayers(Number(e.target.value))}
                        className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface focus:border-sky-blue focus:outline-none"
                      >
                        {Array.from({ length: selectedZone.maxPlayers }, (_, idx) => idx + 1).map(
                          (count) => (
                            <option key={count} value={count}>
                              {count} {count === 1 ? 'Player' : 'Players'}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Time Slot Grid */}
                <div className="flex flex-col gap-2">
                  <label className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                    3. Start Time (Open 4 PM – 5 AM)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const active = slot === timeSlot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`rounded-md border px-3 py-1.5 font-label text-label-md tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'border-sky-blue bg-electric-blue text-on-electric-blue'
                              : 'border-outline bg-surface-container text-on-surface-variant hover:border-sky-blue/60 hover:text-on-surface'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guest Details */}
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="guest-name"
                      className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                    >
                      Your Name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      placeholder="e.g. Rohan Kapoor"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                      className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-sky-blue focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="guest-contact"
                      className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                    >
                      Phone or Email
                    </label>
                    <input
                      id="guest-contact"
                      type="text"
                      placeholder="03202300053"
                      value={guestContact}
                      onChange={(e) => setGuestContact(e.target.value)}
                      required
                      className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-sky-blue focus:outline-none"
                    />
                  </div>
                </div>

                {errorMsg ? (
                  <p role="alert" className="font-body text-body-sm text-error">
                    {errorMsg}
                  </p>
                ) : null}

                {/* Submit Bar */}
                <div className="flex flex-col items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md sm:flex-row">
                  <div className="flex items-baseline gap-2">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Pay at Desk Estimate:
                    </span>
                    <span className="font-headline text-headline-md text-warm-amber tabular-nums">
                      ${totalEstimate}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="arcade-btn arcade-btn-red inline-flex w-full items-center justify-center gap-2 px-7 py-3.5 font-headline text-[18px] leading-none font-bold uppercase tracking-wider text-white sm:w-auto cursor-pointer"
                  >
                    <CalendarCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                    <span>Confirm Slot</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
  );
}
