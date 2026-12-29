import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_BOOKINGS,
  DEFAULT_GALLERY,
  DEFAULT_MESSAGE_LOG,
  DEFAULT_MILESTONES,
  DEFAULT_OWNER,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEAM,
  DEFAULT_TRACK_RECORD,
} from '../data/defaultData';

const STORAGE_KEY = 'subbu_mens_parlour_v2';

const buildInitialState = () => ({
  siteSettings: DEFAULT_SITE_SETTINGS,
  services: DEFAULT_SERVICES,
  gallery: DEFAULT_GALLERY,
  owner: DEFAULT_OWNER,
  trackRecord: DEFAULT_TRACK_RECORD,
  milestones: DEFAULT_MILESTONES,
  team: DEFAULT_TEAM,
  bookings: DEFAULT_BOOKINGS,
  messageLog: DEFAULT_MESSAGE_LOG,
});

const fixImg = (url) =>
  typeof url === 'string' && url.startsWith('/images/') ? `.${url}` : url;

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw);
    const mergedSettings = { ...DEFAULT_SITE_SETTINGS, ...(parsed.siteSettings || {}) };
    mergedSettings.heroImage = fixImg(mergedSettings.heroImage);
    if (
      !mergedSettings.address ||
      mergedSettings.address.includes('Jubilee Hills')
    ) {
      mergedSettings.address = DEFAULT_SITE_SETTINGS.address;
      mergedSettings.cityShort = DEFAULT_SITE_SETTINGS.cityShort;
    }
    if (
      !mergedSettings.phone ||
      mergedSettings.phone.replace(/\D/g, '').endsWith('9848022419')
    ) {
      mergedSettings.phone = DEFAULT_SITE_SETTINGS.phone;
    }
    const adminDigits = String(mergedSettings.adminPhone || '').replace(/\D/g, '').slice(-10);
    if (!adminDigits || adminDigits === '9848077810') {
      mergedSettings.adminPhone = DEFAULT_SITE_SETTINGS.adminPhone;
    }
    const barberDigits = String(mergedSettings.barberNotificationPhone || '').replace(/\D/g, '').slice(-10);
    if (!barberDigits || barberDigits === '9848077810') {
      mergedSettings.barberNotificationPhone = DEFAULT_SITE_SETTINGS.barberNotificationPhone;
    }
    const mergedOwner = { ...DEFAULT_OWNER, ...(parsed.owner || {}) };
    mergedOwner.photo = fixImg(mergedOwner.photo);
    if (mergedOwner.location?.includes('Hyderabad')) {
      mergedOwner.location = DEFAULT_OWNER.location;
    }
    if (
      !mergedOwner.phone ||
      mergedOwner.phone.replace(/\D/g, '').endsWith('9848022419')
    ) {
      mergedOwner.phone = DEFAULT_OWNER.phone;
    }
    return {
      ...buildInitialState(),
      ...parsed,
      siteSettings: mergedSettings,
      owner: mergedOwner,
      services: (parsed.services || DEFAULT_SERVICES).map((s) => ({ ...s, image: fixImg(s.image) })),
      gallery: (parsed.gallery || DEFAULT_GALLERY).map((g) => ({ ...g, image: fixImg(g.image) })),
      team: (parsed.team || DEFAULT_TEAM).map((t) => ({ ...t, image: fixImg(t.image) })),
    };
  } catch {
    return buildInitialState();
  }
};

const SalonContext = createContext(null);

