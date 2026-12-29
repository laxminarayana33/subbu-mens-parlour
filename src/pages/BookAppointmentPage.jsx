import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  Scissors,
  Sparkles,
  User,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { TIME_SLOTS } from '../data/defaultData';
import { WhatsAppIcon } from '../components/BrandIcons';
import { LUXURY_EASE, Reveal, SectionHeading } from '../components/Reveal';

const getTodayISO = () => new Date().toISOString().split('T')[0];

function DeliveryStatusCard({ title, recipient, phone, result, dark = false }) {
  const delivered = Boolean(result?.delivered);
  const channelLabel =
    result?.sms?.sent && result?.whatsapp?.sent
      ? 'SMS & WhatsApp'
      : result?.whatsapp?.sent
        ? 'WhatsApp'
        : 'SMS';

  return (
    <div
      className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 shadow-sm ${
        dark
          ? 'bg-[#1C1916] border-[#C8A464]/35 text-[#FAF7F2]'
          : 'bg-white border-[#E7DDD0] text-[#141210]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              delivered
                ? dark
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-emerald-50 text-emerald-700'
                : dark
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-amber-50 text-amber-700'
            }`}
          >
            {delivered ? (
              <CheckCheck className="h-5 w-5" />
            ) : dark ? (
              <Scissors className="h-5 w-5" />
            ) : (
              <WhatsAppIcon className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <span
              className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${
                dark ? 'text-[#DFBE82]' : 'text-[#9C7A3F]'
              }`}
            >
              {title}
            </span>
            <p className="font-serif text-2xl leading-tight truncate">{recipient}</p>
            <p className={`text-xs mt-0.5 ${dark ? 'text-[#CFC4B5]' : 'text-[#6E6459]'}`}>
              {phone}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
            delivered
              ? 'bg-emerald-500/15 text-emerald-600'
              : 'bg-amber-500/15 text-amber-600'
          }`}
        >
          {delivered ? 'Sent' : 'Setup Needed'}
        </span>
      </div>

      {delivered ? (
        <p className={`text-xs font-medium ${dark ? 'text-emerald-400' : 'text-emerald-700'}`}>
          {channelLabel} message sent automatically from Subbu Men&apos;s Parlour.
        </p>
      ) : (
        <p
          className={`text-[11px] leading-relaxed flex items-start gap-1.5 ${
            dark ? 'text-amber-300/90' : 'text-amber-700'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>
            {result?.error || 'Add Meta WhatsApp Cloud API credentials to server/.env to enable automatic sending.'}
          </span>
        </p>
      )}
    </div>
  );
}

