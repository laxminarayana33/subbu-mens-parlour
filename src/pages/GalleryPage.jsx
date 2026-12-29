import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE, Reveal, SectionHeading } from '../components/Reveal';
import ModalDialog from '../components/ModalDialog';

export default function GalleryPage() {
  const { gallery } = useSalon();
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(gallery.map((g) => g.category)));
    return ['All', ...unique];
  }, [gallery]);

  const filteredGallery = useMemo(() => {
    if (activeCategory === 'All') return gallery;
    return gallery.filter((g) => g.category === activeCategory);
  }, [gallery, activeCategory]);

  const activeItem = lightboxIndex !== null ? filteredGallery[lightboxIndex] : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % filteredGallery.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + filteredGallery.length) % filteredGallery.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filteredGallery.length]);

  const handleCategoryChange = (cat) => {
    setLightboxIndex(null);
    setActiveCategory(cat);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Banner */}
      <section className="relative bg-[#141210] text-[#FAF7F2] pt-32 pb-20 px-5 sm:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(200,164,100,0.16),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl text-center">
          <SectionHeading
            eyebrow="Studio Gallery"
            title="Cuts, Craft & Atelier Moments"
            subtitle="Browse customers enjoying precision haircuts and grooming rituals alongside the interiors, tools, and finishes that define our space."
            dark
          />
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-[68px] z-30 bg-[#FAF7F2]/92 backdrop-blur-lg border-b border-[#E7DDD0] px-5 sm:px-8 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-center gap-2 overflow-x-auto">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`relative rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-[#141210]' : 'text-[#6E6459] hover:text-[#141210]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-filter-pill"
                    transition={{ duration: 0.3, ease: LUXURY_EASE }}
                    className="absolute inset-0 rounded-full bg-[#C8A464]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Grid */}
      <section className="py-16 sm:py-20 px-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredGallery.map((item, idx) => (
                <motion.button
                  key={item.id}
                  layout
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.25), ease: LUXURY_EASE }}
                  className="group relative text-left overflow-hidden rounded-2xl bg-[#1C1916] border border-[#E7DDD0] shadow-sm hover:shadow-2xl transition-shadow aspect-[4/3] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C8A464]"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/20 to-transparent opacity-75 group-hover:opacity-95 transition-opacity duration-500" />
                  <span
                    className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#141210]/70 backdrop-blur-md border border-[#C8A464]/35 text-[#DFBE82] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0"
                    aria-hidden="true"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFBE82]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#FAF7F2]">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 text-xs text-[#D5C9B9] line-clamp-2 opacity-90">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
          {filteredGallery.length === 0 && (
            <Reveal className="text-center py-16 text-[#6E6459]">
              No gallery photos found in this category yet.
            </Reveal>
          )}
        </div>
      </section>

      {/* Native Accessible Lightbox Modal */}
      <ModalDialog
        open={Boolean(activeItem)}
        onClose={() => setLightboxIndex(null)}
        ariaLabel={activeItem ? `Photo: ${activeItem.title}` : 'Gallery lightbox'}
        showHeader={false}
        noPadding
        dark
        maxWidthClass="max-w-4xl"
      >
        {activeItem && (
          <div className="relative bg-[#141210] rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#141210]/75 backdrop-blur-md border border-[#C8A464]/40 text-[#FAF7F2] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] bg-black flex items-center justify-center">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="h-full w-full object-contain sm:object-cover"
              />

              {filteredGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((i) => (i - 1 + filteredGallery.length) % filteredGallery.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#141210]/75 backdrop-blur-md border border-[#C8A464]/40 text-[#FAF7F2] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((i) => (i + 1) % filteredGallery.length)}
                    aria-label="Next photo"
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#141210]/75 backdrop-blur-md border border-[#C8A464]/40 text-[#FAF7F2] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#C8A464]/20">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFBE82]">
                  {activeItem.category}
                </span>
                <h2 className="mt-1 font-serif text-3xl text-[#FAF7F2]">
                  {activeItem.title}
                </h2>
                {activeItem.caption && (
                  <p className="mt-1 text-sm text-[#CFC4B5]">{activeItem.caption}</p>
                )}
              </div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#9E9284] shrink-0">
                {lightboxIndex + 1} / {filteredGallery.length}
              </span>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