export function SalonProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors if very large base64 images are added
    }
  }, [state]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(({ title, message, tone = 'gold', duration = 5000 }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, tone }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
    return id;
  }, []);

  // --- Site Settings ---
  const updateSiteSettings = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      siteSettings: { ...prev.siteSettings, ...updates },
    }));
    pushToast({ title: 'Settings Saved', message: 'Site content updated live across all pages.' });
  }, [pushToast]);

  // --- Services CRUD ---
  const addService = useCallback((service) => {
    const newItem = {
      ...service,
      id: `srv-${Date.now()}`,
      price: Number(service.price) || 0,
    };
    setState((prev) => ({ ...prev, services: [newItem, ...prev.services] }));
    pushToast({ title: 'Service Added', message: `"${newItem.name}" is now live.` });
    return newItem;
  }, [pushToast]);

  const updateService = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === id ? { ...s, ...updates, price: updates.price !== undefined ? Number(updates.price) : s.price } : s
      ),
    }));
    pushToast({ title: 'Service Updated', message: 'Changes reflected immediately.' });
  }, [pushToast]);

  const deleteService = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
    pushToast({ title: 'Service Removed', message: 'Service deleted from catalog.', tone: 'neutral' });
  }, [pushToast]);

  // --- Gallery CRUD ---
  const addGalleryItem = useCallback((item) => {
    const newItem = {
      ...item,
      id: `gal-${Date.now()}`,
    };
    setState((prev) => ({ ...prev, gallery: [newItem, ...prev.gallery] }));
    pushToast({ title: 'Photo Added', message: `"${newItem.title}" added to the gallery.` });
    return newItem;
  }, [pushToast]);

  const updateGalleryItem = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
    pushToast({ title: 'Gallery Updated', message: 'Gallery item saved.' });
  }, [pushToast]);

  const deleteGalleryItem = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
    pushToast({ title: 'Photo Removed', message: 'Image removed from gallery.', tone: 'neutral' });
  }, [pushToast]);

  // --- Owner / Track Record / Milestones / Team ---
  const updateOwner = useCallback((updates) => {
    setState((prev) => ({ ...prev, owner: { ...prev.owner, ...updates } }));
    pushToast({ title: 'Owner Profile Updated', message: 'About Us page refreshed.' });
  }, [pushToast]);

  const addTrackRecord = useCallback((item) => {
    setState((prev) => ({
      ...prev,
      trackRecord: [...prev.trackRecord, { ...item, id: `tr-${Date.now()}` }],
    }));
    pushToast({ title: 'Stat Added', message: 'Track record metric added.' });
  }, [pushToast]);

  const updateTrackRecord = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      trackRecord: prev.trackRecord.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
    pushToast({ title: 'Stat Updated', message: 'Track record metric saved.' });
  }, [pushToast]);

  const deleteTrackRecord = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      trackRecord: prev.trackRecord.filter((r) => r.id !== id),
    }));
    pushToast({ title: 'Stat Removed', message: 'Metric removed.', tone: 'neutral' });
  }, [pushToast]);

  const addMilestone = useCallback((item) => {
    setState((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { ...item, id: `ms-${Date.now()}` }],
    }));
    pushToast({ title: 'Milestone Added', message: 'Timeline updated.' });
  }, [pushToast]);

  const deleteMilestone = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id),
    }));
    pushToast({ title: 'Milestone Removed', message: 'Timeline entry removed.', tone: 'neutral' });
  }, [pushToast]);

  const addTeamMember = useCallback((member) => {
    setState((prev) => ({
      ...prev,
      team: [...prev.team, { ...member, id: `tm-${Date.now()}` }],
    }));
    pushToast({ title: 'Stylist Added', message: `"${member.name}" added to the team.` });
  }, [pushToast]);

  const deleteTeamMember = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.filter((t) => t.id !== id),
    }));
    pushToast({ title: 'Stylist Removed', message: 'Team member removed.', tone: 'neutral' });
  }, [pushToast]);

  // --- Booking + Real Dual Notification Dispatch (Customer + Barber) ---
  const createBooking = useCallback(
    async ({ customerName, phone, serviceId, date, timeSlot, notes }) => {
      const refNum = `SMP-${Math.floor(1100 + Math.random() * 8899)}`;
      const service = state.services.find((s) => s.id === serviceId) || state.services[0];
      const barber = state.team[0] || {
        id: 'default',
        name: state.owner?.name || 'Master Barber',
        phone: state.siteSettings.barberNotificationPhone,
      };
      const barberPhone = state.siteSettings.barberNotificationPhone || barber.phone;
      const sentAt = new Date().toISOString();

      const customerMessage = `Hi ${customerName}\nyour appointment booked successfully at ${timeSlot} on ${date}\nThank you from ${state.siteSettings.brandName}`;
      const barberMessage = `New Service Booked! Customer ${customerName} (${phone}) booked "${service?.name}" on ${date} at ${timeSlot}. Ref: ${refNum}.${notes ? ` Note: "${notes}"` : ''}`;

      const toWaDigits = (val) => {
        const raw = String(val || '').trim();
        const d = raw.replace(/\D/g, '');
        if (!d) return '';
        if (raw.startsWith('+') && d.length >= 10) return d;
        if (d.length === 10) return `91${d}`;
        if (d.length === 11 && d.startsWith('0')) return `91${d.slice(1)}`;
        return d;
      };

      const customerWaLink = `https://wa.me/${toWaDigits(phone)}?text=${encodeURIComponent(customerMessage)}`;
      const barberWaLink = `https://wa.me/${toWaDigits(barberPhone)}?text=${encodeURIComponent(barberMessage)}`;

      let delivery = {
        reachable: false,
        configured: false,
        customer: { delivered: false, waLink: customerWaLink, error: 'Notification server unreachable.' },
        barber: { delivered: false, waLink: barberWaLink, error: 'Notification server unreachable.' },
      };

      try {
        const res = await fetch('/api/bookings/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            refNum,
            customerName,
            customerPhone: phone,
            barberPhone,
            serviceName: service?.name || 'Grooming Service',
            date,
            timeSlot,
            price: service?.price || 0,
            notes: notes || '',
            brandName: state.siteSettings.brandName,
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data) {
          delivery = {
            reachable: true,
            configured: Boolean(data.configured),
            customer: {
              delivered: Boolean(data.customer?.delivered),
              sms: data.customer?.sms || null,
              whatsapp: data.customer?.whatsapp || null,
              waLink: data.customer?.waLink || customerWaLink,
              error: data.customer?.sms?.error || data.customer?.whatsapp?.error || null,
            },
            barber: {
              delivered: Boolean(data.barber?.delivered),
              sms: data.barber?.sms || null,
              whatsapp: data.barber?.whatsapp || null,
              waLink: data.barber?.waLink || barberWaLink,
              error: data.barber?.sms?.error || data.barber?.whatsapp?.error || null,
            },
          };
        } else if (data?.error) {
          delivery.customer.error = data.error;
          delivery.barber.error = data.error;
        }
      } catch {
        // Server not started yet; wa.me links remain ready
      }

      const customerStatus = delivery.customer.delivered
        ? 'Sent'
        : delivery.configured
          ? 'Failed'
          : 'Not Configured';
      const barberStatus = delivery.barber.delivered
        ? 'Sent'
        : delivery.configured
          ? 'Failed'
          : 'Not Configured';

      const booking = {
        id: refNum,
        customerName,
        phone,
        serviceId: service?.id || '',
        serviceName: service?.name || 'Grooming Service',
        price: service?.price || 0,
        barberId: barber.id,
        barberName: barber.name,
        barberPhone,
        date,
        timeSlot,
        notes: notes || '',
        status: 'Confirmed',
        createdAt: sentAt,
        customerMessage,
        barberMessage,
        customerDeliveryStatus: customerStatus,
        barberDeliveryStatus: barberStatus,
      };

      const customerLog = {
        id: `msg-${Date.now()}-c`,
        bookingId: refNum,
        recipientType: 'Customer',
        recipientName: customerName,
        recipientPhone: phone,
        channel: delivery.customer.whatsapp?.sent ? 'SMS & WhatsApp' : 'SMS',
        body: customerMessage,
        sentAt,
        status: customerStatus,
        error: delivery.customer.error || null,
      };

      const barberLog = {
        id: `msg-${Date.now()}-b`,
        bookingId: refNum,
        recipientType: 'Barber',
        recipientName: barber.name,
        recipientPhone: barberPhone,
        channel: delivery.barber.whatsapp?.sent ? 'SMS & WhatsApp' : 'SMS',
        body: barberMessage,
        sentAt,
        status: barberStatus,
        error: delivery.barber.error || null,
      };

      setState((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
        messageLog: [barberLog, customerLog, ...prev.messageLog],
      }));

      if (delivery.customer.delivered && delivery.barber.delivered) {
        pushToast({
          title: 'SMS Sent to Customer & Barber',
          message: `Booking ${refNum} confirmed — check your phone for the confirmation message.`,
          tone: 'emerald',
          duration: 6000,
        });
      } else {
        pushToast({
          title: `Booking Saved (${refNum})`,
          message: delivery.customer.error || 'SMS server not configured yet — add Twilio keys to server/.env.',
          tone: 'neutral',
          duration: 7000,
        });
      }

      return { booking, delivery, customerLog, barberLog };
    },
    [state.services, state.team, state.owner?.name, state.siteSettings, pushToast]
  );

  const updateBookingStatus = useCallback((id, status) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
    pushToast({ title: 'Booking Updated', message: `Booking ${id} marked as ${status}.` });
  }, [pushToast]);

  const deleteBooking = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== id),
    }));
    pushToast({ title: 'Booking Deleted', message: `Removed booking ${id}.`, tone: 'neutral' });
  }, [pushToast]);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(buildInitialState());
    pushToast({ title: 'Reset Complete', message: 'All website data restored to studio defaults.' });
  }, [pushToast]);

  return (
    <SalonContext.Provider
      value={{
        ...state,
        toasts,
        pushToast,
        dismissToast,
        updateSiteSettings,
        addService,
        updateService,
        deleteService,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        updateOwner,
        addTrackRecord,
        updateTrackRecord,
        deleteTrackRecord,
        addMilestone,
        deleteMilestone,
        addTeamMember,
        deleteTeamMember,
        createBooking,
        updateBookingStatus,
        deleteBooking,
        resetAllData,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
