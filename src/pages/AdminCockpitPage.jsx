import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  CheckCheck,
  Edit3,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Save,
  Scissors,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { IMAGE_PRESETS } from '../data/defaultData';
import AdminAuthGate, { clearAdminSession } from '../components/AdminAuthGate';
import ModalDialog from '../components/ModalDialog';
import { LUXURY_EASE } from '../components/Reveal';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'services', label: 'Services', icon: Scissors },
  { id: 'gallery', label: 'Gallery', icon: ImagePlus },
  { id: 'about', label: 'About & Owner', icon: UserCheck },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'messages', label: 'Message Log', icon: MessageSquare },
];

const inputClass =
  'w-full rounded-xl border border-[#DDD1C1] bg-[#FAF7F2]/70 px-3.5 py-2.5 text-sm text-[#141210] placeholder:text-[#9E9284] focus:outline-none focus:bg-white focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20';
const labelClass = 'block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5349] mb-1.5';

function ImagePickerField({ label, value, onChange }) {
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2.5">
      <span className={labelClass}>{label}</span>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/service-haircut.jpg or https://..."
          className={inputClass}
        />
        <label className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C8A464]/50 bg-[#F3EDE3] px-4 py-2.5 text-xs font-semibold text-[#141210] hover:bg-[#C8A464]/25 transition-colors cursor-pointer">
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {IMAGE_PRESETS.slice(0, 6).map((preset) => (
          <button
            key={preset.url}
            type="button"
            onClick={() => onChange(preset.url)}
            className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
              value === preset.url
                ? 'border-[#C8A464] bg-[#C8A464]/20 text-[#141210]'
                : 'border-[#E7DDD0] bg-white text-[#6E6459] hover:border-[#C8A464]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
      {value && (
        <div className="h-28 w-44 overflow-hidden rounded-xl border border-[#E7DDD0] bg-[#1C1916]">
          <img src={value} alt="Preview" className="h-full w-full object-cover" />
        </div>
      )}
    </div>
  );
}

export default function AdminCockpitPage() {
  const [authenticated, setAuthenticated] = useState(false);

  if (!authenticated) {
    return <AdminAuthGate onAuthenticated={() => setAuthenticated(true)} />;
  }

  return (
    <AdminCockpitContent
      onLogout={() => {
        clearAdminSession();
        setAuthenticated(false);
      }}
    />
  );
}

function AdminCockpitContent({ onLogout }) {
  const {
    siteSettings,
    services,
    gallery,
    owner,
    trackRecord,
    milestones,
    team,
    bookings,
    messageLog,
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
    updateBookingStatus,
    deleteBooking,
    resetAllData,
  } = useSalon();

  const [activeTab, setActiveTab] = useState('overview');
  const currency = siteSettings.currency || '₹';

  // Service Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'Haircuts & Styling',
    price: 1200,
    duration: '45 mins',
    description: '',
    image: './images/service-haircut.jpg',
    featured: false,
  });

  // Gallery Modal State
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Customer Services',
    caption: '',
    image: './images/service-haircut.jpg',
  });

  // Booking Message Inspector Modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingFilter, setBookingFilter] = useState('All');

  // About/Owner Form States
  const [ownerForm, setOwnerForm] = useState(owner);
  const [certText, setCertText] = useState((owner.certifications || []).join('\n'));
  const [newStat, setNewStat] = useState({ label: '', value: '', note: '' });
  const [newMilestone, setNewMilestone] = useState({ year: '', title: '', description: '' });
  const [newMember, setNewMember] = useState({
    name: '',
    specialty: '',
    experience: '',
    phone: '',
    image: './images/service-haircut.jpg',
  });

  // Site Settings Local State
  const [settingsForm, setSettingsForm] = useState(siteSettings);

  // Sync forms when switching tabs
  const openTab = (tabId) => {
    if (tabId === 'about') {
      setOwnerForm(owner);
      setCertText((owner.certifications || []).join('\n'));
    }
    if (tabId === 'settings') {
      setSettingsForm(siteSettings);
    }
    setActiveTab(tabId);
  };

  // KPI Metrics
  const stats = useMemo(() => {
    const activeBookings = bookings.filter((b) => b.status !== 'Cancelled');
    const revenue = activeBookings.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    return {
      services: services.length,
      gallery: gallery.length,
      bookings: bookings.length,
      confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
      revenue,
      messages: messageLog.length,
    };
  }, [services, gallery, bookings, messageLog]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'All') return bookings;
    return bookings.filter((b) => b.status === bookingFilter);
  }, [bookings, bookingFilter]);

  // --- Handlers: Services ---
  const openNewService = () => {
    setEditingServiceId(null);
    setServiceForm({
      name: '',
      category: 'Haircuts & Styling',
      price: 1500,
      duration: '45 mins',
      description: '',
      image: './images/service-haircut.jpg',
      featured: false,
    });
    setServiceModalOpen(true);
  };

  const openEditService = (srv) => {
    setEditingServiceId(srv.id);
    setServiceForm({
      name: srv.name,
      category: srv.category,
      price: srv.price,
      duration: srv.duration || '45 mins',
      description: srv.description || '',
      image: srv.image || '',
      featured: Boolean(srv.featured),
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) return;
    if (editingServiceId) {
      updateService(editingServiceId, serviceForm);
    } else {
      addService(serviceForm);
    }
    setServiceModalOpen(false);
  };

  // --- Handlers: Gallery ---
  const openNewGallery = () => {
    setEditingGalleryId(null);
    setGalleryForm({
      title: '',
      category: 'Customer Services',
      caption: '',
      image: './images/hero-salon.jpg',
    });
    setGalleryModalOpen(true);
  };

  const openEditGallery = (item) => {
    setEditingGalleryId(item.id);
    setGalleryForm({
      title: item.title,
      category: item.category,
      caption: item.caption || '',
      image: item.image || '',
    });
    setGalleryModalOpen(true);
  };

  const handleSaveGallery = (e) => {
    e.preventDefault();
    if (!galleryForm.title.trim() || !galleryForm.image.trim()) return;
    if (editingGalleryId) {
      updateGalleryItem(editingGalleryId, galleryForm);
    } else {
      addGalleryItem(galleryForm);
    }
    setGalleryModalOpen(false);
  };

  // --- Handlers: Owner ---
  const handleSaveOwner = (e) => {
    e.preventDefault();
    updateOwner({
      ...ownerForm,
      certifications: certText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    });
  };

  // --- Handlers: Settings ---
  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSiteSettings(settingsForm);
  };

  return (
    <div className="min-h-screen bg-[#F3EDE3] pt-[74px]">
      {/* Dark Executive Header */}
      <div className="bg-[#141210] text-[#FAF7F2] border-b border-[#C8A464]/25 px-5 sm:px-8 py-7">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFBE82]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Administration Cockpit · Live Local Sync</span>
            </div>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-medium">
              {siteSettings.brandName} Control Center
            </h1>
            <p className="mt-1 text-xs text-[#B8AA99]">
              Add, modify, or remove services, gallery photos, owner details, track records, and bookings — changes appear instantly across the live website.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A464]/45 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#DFBE82] hover:bg-[#C8A464]/15 transition-colors"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all parlour data, bookings, and settings back to defaults?')) {
                  resetAllData();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-[#CFC4B5] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A464]/35 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => openTab(tab.id)}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-[#141210]' : 'text-[#CFC4B5] hover:text-[#FAF7F2] hover:bg-white/5'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-active-tab"
                    transition={{ duration: 0.28, ease: LUXURY_EASE }}
                    className="absolute inset-0 rounded-full bg-[#C8A464]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
                {tab.id === 'bookings' && stats.confirmed > 0 && (
                  <span
                    className={`relative z-10 ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-[#141210] text-[#DFBE82]' : 'bg-[#C8A464]/25 text-[#DFBE82]'
                    }`}
                  >
                    {stats.confirmed}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10">
        {/* ─── TAB: OVERVIEW ─── */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Active Services', value: stats.services, sub: `${services.filter((s) => s.featured).length} featured on Home`, icon: Scissors },
                { label: 'Gallery Photos', value: stats.gallery, sub: 'Shown in Lookbook & Home', icon: ImagePlus },
                { label: 'Total Bookings', value: stats.bookings, sub: `${stats.confirmed} confirmed active`, icon: CalendarCheck },
                { label: 'Booked Revenue', value: `${currency}${stats.revenue.toLocaleString()}`, sub: `${stats.messages} messages sent`, icon: Users },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-2xl bg-white border border-[#E7DDD0] p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6459]">
                        {kpi.label}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EDE3] text-[#9C7A3F]">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 font-serif text-4xl font-semibold text-[#141210]">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[#8E8376]">{kpi.sub}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Recent Bookings */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E7DDD0] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-serif text-2xl font-medium text-[#141210]">
                    Recent Appointments
                  </h2>
                  <button
                    type="button"
                    onClick={() => openTab('bookings')}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9C7A3F] hover:underline cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                <div className="divide-y divide-[#F3EDE3]">
                  {bookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#141210] truncate">
                          {b.customerName}{' '}
                          <span className="text-xs text-[#8E8376] font-normal">· {b.id}</span>
                        </p>
                        <p className="text-xs text-[#6E6459] truncate">
                          {b.serviceName} · {b.date} at {b.timeSlot}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          b.status === 'Confirmed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : b.status === 'Completed'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <p className="py-6 text-sm text-[#8E8376]">No bookings yet.</p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="lg:col-span-5 rounded-2xl bg-[#141210] text-[#FAF7F2] border border-[#C8A464]/25 p-6 shadow-lg flex flex-col justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-medium">Quick Actions</h2>
                  <p className="mt-1 text-xs text-[#B8AA99]">
                    Jump directly into updating content on your website.
                  </p>
                  <div className="mt-5 grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        openTab('services');
                        openNewService();
                      }}
                      className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm hover:border-[#C8A464]/50 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span>Add a New Service Card</span>
                      <Plus className="h-4 w-4 text-[#DFBE82]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openTab('gallery');
                        openNewGallery();
                      }}
                      className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm hover:border-[#C8A464]/50 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span>Add a Photo to Gallery</span>
                      <ImagePlus className="h-4 w-4 text-[#DFBE82]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openTab('about')}
                      className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm hover:border-[#C8A464]/50 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span>Edit Owner &amp; Track Record</span>
                      <UserCheck className="h-4 w-4 text-[#DFBE82]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openTab('settings')}
                      className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm hover:border-[#C8A464]/50 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <span>Update Address, Hero &amp; Socials</span>
                      <Settings className="h-4 w-4 text-[#DFBE82]" />
                    </button>
                  </div>
                </div>
                <p className="mt-6 text-[11px] text-[#9E9284]">
                  All updates persist automatically in your browser’s local storage.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: BOOKINGS ─── */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-medium text-[#141210]">
                  Appointments &amp; Bookings
                </h2>
                <p className="text-sm text-[#6E6459]">
                  Inspect bookings, update statuses, or view the dual Customer &amp; Barber messages sent.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {['All', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setBookingFilter(status)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      bookingFilter === status
                        ? 'bg-[#141210] text-[#DFBE82]'
                        : 'bg-white border border-[#E7DDD0] text-[#6E6459] hover:text-[#141210]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white border border-[#E7DDD0] shadow-sm">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#E7DDD0] bg-[#FAF7F2] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E6459]">
                    <th className="px-5 py-3.5">Ref / Customer</th>
                    <th className="px-5 py-3.5">Service &amp; Barber</th>
                    <th className="px-5 py-3.5">Date &amp; Slot</th>
                    <th className="px-5 py-3.5">Fee</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EDE3] text-sm">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#141210]">{b.customerName}</p>
                        <p className="text-xs text-[#6E6459]">{b.phone} · {b.id}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#141210]">{b.serviceName}</p>
                        <p className="text-xs text-[#6E6459]">with {b.barberName}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#141210]">{b.date}</p>
                        <p className="text-xs text-[#9C7A3F] font-semibold">{b.timeSlot}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#141210]">
                        {currency}{Number(b.price).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Change status for ${b.id}`}
                          value={b.status}
                          onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                          className="rounded-lg border border-[#DDD1C1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141210] focus:outline-none focus:border-[#C8A464]"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#C8A464]/45 px-2.5 py-1.5 text-xs font-medium text-[#9C7A3F] hover:bg-[#C8A464]/15 cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Alerts
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBooking(b.id)}
                          aria-label={`Delete booking ${b.id}`}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#8E8376]">
                        No bookings match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── TAB: SERVICES ─── */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-medium text-[#141210]">
                  Manage Services
                </h2>
                <p className="text-sm text-[#6E6459]">
                  Star up to 3 featured services to showcase on the Home page scroll section.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewService}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="overflow-hidden rounded-2xl bg-white border border-[#E7DDD0] shadow-sm flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#1C1916]">
                    <img src={srv.image} alt={srv.name} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-full bg-[#141210]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DFBE82]">
                      {srv.category}
                    </span>
                    {srv.featured && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#C8A464] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#141210]">
                        Home Featured
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-2xl font-medium text-[#141210]">
                        {srv.name}
                      </h3>
                      <span className="font-semibold text-[#9C7A3F] whitespace-nowrap">
                        {currency}{Number(srv.price).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#8E8376] mt-0.5">{srv.duration}</p>
                    <p className="mt-2 text-xs text-[#6E6459] line-clamp-2 flex-1">
                      {srv.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[#F3EDE3] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => updateService(srv.id, { featured: !srv.featured })}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          srv.featured
                            ? 'border-[#C8A464] bg-[#C8A464]/15 text-[#9C7A3F]'
                            : 'border-[#E7DDD0] text-[#6E6459] hover:border-[#C8A464]'
                        }`}
                      >
                        {srv.featured ? 'Featured ★' : 'Set Featured'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditService(srv)}
                          aria-label={`Edit ${srv.name}`}
                          className="rounded-lg border border-[#E7DDD0] p-2 text-[#141210] hover:border-[#C8A464] hover:text-[#9C7A3F] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(srv.id)}
                          aria-label={`Delete ${srv.name}`}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── TAB: GALLERY ─── */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-medium text-[#141210]">
                  Manage Gallery
                </h2>
                <p className="text-sm text-[#6E6459]">
                  Add photos from your computer, paste image URLs, or pick from curated studio presets.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewGallery}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Add Gallery Photo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl bg-white border border-[#E7DDD0] shadow-sm flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#1C1916]">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9C7A3F]">
                      {item.category}
                    </span>
                    <h3 className="font-serif text-xl font-medium text-[#141210] mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6E6459] line-clamp-2 mt-1 flex-1">
                      {item.caption}
                    </p>
                    <div className="mt-3 pt-3 border-t border-[#F3EDE3] flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditGallery(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg border border-[#E7DDD0] p-1.5 text-[#141210] hover:border-[#C8A464] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGalleryItem(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── TAB: ABOUT & OWNER ─── */}
        {activeTab === 'about' && (
          <div className="space-y-8">
            {/* Owner Details Editor */}
            <form
              onSubmit={handleSaveOwner}
              className="rounded-2xl bg-white border border-[#E7DDD0] p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F3EDE3]">
                <div>
                  <h2 className="font-serif text-3xl font-medium text-[#141210]">
                    Owner Profile Details
                  </h2>
                  <p className="text-xs text-[#6E6459]">
                    Appears in the dedicated Founder section on the About Us page.
                  </p>
                </div>
                <button
                  type="submit"
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Owner Details</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className={labelClass}>Owner Name</span>
                  <input
                    className={inputClass}
                    value={ownerForm.name}
                    onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Title / Role</span>
                  <input
                    className={inputClass}
                    value={ownerForm.role}
                    onChange={(e) => setOwnerForm({ ...ownerForm, role: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Experience Badge</span>
                  <input
                    className={inputClass}
                    value={ownerForm.experience}
                    onChange={(e) => setOwnerForm({ ...ownerForm, experience: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Training / Location</span>
                  <input
                    className={inputClass}
                    value={ownerForm.location}
                    onChange={(e) => setOwnerForm({ ...ownerForm, location: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Owner Phone</span>
                  <input
                    className={inputClass}
                    value={ownerForm.phone}
                    onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Owner Email</span>
                  <input
                    className={inputClass}
                    value={ownerForm.email}
                    onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                  />
                </label>
              </div>

              <ImagePickerField
                label="Owner Portrait Photo"
                value={ownerForm.photo}
                onChange={(url) => setOwnerForm({ ...ownerForm, photo: url })}
              />

              <label className="block">
                <span className={labelClass}>Founder Philosophy Quote</span>
                <input
                  className={inputClass}
                  value={ownerForm.quote}
                  onChange={(e) => setOwnerForm({ ...ownerForm, quote: e.target.value })}
                />
              </label>

              <label className="block">
                <span className={labelClass}>Biography</span>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={ownerForm.bio}
                  onChange={(e) => setOwnerForm({ ...ownerForm, bio: e.target.value })}
                />
              </label>

              <label className="block">
                <span className={labelClass}>Certifications (one per line)</span>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={certText}
                  onChange={(e) => setCertText(e.target.value)}
                />
              </label>
            </form>

            {/* Track Record Stats Editor */}
            <div className="rounded-2xl bg-white border border-[#E7DDD0] p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-serif text-3xl font-medium text-[#141210]">
                Service Track Record Stats
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trackRecord.map((stat) => (
                  <div
                    key={stat.id}
                    className="rounded-xl border border-[#E7DDD0] bg-[#FAF7F2] p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        className={`${inputClass} w-28 font-semibold`}
                        value={stat.value}
                        onChange={(e) => updateTrackRecord(stat.id, { value: e.target.value })}
                        aria-label="Stat value"
                      />
                      <input
                        className={inputClass}
                        value={stat.label}
                        onChange={(e) => updateTrackRecord(stat.id, { label: e.target.value })}
                        aria-label="Stat label"
                      />
                      <button
                        type="button"
                        onClick={() => deleteTrackRecord(stat.id)}
                        aria-label="Delete stat"
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      className={inputClass}
                      value={stat.note}
                      onChange={(e) => updateTrackRecord(stat.id, { note: e.target.value })}
                      placeholder="Short note"
                      aria-label="Stat note"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 border-t border-[#F3EDE3]">
                <input
                  className={inputClass}
                  placeholder="Value (e.g., 25+)"
                  value={newStat.value}
                  onChange={(e) => setNewStat({ ...newStat, value: e.target.value })}
                />
                <input
                  className={inputClass}
                  placeholder="Label (e.g., Awards Won)"
                  value={newStat.label}
                  onChange={(e) => setNewStat({ ...newStat, label: e.target.value })}
                />
                <input
                  className={inputClass}
                  placeholder="Short description"
                  value={newStat.note}
                  onChange={(e) => setNewStat({ ...newStat, note: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newStat.value || !newStat.label) return;
                    addTrackRecord(newStat);
                    setNewStat({ label: '', value: '', note: '' });
                  }}
                  className="rounded-xl bg-[#141210] text-[#DFBE82] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#27231F] cursor-pointer"
                >
                  + Add Stat
                </button>
              </div>
            </div>

            {/* Milestones & Team side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white border border-[#E7DDD0] p-6 shadow-sm space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#141210]">
                  Studio Milestones
                </h2>
                <div className="space-y-2.5">
                  {milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-start justify-between gap-3 rounded-xl bg-[#FAF7F2] border border-[#E7DDD0] p-3.5"
                    >
                      <div>
                        <span className="text-xs font-bold text-[#9C7A3F]">{m.year}</span>
                        <p className="text-sm font-semibold text-[#141210]">{m.title}</p>
                        <p className="text-xs text-[#6E6459]">{m.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteMilestone(m.id)}
                        aria-label={`Delete milestone ${m.title}`}
                        className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="space-y-2.5 pt-3 border-t border-[#F3EDE3]">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      className={inputClass}
                      placeholder="Year"
                      value={newMilestone.year}
                      onChange={(e) => setNewMilestone({ ...newMilestone, year: e.target.value })}
                    />
                    <input
                      className={`${inputClass} col-span-2`}
                      placeholder="Milestone Title"
                      value={newMilestone.title}
                      onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                    />
                  </div>
                  <input
                    className={inputClass}
                    placeholder="Short description"
                    value={newMilestone.description}
                    onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMilestone.year || !newMilestone.title) return;
                      addMilestone(newMilestone);
                      setNewMilestone({ year: '', title: '', description: '' });
                    }}
                    className="rounded-xl bg-[#141210] text-[#DFBE82] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    + Add Milestone
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E7DDD0] p-6 shadow-sm space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#141210]">
                  Barbers &amp; Stylists (SMS Recipients)
                </h2>
                <div className="space-y-2.5">
                  {team.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] border border-[#E7DDD0] p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={member.image}
                          alt={member.name}
                          className="h-11 w-11 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#141210] truncate">{member.name}</p>
                          <p className="text-xs text-[#6E6459] truncate">
                            {member.specialty} · {member.phone}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTeamMember(member.id)}
                        aria-label={`Remove ${member.name}`}
                        className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="space-y-2.5 pt-3 border-t border-[#F3EDE3]">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={inputClass}
                      placeholder="Full Name"
                      value={newMember.name}
                      onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    />
                    <input
                      className={inputClass}
                      placeholder="Barber Phone"
                      value={newMember.phone}
                      onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    />
                    <input
                      className={inputClass}
                      placeholder="Specialty"
                      value={newMember.specialty}
                      onChange={(e) => setNewMember({ ...newMember, specialty: e.target.value })}
                    />
                    <input
                      className={inputClass}
                      placeholder="Exp (e.g. 8 yrs)"
                      value={newMember.experience}
                      onChange={(e) => setNewMember({ ...newMember, experience: e.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMember.name) return;
                      addTeamMember({
                        ...newMember,
                        experience: newMember.experience || '5 yrs exp',
                      });
                      setNewMember({
                        name: '',
                        specialty: '',
                        experience: '',
                        phone: '',
                        image: './images/service-haircut.jpg',
                      });
                    }}
                    className="rounded-xl bg-[#141210] text-[#DFBE82] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    + Add Stylist / Barber
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: SITE SETTINGS ─── */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white border border-[#E7DDD0] p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F3EDE3]">
              <div>
                <h2 className="font-serif text-3xl font-medium text-[#141210]">
                  Brand, Hero &amp; Footer Settings
                </h2>
                <p className="text-xs text-[#6E6459]">
                  Customize hero messaging, salon address, phone numbers, social platforms, and copyright notice.
                </p>
              </div>
              <button
                type="submit"
                className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save All Settings</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <span className={labelClass}>Salon Brand Name</span>
                <input
                  className={inputClass}
                  value={settingsForm.brandName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Brand Tagline</span>
                <input
                  className={inputClass}
                  value={settingsForm.brandTagline}
                  onChange={(e) => setSettingsForm({ ...settingsForm, brandTagline: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Currency Symbol</span>
                <input
                  className={inputClass}
                  value={settingsForm.currency}
                  onChange={(e) => setSettingsForm({ ...settingsForm, currency: e.target.value })}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F3EDE3]">
              <label className="block sm:col-span-2">
                <span className={labelClass}>Hero Eyebrow Badge</span>
                <input
                  className={inputClass}
                  value={settingsForm.heroEyebrow}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroEyebrow: e.target.value })}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className={labelClass}>Hero Welcome Headline</span>
                <input
                  className={inputClass}
                  value={settingsForm.heroTitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className={labelClass}>Hero Subtitle</span>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                />
              </label>
              <div className="sm:col-span-2">
                <ImagePickerField
                  label="Hero Background Image"
                  value={settingsForm.heroImage}
                  onChange={(url) => setSettingsForm({ ...settingsForm, heroImage: url })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F3EDE3]">
              <label className="block sm:col-span-2">
                <span className={labelClass}>Studio Full Address</span>
                <input
                  className={inputClass}
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Studio Phone</span>
                <input
                  className={inputClass}
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Default Barber Alert Phone</span>
                <input
                  className={inputClass}
                  value={settingsForm.barberNotificationPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, barberNotificationPhone: e.target.value })
                  }
                />
              </label>
              <label className="block">
                <span className={labelClass}>Authorized Admin Phone (OTP Login)</span>
                <input
                  className={inputClass}
                  value={settingsForm.adminPhone || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, adminPhone: e.target.value })
                  }
                />
              </label>
              <label className="block">
                <span className={labelClass}>Contact Email</span>
                <input
                  className={inputClass}
                  value={settingsForm.email}
                  onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Copyright Text</span>
                <input
                  className={inputClass}
                  value={settingsForm.copyrightText}
                  onChange={(e) => setSettingsForm({ ...settingsForm, copyrightText: e.target.value })}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F3EDE3]">
              <label className="block">
                <span className={labelClass}>Instagram URL</span>
                <input
                  className={inputClass}
                  value={settingsForm.socials?.instagram || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      socials: { ...settingsForm.socials, instagram: e.target.value },
                    })
                  }
                />
              </label>
              <label className="block">
                <span className={labelClass}>Facebook URL</span>
                <input
                  className={inputClass}
                  value={settingsForm.socials?.facebook || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      socials: { ...settingsForm.socials, facebook: e.target.value },
                    })
                  }
                />
              </label>
              <label className="block">
                <span className={labelClass}>X / Twitter URL</span>
                <input
                  className={inputClass}
                  value={settingsForm.socials?.twitter || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      socials: { ...settingsForm.socials, twitter: e.target.value },
                    })
                  }
                />
              </label>
              <label className="block">
                <span className={labelClass}>YouTube URL</span>
                <input
                  className={inputClass}
                  value={settingsForm.socials?.youtube || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      socials: { ...settingsForm.socials, youtube: e.target.value },
                    })
                  }
                />
              </label>
            </div>
          </form>
        )}

        {/* ─── TAB: DUAL MESSAGE LOG ─── */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-[#141210]">
                Dual Notification Log (Customer &amp; Barber)
              </h2>
              <p className="text-sm text-[#6E6459]">
                Every booking automatically records both the customer confirmation and the barber dispatch alert here.
              </p>
            </div>

            <div className="space-y-4">
              {messageLog.map((msg) => {
                const isBarber = msg.recipientType === 'Barber';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border p-5 shadow-sm ${
                      isBarber
                        ? 'bg-[#1C1916] border-[#C8A464]/30 text-[#FAF7F2]'
                        : 'bg-white border-emerald-200 text-[#141210]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
                            isBarber
                              ? 'bg-[#C8A464]/20 text-[#DFBE82]'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {msg.recipientType}
                        </span>
                        <span className="font-semibold text-sm">{msg.recipientName}</span>
                        <span className={`text-xs ${isBarber ? 'text-[#B8AA99]' : 'text-[#6E6459]'}`}>
                          {msg.recipientPhone}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          isBarber ? 'text-[#DFBE82]' : 'text-emerald-700'
                        }`}
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        {msg.status} · {msg.bookingId}
                      </span>
                    </div>
                    <p className={`text-sm leading-relaxed ${isBarber ? 'text-[#DFD5C7]' : 'text-[#3D362F]'}`}>
                      {msg.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ─── SERVICE EDIT / CREATE MODAL ─── */}
      <ModalDialog
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingServiceId ? 'Edit Service Card' : 'Add New Service Card'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className={labelClass}>Service Name *</span>
              <input
                required
                className={inputClass}
                value={serviceForm.name}
                onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                placeholder="e.g., Executive Fade & Scalp Ritual"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Category</span>
              <input
                className={inputClass}
                value={serviceForm.category}
                onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Duration</span>
              <input
                className={inputClass}
                value={serviceForm.duration}
                onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                placeholder="45 mins"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Price ({currency}) *</span>
              <input
                type="number"
                required
                min="0"
                className={inputClass}
                value={serviceForm.price}
                onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
              />
            </label>
            <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
              <input
                type="checkbox"
                checked={serviceForm.featured}
                onChange={(e) => setServiceForm({ ...serviceForm, featured: e.target.checked })}
                className="h-4 w-4 accent-[#9C7A3F]"
              />
              <span className="text-sm font-medium text-[#141210]">
                Feature on Home Page
              </span>
            </label>
          </div>
          <label className="block">
            <span className={labelClass}>Description</span>
            <textarea
              rows={3}
              className={inputClass}
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
            />
          </label>
          <ImagePickerField
            label="Service Image"
            value={serviceForm.image}
            onChange={(url) => setServiceForm({ ...serviceForm, image: url })}
          />
          <div className="pt-4 flex justify-end gap-3 border-t border-[#E7DDD0]">
            <button
              type="button"
              onClick={() => setServiceModalOpen(false)}
              className="rounded-full border border-[#DDD1C1] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5349] hover:bg-[#F3EDE3] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-gold rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              {editingServiceId ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ─── GALLERY EDIT / CREATE MODAL ─── */}
      <ModalDialog
        open={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
        title={editingGalleryId ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveGallery} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className={labelClass}>Photo Title *</span>
              <input
                required
                className={inputClass}
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="e.g., Signature Textured Fade"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Category</span>
              <select
                className={inputClass}
                value={galleryForm.category}
                onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
              >
                <option value="Haircuts & Styling">Haircuts &amp; Styling</option>
                <option value="Customer Services">Customer Services</option>
                <option value="Salon Interior & Needs">Salon Interior &amp; Needs</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className={labelClass}>Caption</span>
            <textarea
              rows={2}
              className={inputClass}
              value={galleryForm.caption}
              onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
            />
          </label>
          <ImagePickerField
            label="Gallery Image *"
            value={galleryForm.image}
            onChange={(url) => setGalleryForm({ ...galleryForm, image: url })}
          />
          <div className="pt-4 flex justify-end gap-3 border-t border-[#E7DDD0]">
            <button
              type="button"
              onClick={() => setGalleryModalOpen(false)}
              className="rounded-full border border-[#DDD1C1] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5349] hover:bg-[#F3EDE3] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-gold rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              {editingGalleryId ? 'Save Changes' : 'Add to Gallery'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ─── BOOKING ALERTS INSPECTOR MODAL ─── */}
      <ModalDialog
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={selectedBooking ? `Booking ${selectedBooking.id} Messages` : 'Booking Alerts'}
        maxWidthClass="max-w-2xl"
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700 block mb-1">
                Customer Notification · {selectedBooking.phone}
              </span>
              <p className="text-sm text-[#141210] leading-relaxed">
                {selectedBooking.customerMessage}
              </p>
            </div>
            <div className="rounded-xl bg-[#1C1916] border border-[#C8A464]/35 p-4 text-[#FAF7F2]">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DFBE82] block mb-1">
                Barber Dispatch Alert · {selectedBooking.barberPhone}
              </span>
              <p className="text-sm text-[#DFD5C7] leading-relaxed">
                {selectedBooking.barberMessage}
              </p>
            </div>
            {selectedBooking.notes && (
              <p className="text-xs text-[#6E6459]">
                <strong>Notes:</strong> {selectedBooking.notes}
              </p>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