export default function BookAppointmentPage() {
  const { services, bookings, siteSettings, createBooking } = useSalon();
  const [searchParams] = useSearchParams();
  const currency = siteSettings.currency || '₹';

  const initialServiceId = useMemo(() => {
    const param = searchParams.get('service');
    if (param && services.some((s) => s.id === param)) return param;
    return services[0]?.id || '';
  }, [searchParams, services]);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const [lastParam, setLastParam] = useState(searchParams.get('service'));
  const currentParam = searchParams.get('service');
  if (currentParam !== lastParam) {
    setLastParam(currentParam);
    if (currentParam && services.some((s) => s.id === currentParam)) {
      setServiceId(currentParam);
    }
  }

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || services[0],
    [services, serviceId]
  );

  const bookedSlotsForDate = useMemo(() => {
    return new Set(
      bookings
        .filter((b) => b.date === date && b.status !== 'Cancelled')
        .map((b) => b.timeSlot)
    );
  }, [bookings, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number so we can send your confirmation SMS.');
      return;
    }
    if (!serviceId) {
      setError('Please select a service type.');
      return;
    }
    if (!date) {
      setError('Please pick your preferred date.');
      return;
    }
    if (!timeSlot) {
      setError('Please choose an available time slot.');
      return;
    }
    if (bookedSlotsForDate.has(timeSlot)) {
      setError('That time slot was just reserved. Please pick another available slot.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createBooking({
        customerName: customerName.trim(),
        phone: phone.trim(),
        serviceId,
        date,
        timeSlot,
        notes: notes.trim(),
      });

      setConfirmation(result);
      setTimeSlot('');
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewBooking = () => {
    setConfirmation(null);
    setCustomerName('');
    setPhone('');
    setNotes('');
    setTimeSlot('');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Header Banner */}
      <section className="relative bg-[#141210] text-[#FAF7F2] pt-32 pb-20 px-5 sm:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(200,164,100,0.18),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl text-center">
          <SectionHeading
            eyebrow="Instant Reservation"
            title="Book Your Appointment"
            subtitle="Enter your name, phone number, service type, and preferred date & time slot. Once you click Book Now, confirmation SMS messages are sent directly to both your phone and the barber's phone."
            dark
          />
        </div>
      </section>

      <section className="py-14 sm:py-20 px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            {confirmation ? (
              /* ─── BOOKING CONFIRMATION TICKET (NO FAKE MESSAGE BUBBLES) ─── */
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
                className="max-w-4xl mx-auto space-y-6"
              >
                <div className="rounded-3xl bg-[#141210] text-[#FAF7F2] border border-[#C8A464]/35 p-8 sm:p-10 shadow-2xl relative overflow-hidden">
                  <div
                    className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
                    aria-hidden="true"
                  />
                  <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400">
                        <CheckCircle2 className="h-7 w-7" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-emerald-400">
                          Service Booked Successfully
                        </p>
                        <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium">
                          Booking Confirmed — {confirmation.booking.id}
                        </h2>
                        <p className="mt-2 text-sm text-[#CFC4B5]">
                          {confirmation.booking.serviceName} on{' '}
                          <span className="text-[#FAF7F2] font-medium">
                            {confirmation.booking.date}
                          </span>{' '}
                          at{' '}
                          <span className="text-[#DFBE82] font-medium">
                            {confirmation.booking.timeSlot}
                          </span>
                          .
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/5 border border-[#C8A464]/25 px-6 py-4 text-left md:text-right shrink-0">
                      <span className="block text-[10px] uppercase tracking-[0.22em] text-[#B8AA99]">
                        Estimated Total
                      </span>
                      <span className="font-serif text-3xl text-[#DFBE82]">
                        {currency}
                        {Number(confirmation.booking.price).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Automatic Real Phone Delivery Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <DeliveryStatusCard
                    title="Customer WhatsApp"
                    recipient={confirmation.booking.customerName}
                    phone={confirmation.booking.phone}
                    result={confirmation.delivery?.customer}
                  />
                  <DeliveryStatusCard
                    title="Barber WhatsApp"
                    recipient={confirmation.booking.barberName}
                    phone={confirmation.booking.barberPhone}
                    result={confirmation.delivery?.barber}
                    dark
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={resetForNewBooking}
                    className="btn-gold rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                  >
                    Book Another Appointment
                  </button>
                  <Link
                    to="/services"
                    className="rounded-full border border-[#141210]/25 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#141210] hover:border-[#C8A464] hover:text-[#9C7A3F] transition-colors"
                  >
                    Explore Services
                  </Link>
                </div>
              </motion.div>
            ) : (
              /* ─── BOOKING FORM + LIVE SUMMARY ─── */
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: LUXURY_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <form
                  onSubmit={handleSubmit}
                  className="lg:col-span-8 rounded-3xl bg-white border border-[#E7DDD0] shadow-xl p-6 sm:p-10 space-y-7"
                  noValidate
                >
                  <div>
                    <h2 className="font-serif text-3xl font-medium text-[#141210]">
                      Reserve Your Chair
                    </h2>
                    <p className="mt-1 text-sm text-[#6E6459]">
                      Fill in your details below — confirmation SMS messages are sent directly to your phone and the barber’s phone.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  {/* Name & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-2">
                        <User className="h-3.5 w-3.5 text-[#9C7A3F]" />
                        Full Name *
                      </span>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g., Rohan Sharma"
                        className="w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#141210] placeholder:text-[#9E9284] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-2">
                        <Phone className="h-3.5 w-3.5 text-[#9C7A3F]" />
                        Phone Number *
                      </span>
                      <input
                        type="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98480 00000"
                        className="w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#141210] placeholder:text-[#9E9284] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
                      />
                    </label>
                  </div>

                  {/* Service Type & Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-2">
                        <Sparkles className="h-3.5 w-3.5 text-[#9C7A3F]" />
                        Service Type *
                      </span>
                      <select
                        value={serviceId}
                        onChange={(e) => setServiceId(e.target.value)}
                        className="w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#141210] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
                      >
                        {services.map((srv) => (
                          <option key={srv.id} value={srv.id}>
                            {srv.name} ({currency}
                            {Number(srv.price).toLocaleString()} · {srv.duration})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-2">
                        <CalendarDays className="h-3.5 w-3.5 text-[#9C7A3F]" />
                        Select Date *
                      </span>
                      <input
                        type="date"
                        required
                        min={getTodayISO()}
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setTimeSlot('');
                        }}
                        className="w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#141210] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
                      />
                    </label>
                  </div>

                  {/* Time Slots */}
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349]">
                        <Clock className="h-3.5 w-3.5 text-[#9C7A3F]" />
                        Select Time Slot *
                      </span>
                      <span className="text-[11px] text-[#8E8376]">
                        {TIME_SLOTS.length - bookedSlotsForDate.size} slots open
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const isBooked = bookedSlotsForDate.has(slot);
                        const isSelected = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setTimeSlot(slot)}
                            className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition-all border ${
                              isBooked
                                ? 'bg-[#F3EDE3] border-[#E7DDD0] text-[#A89E92] line-through cursor-not-allowed'
                                : isSelected
                                  ? 'bg-[#141210] border-[#141210] text-[#DFBE82] shadow-md scale-[1.02] cursor-pointer'
                                  : 'bg-[#FAF7F2] border-[#DDD1C1] text-[#1C1916] hover:border-[#C8A464] hover:bg-white cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Notes */}
                  <label className="block">
                    <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-2">
                      Styling Notes (Optional)
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any preferred fade style, beard length, or special occasion notes..."
                      className="w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#141210] placeholder:text-[#9E9284] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.22em] shadow-lg cursor-pointer disabled:opacity-75"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{submitting ? 'Booking & Sending SMS...' : 'Book Now'}</span>
                  </button>
                </form>

                {/* Sticky Live Summary Panel */}
                <Reveal className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl bg-[#141210] text-[#FAF7F2] border border-[#C8A464]/25 overflow-hidden shadow-2xl">
                  {selectedService?.image && (
                    <div className="relative aspect-[16/10] bg-[#27231F]">
                      <img
                        src={selectedService.image}
                        alt={selectedService.name}
                        className="h-full w-full object-cover opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFBE82]">
                        Your Selection
                      </span>
                    </div>
                  )}

                  <div className="p-6 space-y-5">
                    <div>
                      <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#FAF7F2]">
                        {selectedService?.name || 'Choose a Service'}
                      </h3>
                      <p className="mt-1 text-xs text-[#CFC4B5]">
                        {selectedService?.duration} · {selectedService?.category}
                      </p>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#B8AA99]">Date</span>
                        <span className="text-[#FAF7F2] font-medium">{date || '—'}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#B8AA99]">Time Slot</span>
                        <span className="text-[#DFBE82] font-medium">
                          {timeSlot || 'Not picked yet'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-end justify-between">
                      <span className="text-xs uppercase tracking-[0.2em] text-[#B8AA99]">
                        Estimated Fee
                      </span>
                      <span className="font-serif text-3xl text-[#DFBE82]">
                        {currency}
                        {Number(selectedService?.price || 0).toLocaleString()}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white/5 border border-[#C8A464]/20 p-3.5 text-xs text-[#CFC4B5] leading-relaxed">
                      <strong className="text-[#DFBE82] block mb-0.5">
                        Direct SMS Notification
                      </strong>
                      Confirmation messages are sent directly to <span className="text-[#FAF7F2]">your phone</span> and{' '}
                      <span className="text-[#FAF7F2]">the barber’s phone</span> when booked.
                    </div>
                  </div>
                </Reveal>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
