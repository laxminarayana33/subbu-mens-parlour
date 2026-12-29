import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE, Reveal, SectionHeading } from '../components/Reveal';
import ServiceCard from '../components/ServiceCard';

export default function ServicesPage() {
  const { services } = useSalon();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const matchCat = activeCategory === 'All' || s.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [services, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Page Hero Banner */}
      <section className="relative bg-[#141210] text-[#FAF7F2] pt-32 pb-20 px-5 sm:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,164,100,0.16),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl text-center">
          <SectionHeading
            eyebrow="Service Menu"
            title="Tailored Treatments & Craft"
            subtitle="Explore every haircut, beard ritual, luminous color service, and spa therapy crafted inside our studio. Click Book Appointment on any card to reserve immediately."
            dark
          />
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="sticky top-[68px] z-30 bg-[#FAF7F2]/92 backdrop-blur-lg border-b border-[#E7DDD0] px-5 sm:px-8 py-4">
        <div className="mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-[#141210]' : 'text-[#6E6459] hover:text-[#141210]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="service-filter-pill"
                      transition={{ duration: 0.3, ease: LUXURY_EASE }}
                      className="absolute inset-0 rounded-full bg-[#C8A464]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8376]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search salon services"
              className="w-full rounded-full border border-[#DDD1C1] bg-white pl-10 pr-4 py-2 text-sm text-[#141210] placeholder:text-[#9E9284] focus:outline-none focus:border-[#C8A464] focus:ring-2 focus:ring-[#C8A464]/20"
            />
          </div>
        </div>
      </section>

      {/* Services Card Grid */}
      <section className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {filteredServices.length === 0 ? (
            <Reveal className="text-center py-20 rounded-2xl bg-white border border-[#E7DDD0] px-6">
              <Sparkles className="h-8 w-8 text-[#C8A464] mx-auto mb-3" />
              <h3 className="font-serif text-3xl text-[#141210]">No matching services found</h3>
              <p className="mt-2 text-sm text-[#6E6459]">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="mt-6 rounded-full bg-[#141210] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
              >
                Show All Services
              </button>
            </Reveal>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8"
            >
              {filteredServices.map((service, index) => (
                <ServiceCard key={service.id} service={service} index={index} />
              ))}
            </motion.div>
          )}

          {/* Custom Package Note */}
          <Reveal className="mt-16 rounded-2xl border border-[#C8A464]/35 bg-[#F3EDE3] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9C7A3F]">
                Need Something Bespoke?
              </p>
              <h3 className="mt-1 font-serif text-3xl font-medium text-[#141210]">
                Grooming &amp; Bridal Packages
              </h3>
              <p className="mt-2 text-sm text-[#6E6459] max-w-xl">
                Planning for a wedding, editorial shoot, or group session? Reserve your slot and include your custom notes — our master barber will confirm directly.
              </p>
            </div>
            <Link
              to="/book"
              className="btn-gold rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] whitespace-nowrap"
            >
              Book Consultation
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
