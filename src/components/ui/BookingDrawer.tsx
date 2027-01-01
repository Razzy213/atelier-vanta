import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, X } from 'lucide-react';
import {
  DETAILING_SERVICES,
  STUDIO_WRAP_OPTIONS,
  VEHICLE_TIERS,
  getWrapById,
  type ServiceId,
  type VehicleTypeId,
  type WrapFinishId,
} from '../../data/services';
import { useExperienceStore } from '../../store/experienceStore';

interface BookingPayload {
  bookingReference: string;
  studio: string;
  timestamp: string;
  vehicle: {
    type: VehicleTypeId;
    label: string;
    modelName: string;
  };
  services: Array<{
    id: ServiceId;
    nameDe: string;
    nameEn: string;
    estimatedPriceEur: number;
    estimatedHours: number;
  }>;
  wrapConfiguration: {
    finishId: WrapFinishId;
    finishName: string;
    filmSpec: string;
    priceDeltaEur: number;
  } | null;
  estimate: {
    totalPriceEur: number;
    totalHours: number;
    currency: 'EUR';
  };
  appointment: {
    preferredDate: string;
    dropOffWindow: string;
  };
  client: {
    fullName: string;
    email: string;
    phone: string;
    notes: string;
  };
}

const TIME_WINDOWS = ['08:30 Morning Intake', '13:00 Midday Intake', '17:30 Evening Key-Drop'];

function getDefaultDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().split('T')[0];
}

