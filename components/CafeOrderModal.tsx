'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import {
  CAFE_CATEGORIES,
  CAFE_MENU_ITEMS,
  CafeOrderRecord,
  CafeTabKey,
  DELIVERY_LOCATIONS,
} from '@/lib/arena-data';

interface CafeOrderModalProps {
  isOpen: boolean;
  initialCategory?: CafeTabKey;
  onPlaceOrder: (order: CafeOrderRecord) => void;
  recentOrders: CafeOrderRecord[];
  onClose: () => void;
}

export default function CafeOrderModal(props: CafeOrderModalProps) {
  return (
    <AnimatePresence>
      {props.isOpen ? <CafeOrderModalInner {...props} /> : null}
    </AnimatePresence>
  );
}

function CafeOrderModalInner({
  initialCategory = 'burgers',
  onPlaceOrder,
  recentOrders,
  onClose,
}: CafeOrderModalProps) {
  const [category, setCategory] = useState<CafeTabKey>(initialCategory);
  const [cart, setCart] = useState<Record<string, number>>({
    'nexgen-double-smash': 1,
    'arena-loaded-fries': 1,
  });
  const [location, setLocation] = useState<string>(DELIVERY_LOCATIONS[0]);
  const [guestName, setGuestName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submittedOrder, setSubmittedOrder] = useState<CafeOrderRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const filteredItems = useMemo(
    () => CAFE_MENU_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const cartDetails = useMemo(() => {
    return CAFE_MENU_ITEMS.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({
      ...item,
      quantity: cart[item.id] ?? 0,
    }));
  }, [cart]);

  const totalAmount = useMemo(
    () => cartDetails.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cartDetails]
  );

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0) {
      setErrorMsg('Add at least one item to your cafe tray.');
      return;
    }
    const trimmed = guestName.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Please enter your name so our runners can find you.');
      return;
    }

    const order: CafeOrderRecord = {
      id: `CF-${Math.random().toString(36).substring(2, 5).toUpperCase()}-${Date.now().toString().slice(-3)}`,
      items: cartDetails.map((c) => ({ name: c.name, quantity: c.quantity, price: c.price })),
      deliveryLocation: location,
      guestName: trimmed,
      total: Number(totalAmount.toFixed(2)),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onPlaceOrder(order);
    setSubmittedOrder(order);
    setErrorMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cafe-modal-title"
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
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-warm-amber/45 card-navy edge-light-amber p-gutter-lg md:p-gutter-xl text-on-surface"
          >
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase tracking-widest text-warm-amber">
                  NexGen Cafe · Served Till 5 AM
                </span>
                <h2
                  id="cafe-modal-title"
                  className="font-headline text-headline-md uppercase text-on-surface"
                >
                  Order to Your Pod or Booth
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close cafe menu dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline bg-surface-container text-on-surface-variant hover:border-warm-amber hover:text-on-surface cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {submittedOrder ? (
              <div className="mt-gutter-lg rounded-lg border-2 border-warm-amber/40 card-white-physical edge-light-amber p-gutter-xl text-on-light-card">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 text-crimson-red shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-label text-label-sm uppercase tracking-widest text-crimson-red">
                      Kitchen Ticket Fired · ~12 Mins
                    </span>
                    <h3 className="font-headline text-headline-md text-on-light-card">
                      Order {submittedOrder.id}
                    </h3>
                  </div>
                </div>

                <div className="mt-gutter-md border-y border-outline/20 py-gutter-md">
                  <p className="font-body text-body-sm text-light-card-muted">
                    Delivering to{' '}
                    <strong className="text-on-light-card">{submittedOrder.deliveryLocation}</strong>{' '}
                    for <strong className="text-on-light-card">{submittedOrder.guestName}</strong>
                  </p>
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {submittedOrder.items.map((it) => (
                      <li
                        key={it.name}
                        className="flex items-center justify-between font-body text-body-md text-on-light-card"
                      >
                        <span>
                          {it.quantity}× {it.name}
                        </span>
                        <span className="font-mono tabular-nums">
                          ${(it.price * it.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-outline/15 pt-2 font-headline text-title-lg">
                    <span>Total</span>
                    <span className="tabular-nums">${submittedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-gutter-lg flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="arcade-btn arcade-btn-blue px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <span>Order More Items</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="arcade-btn arcade-btn-red px-5 py-2.5 font-headline text-[16px] leading-none font-bold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <span>Back to Arena</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Category Tabs */}
                <div className="mt-gutter-md flex flex-wrap gap-2" role="tablist">
                  {CAFE_CATEGORIES.map((cat) => {
                    const active = cat.key === category;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCategory(cat.key)}
                        className={`px-3.5 py-2 font-headline text-label-md uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-crimson-red text-on-crimson-red'
                            : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* Menu Items */}
                <div className="mt-gutter-md flex flex-col gap-3">
                  {filteredItems.map((item) => {
                    const qty = cart[item.id] ?? 0;
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-lg border border-outline bg-surface-container p-gutter-md sm:flex-row sm:items-center"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-headline text-title-lg text-on-surface">
                              {item.name}
                            </h3>
                            <span className="font-label text-label-sm uppercase tracking-wider text-warm-amber">
                              · {item.tag}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end shrink-0">
                          <span className="font-headline text-title-lg text-on-surface tabular-nums">
                            ${item.price.toFixed(2)}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => updateQuantity(item.id, -1)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-outline bg-ground text-on-surface hover:border-sky-blue cursor-pointer"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="w-6 text-center font-mono text-body-md tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add ${item.name}`}
                              onClick={() => updateQuantity(item.id, 1)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-crimson-red/60 bg-crimson-red/20 text-on-surface hover:bg-crimson-red hover:text-on-crimson-red cursor-pointer"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery & Checkout */}
                <form
                  onSubmit={handleOrderSubmit}
                  className="mt-gutter-lg border-t border-outline-variant pt-gutter-md flex flex-col gap-gutter-md"
                >
                  <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="delivery-location"
                        className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                      >
                        Deliver To
                      </label>
                      <select
                        id="delivery-location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface focus:border-warm-amber focus:outline-none"
                      >
                        {DELIVERY_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="cafe-guest-name"
                        className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                      >
                        Name on Order
                      </label>
                      <input
                        id="cafe-guest-name"
                        type="text"
                        placeholder="e.g. Maya"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        required
                        className="h-11 rounded-md border border-outline bg-surface-container px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-warm-amber focus:outline-none"
                      />
                    </div>
                  </div>

                  {errorMsg ? (
                    <p role="alert" className="font-body text-body-sm text-error">
                      {errorMsg}
                    </p>
                  ) : null}

                  <div className="flex flex-col items-center justify-between gap-gutter-md sm:flex-row">
                    <div className="flex flex-col">
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {cartDetails.reduce((s, c) => s + c.quantity, 0)} items in tray
                      </span>
                      <span className="font-headline text-headline-md text-warm-amber tabular-nums">
                        ${totalAmount.toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="arcade-btn arcade-btn-red inline-flex w-full items-center justify-center gap-2 px-7 py-3.5 font-headline text-[18px] leading-none font-bold uppercase tracking-wider text-white sm:w-auto cursor-pointer"
                    >
                      <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
                      <span>Send to Kitchen</span>
                    </button>
                  </div>

                  {recentOrders.length > 0 ? (
                    <div className="border-t border-outline-variant pt-3 text-body-sm text-on-surface-variant">
                      Latest kitchen ticket:{' '}
                      <span className="font-mono text-sky-blue">{recentOrders[0].id}</span> ·{' '}
                      {recentOrders[0].deliveryLocation} (${recentOrders[0].total.toFixed(2)})
                    </div>
                  ) : null}
                </form>
              </>
            )}
          </motion.div>
        </div>
  );
}