export function BookingDrawer() {
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const setBookingOpen = useExperienceStore((s) => s.setBookingOpen);
  const selectedWrapId = useExperienceStore((s) => s.selectedWrapId);
  const hasUserSelectedWrap = useExperienceStore((s) => s.hasUserSelectedWrap);
  const selectWrap = useExperienceStore((s) => s.selectWrap);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [vehicleType, setVehicleType] = useState<VehicleTypeId>('coupe');
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(['wash', 'polish']);
  const [preferredDate, setPreferredDate] = useState<string>(getDefaultDateString);
  const [dropOffWindow, setDropOffWindow] = useState<string>(TIME_WINDOWS[0]);
  const [vehicleModel, setVehicleModel] = useState<string>('Porsche 911 Carrera GTS');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedPayload, setConfirmedPayload] = useState<BookingPayload | null>(null);
  const [copied, setCopied] = useState(false);

  // Pre-fill 'wrap' service automatically if the user selected a 3D wrap finish in Section 3
  useEffect(() => {
    if (bookingOpen && hasUserSelectedWrap) {
      setSelectedServices((prev) => (prev.includes('wrap') ? prev : [...prev, 'wrap']));
    }
  }, [bookingOpen, hasUserSelectedWrap]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!bookingOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBookingOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookingOpen, setBookingOpen]);

  const activeTier = VEHICLE_TIERS.find((v) => v.id === vehicleType) ?? VEHICLE_TIERS[0];
  const activeWrap = getWrapById(
    selectedWrapId === 'factory-obsidian' ? 'obsidian-satin' : selectedWrapId
  );

  const estimate = useMemo(() => {
    let price = 0;
    let hours = 0;
    for (const id of selectedServices) {
      const svc = DETAILING_SERVICES.find((s) => s.id === id);
      if (!svc) continue;
      price += Math.round((svc.basePriceEur * activeTier.priceMultiplier) / 10) * 10;
      hours += svc.baseHours * activeTier.durationMultiplier;
      if (id === 'wrap') {
        price += activeWrap.priceDeltaEur;
      }
    }
    return {
      price,
      hours: Math.round(hours * 2) / 2,
    };
  }, [selectedServices, activeTier, activeWrap]);

  const toggleService = (id: ServiceId) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitBooking = () => {
    if (!fullName.trim() || !email.trim() || !email.includes('@')) {
      setFormError('Please enter your name and a valid email address to reserve your bay.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose a preferred drop-off date.');
      return;
    }
    setFormError(null);

    const refCode = `VNT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const includesWrap = selectedServices.includes('wrap');

    const payload: BookingPayload = {
      bookingReference: refCode,
      studio: 'ATELIER VANTA — BAY 01',
      timestamp: new Date().toISOString(),
      vehicle: {
        type: activeTier.id,
        label: activeTier.label,
        modelName: vehicleModel.trim() || activeTier.label,
      },
      services: selectedServices.map((id) => {
        const svc = DETAILING_SERVICES.find((s) => s.id === id)!;
        return {
          id: svc.id,
          nameDe: svc.nameDe,
          nameEn: svc.nameEn,
          estimatedPriceEur:
            Math.round((svc.basePriceEur * activeTier.priceMultiplier) / 10) * 10 +
            (id === 'wrap' ? activeWrap.priceDeltaEur : 0),
          estimatedHours: Math.round(svc.baseHours * activeTier.durationMultiplier * 2) / 2,
        };
      }),
      wrapConfiguration: includesWrap
        ? {
            finishId: activeWrap.id,
            finishName: activeWrap.name,
            filmSpec: activeWrap.filmSpec,
            priceDeltaEur: activeWrap.priceDeltaEur,
          }
        : null,
      estimate: {
        totalPriceEur: estimate.price,
        totalHours: estimate.hours,
        currency: 'EUR',
      },
      appointment: {
        preferredDate,
        dropOffWindow,
      },
      client: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
      },
    };

    // Clean backend-ready JSON payload logged to console
    console.group('[ATELIER VANTA] Confirmed Booking JSON Payload');
    console.log(JSON.stringify(payload, null, 2));
    console.groupEnd();

    setConfirmedPayload(payload);
    setStep(4);
  };

  const handleCopyPayload = async () => {
    if (!confirmedPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(confirmedPayload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-secure context; JSON is already logged to console
    }
  };

  const handleResetAndClose = () => {
    setBookingOpen(false);
    window.setTimeout(() => {
      if (step === 4) {
        setStep(1);
        setConfirmedPayload(null);
      }
    }, 350);
  };

  return (
    <div
      className={`fixed inset-0 z-40 transition-all duration-500 ${
        bookingOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
      }`}
      aria-hidden={!bookingOpen}
    >
      {/* Dim Obsidian Backdrop */}
      <div
        onClick={handleResetAndClose}
        className={`absolute inset-0 bg-[#050505]/65 backdrop-blur-[4px] transition-opacity duration-500 ${
          bookingOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-Over Glassmorphic Matte Charcoal Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Book Your Detail"
        className={`fixed top-0 right-0 h-full w-full max-w-[min(480px,100vw)] glass-panel-strong border-l border-[#F2EFE9]/10 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          bookingOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#F2EFE9]/10 flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E59A38]">
              ATELIER VANTA // BAY RESERVATION
            </div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#F2EFE9] mt-1">
              BOOK YOUR DETAIL
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close booking drawer"
            className="p-2 rounded-[2px] border border-[#F2EFE9]/10 text-[#8A8782] hover:text-[#F2EFE9] hover:border-[#E59A38]/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Minimal Step Progress Bar */}
        <div className="px-6 py-3 border-b border-[#F2EFE9]/8 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.18em] uppercase">
          {[
            { num: 1, label: '01 VEHICLE' },
            { num: 2, label: '02 SERVICES' },
            { num: 3, label: '03 SCHEDULE' },
            { num: 4, label: '04 CONFIRM' },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex-1 pb-1.5 border-b transition-colors ${
                step === s.num
                  ? 'border-[#E59A38] text-[#F2EFE9]'
                  : step > s.num
                    ? 'border-[#9A6324] text-[#E59A38]'
                    : 'border-[#F2EFE9]/10 text-[#8A8782]/60'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5" data-lenis-prevent>
          {/* STEP 1: VEHICLE TYPE */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782]">
                  STEP 01 · SELECT CHASSIS CLASS
                </p>
                <p className="font-sans text-sm text-[#F2EFE9]/80 mt-1">
                  Pricing and bay hours calibrate automatically to surface area and panel complexity.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {VEHICLE_TIERS.map((tier, idx) => {
                  const active = vehicleType === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setVehicleType(tier.id)}
                      className={`p-4 rounded-[2px] border text-left transition-all ${
                        active
                          ? 'border-[#E59A38] bg-[#E59A38]/12 shadow-[0_0_25px_rgba(229,154,56,0.14)]'
                          : 'border-[#F2EFE9]/10 bg-[#0C0C0D]/70 hover:border-[#F2EFE9]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.2em] uppercase">
                        <span className="text-[#E59A38]">CLASS 0{idx + 1}</span>
                        <span className="text-[#8A8782]">×{tier.priceMultiplier.toFixed(2)}</span>
                      </div>
                      <div className="font-display text-lg font-bold text-[#F2EFE9] mt-2">
                        {tier.label}
                      </div>
                      <div className="font-sans text-xs text-[#8A8782] mt-0.5">{tier.subtitle}</div>
                      <div className="font-mono text-[10px] text-[#F2EFE9]/55 mt-3 pt-2.5 border-t border-[#F2EFE9]/8">
                        {tier.examples}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <label className="block font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782] mb-2">
                  VEHICLE MAKE &amp; MODEL
                </label>
                <input
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. Porsche 911 GT3 (992)"
                  className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3.5 py-2.5 rounded-[2px] font-sans text-sm text-[#F2EFE9] placeholder:text-[#8A8782]/50"
                />
              </div>
            </div>
          )}

          {/* STEP 2: MULTI-SELECT 5 SERVICES + PRE-FILLED WRAP FINISH */}
          {step === 2 && (
            <div className="space-y-3.5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782]">
                  STEP 02 · CURATE YOUR TREATMENT ({activeTier.label})
                </p>
                <p className="font-sans text-xs text-[#8A8782] mt-1">
                  Combine any of our 5 studio disciplines. Wrap choice syncs directly with your live
                  3D configuration.
                </p>
              </div>

              <div className="space-y-2.5">
                {DETAILING_SERVICES.map((svc) => {
                  const checked = selectedServices.includes(svc.id);
                  const svcPrice =
                    Math.round((svc.basePriceEur * activeTier.priceMultiplier) / 10) * 10 +
                    (svc.id === 'wrap' ? activeWrap.priceDeltaEur : 0);
                  const svcHours =
                    Math.round(svc.baseHours * activeTier.durationMultiplier * 2) / 2;

                  return (
                    <div
                      key={svc.id}
                      className={`rounded-[2px] border transition-all ${
                        checked
                          ? 'border-[#E59A38]/80 bg-[#E59A38]/10'
                          : 'border-[#F2EFE9]/10 bg-[#0C0C0D]/65 hover:border-[#F2EFE9]/25'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleService(svc.id)}
                        className="w-full p-3.5 text-left flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-[1px] border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#E59A38] border-[#E59A38] text-[#050505]'
                                : 'border-[#F2EFE9]/25 bg-transparent'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <div>
                            <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#E59A38]">
                              {svc.code} · {svc.nameEn}
                            </div>
                            <div className="font-sans text-sm font-semibold text-[#F2EFE9]">
                              {svc.nameDe}
                            </div>
                            <div className="font-sans text-xs text-[#8A8782] mt-0.5 leading-snug">
                              {svc.tagline}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 font-mono">
                          <div className="text-xs font-semibold text-[#F2EFE9]">
                            €{svcPrice.toLocaleString('de-DE')}
                          </div>
                          <div className="text-[10px] text-[#8A8782]">{svcHours}h</div>
                        </div>
                      </button>

                      {/* Pre-filled 3D Wrap Finish Sub-selector when Folierung is checked */}
                      {svc.id === 'wrap' && checked && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-[#F2EFE9]/10">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#E59A38]">
                              {hasUserSelectedWrap
                                ? 'PRE-FILLED FROM 3D WRAP STUDIO'
                                : 'SELECTED WRAP FILM'}
                            </span>
                            <span className="font-mono text-[10px] text-[#F2EFE9]">
                              {activeWrap.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {STUDIO_WRAP_OPTIONS.map((w) => (
                              <button
                                key={w.id}
                                type="button"
                                onClick={() => selectWrap(w.id)}
                                title={w.name}
                                className={`h-6 flex-1 rounded-[1px] border transition-all ${
                                  activeWrap.id === w.id
                                    ? 'border-[#E59A38] ring-1 ring-[#E59A38]'
                                    : 'border-[#F2EFE9]/15 opacity-70 hover:opacity-100'
                                }`}
                                style={{
                                  background: `linear-gradient(135deg, ${w.swatchHex}, ${w.swatchSecondaryHex})`,
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: DATE & CONTACT INFO */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782]">
                  STEP 03 · SCHEDULE &amp; CLIENT BRIEF
                </p>
                <p className="font-sans text-xs text-[#8A8782] mt-1">
                  Our lead detailer confirms bay availability and bespoke prep notes within 2 hours.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                    PREFERRED DROP-OFF DATE
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3 py-2.5 rounded-[2px] font-mono text-xs text-[#F2EFE9] [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                    INTAKE WINDOW
                  </label>
                  <select
                    value={dropOffWindow}
                    onChange={(e) => setDropOffWindow(e.target.value)}
                    className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3 py-2.5 rounded-[2px] font-mono text-xs text-[#F2EFE9]"
                  >
                    {TIME_WINDOWS.map((win) => (
                      <option key={win} value={win} className="bg-[#0C0C0D]">
                        {win}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                  FULL NAME *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maximilian Keller"
                  className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3.5 py-2.5 rounded-[2px] font-sans text-sm text-[#F2EFE9] placeholder:text-[#8A8782]/45"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="m.keller@domain.de"
                    className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3.5 py-2.5 rounded-[2px] font-sans text-sm text-[#F2EFE9] placeholder:text-[#8A8782]/45"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                    PHONE / WHATSAPP
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+49 170 482 1900"
                    className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3.5 py-2.5 rounded-[2px] font-sans text-sm text-[#F2EFE9] placeholder:text-[#8A8782]/45"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] tracking-[0.18em] uppercase text-[#8A8782] mb-1.5">
                  PAINT / SURFACE NOTES (OPTIONAL)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Stone chips on front bumper, track rubber residue, existing ceramic coat..."
                  className="w-full bg-[#0C0C0D] border border-[#F2EFE9]/12 focus:border-[#E59A38] outline-none px-3.5 py-2.5 rounded-[2px] font-sans text-xs text-[#F2EFE9] placeholder:text-[#8A8782]/45 resize-none"
                />
              </div>

              {formError && (
                <div className="p-3 rounded-[2px] border border-[#E59A38]/60 bg-[#E59A38]/10 font-mono text-[11px] text-[#E59A38]">
                  {formError}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: ANIMATED CONFIRMATION STATE */}
          {step === 4 && confirmedPayload && (
            <div className="py-4 space-y-5">
              <div className="flex flex-col items-center text-center py-4">
                <div className="w-16 h-16 rounded-[2px] border border-[#E59A38] bg-[#E59A38]/15 flex items-center justify-center shadow-[0_0_45px_rgba(229,154,56,0.35)]">
                  <Check className="w-8 h-8 text-[#E59A38] stroke-[2.2]" />
                </div>
                <div className="mt-5 font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38]">
                  REF // {confirmedPayload.bookingReference}
                </div>
                <h3 className="mt-1.5 font-display text-3xl font-extrabold uppercase tracking-tight text-[#F2EFE9]">
                  YOU&apos;RE BOOKED.
                </h3>
                <p className="mt-2 font-sans text-xs text-[#8A8782] max-w-xs leading-relaxed">
                  Bay 01 is provisionally locked for{' '}
                  <span className="text-[#F2EFE9]">{confirmedPayload.appointment.preferredDate}</span>{' '}
                  ({confirmedPayload.appointment.dropOffWindow}). Full JSON payload logged to console.
                </p>
              </div>

              {/* Clean Reservation Summary */}
              <div className="border border-[#F2EFE9]/10 bg-[#0C0C0D]/80 rounded-[2px] p-4 space-y-2.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#8A8782]">VEHICLE</span>
                  <span className="text-[#F2EFE9]">{confirmedPayload.vehicle.modelName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A8782]">SERVICES</span>
                  <span className="text-[#F2EFE9]">{confirmedPayload.services.length} SELECTED</span>
                </div>
                {confirmedPayload.wrapConfiguration && (
                  <div className="flex justify-between">
                    <span className="text-[#8A8782]">WRAP FILM</span>
                    <span className="text-[#E59A38]">
                      {confirmedPayload.wrapConfiguration.finishName}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2.5 border-t border-[#F2EFE9]/10 text-xs">
                  <span className="text-[#8A8782]">ESTIMATED TOTAL</span>
                  <span className="text-[#E59A38] font-semibold">
                    €{confirmedPayload.estimate.totalPriceEur.toLocaleString('de-DE')} ·{' '}
                    {confirmedPayload.estimate.totalHours}H
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="w-full py-2.5 rounded-[2px] border border-[#F2EFE9]/12 hover:border-[#E59A38]/50 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782] hover:text-[#F2EFE9] flex items-center justify-center gap-2 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'JSON PAYLOAD COPIED' : 'COPY BACKEND JSON PAYLOAD'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Sticky Live Price & Duration Footer */}
        <div className="px-6 py-4 border-t border-[#F2EFE9]/10 bg-[#0C0C0D]/90 space-y-3.5">
          {step < 4 && (
            <div className="flex items-end justify-between">
              <div>
                <div className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#8A8782]">
                  DYNAMIC ESTIMATE ({selectedServices.length} SVC)
                </div>
                <div className="font-display text-2xl font-extrabold text-[#F2EFE9] tabular-nums">
                  €{estimate.price.toLocaleString('de-DE')}
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#8A8782]">
                  STUDIO BAY TIME
                </div>
                <div className="text-sm text-[#E59A38] tabular-nums">
                  {estimate.hours} HRS{' '}
                  {estimate.hours >= 10 && `(~${Math.ceil(estimate.hours / 8)} DAYS)`}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            {step > 1 && step < 4 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="px-4 py-3 rounded-[2px] border border-[#F2EFE9]/15 text-[#F2EFE9] hover:border-[#F2EFE9]/35 font-mono text-[10px] tracking-[0.18em] uppercase flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BACK</span>
              </button>
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 py-3.5 rounded-[2px] bg-[#E59A38] hover:bg-[#f1ab4c] text-[#050505] font-mono text-[11px] font-semibold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <span>SELECT SERVICES</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                disabled={selectedServices.length === 0}
                onClick={() => setStep(3)}
                className="flex-1 py-3.5 rounded-[2px] bg-[#E59A38] hover:bg-[#f1ab4c] disabled:opacity-40 disabled:cursor-not-allowed text-[#050505] font-mono text-[11px] font-semibold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <span>SCHEDULE DROP-OFF</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleSubmitBooking}
                className="flex-1 py-3.5 rounded-[2px] bg-[#E59A38] hover:bg-[#f1ab4c] text-[#050505] font-mono text-[11px] font-semibold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <span>CONFIRM RESERVATION</span>
                <Check className="w-4 h-4" />
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                onClick={handleResetAndClose}
                className="flex-1 py-3.5 rounded-[2px] bg-[#F2EFE9] hover:bg-[#E59A38] text-[#050505] font-mono text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors"
              >
                RETURN TO STUDIO
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
