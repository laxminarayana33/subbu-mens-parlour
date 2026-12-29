import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  ChevronDown,
  Pause,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE, Reveal, SectionHeading } from '../components/Reveal';
import ServiceCard from '../components/ServiceCard';

export default function HomePage() {
  const { siteSettings, services, gallery, trackRecord } = useSalon();
  const heroRef = useRef(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  // Show exactly 3 featured services (or first 3 if fewer featured)
  const featuredServices = [
    ...services.filter((s) => s.featured),
    ...services.filter((s) => !s.featured),
  ].slice(0, 3);

  // Curated gallery preview photos
  const previewGallery = gallery.slice(0, 6);

  const craftPhrases = [
    "Men's Precision Haircuts",
    'Royal Beard Sculpting',
    'Classic Hot-Towel Shaves',
    'Charcoal Grooming Facials',
    'Natural Color & Gloss',
    'Instant Barber Confirmation',
  ];

  return (
    <div className="w-full">
      {/* ─── FULL-SCREEN LUXURY HERO ─── */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#141210] text-[#FAF7F2]"
      >
        <motion.div
          style={{ y: heroBgY }}
          className="absolute inset-0 -top-10 -bottom-10"
          aria-hidden="true"
        >
          <img
            src={siteSettings.heroImage}
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover animate-slow-zoom opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#141210]/75 via-[#141210]/45 to-[#141210]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/80 via-transparent to-[#141210]/55" />
        </motion.div>

        <motion.div
          style={{ opacity: heroContentOpacity }}
          className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 pt-28 pb-20 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C8A464]/45 bg-[#141210]/55 backdrop-blur-md px-4 py-1.5 mb-7"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DFBE82]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#DFBE82]">
              {siteSettings.heroEyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: LUXURY_EASE }}
            className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-medium leading-[1.03] tracking-tight text-[#FAF7F2] drop-shadow-sm"
          >
            {siteSettings.heroTitle}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22, ease: LUXURY_EASE }}
            className="mx-auto mt-6 max-w-2xl text-sm sm:text-base md:text-lg text-[#DFD5C7] leading-relaxed font-light"
          >
            {siteSettings.heroSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.34, ease: LUXURY_EASE }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/book"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em]"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>{siteSettings.heroPrimaryCta || 'Book Appointment'}</span>
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full border border-[#FAF7F2]/35 bg-[#141210]/45 backdrop-blur-md px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] transition-all hover:border-[#DFBE82] hover:text-[#DFBE82] hover:bg-[#141210]/70"
            >
              <span>{siteSettings.heroSecondaryCta || 'Explore Services'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          {/* Subtle Social Proof Pill Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.55 }}
            className="mt-14 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-white/10 bg-[#141210]/55 backdrop-blur-md px-6 py-3 text-xs text-[#CFC4B5]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 fill-[#DFBE82] text-[#DFBE82]" />
              <strong className="text-[#FAF7F2]">4.9/5</strong> Client Rating
            </span>
            <span className="hidden sm:inline text-white/25">•</span>
            <span>
              <strong className="text-[#FAF7F2]">18,500+</strong> Grooming Sessions
            </span>
            <span className="hidden sm:inline text-white/25">•</span>
            <span>{siteSettings.cityShort || 'Flagship Studio'}</span>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <a
          href="#featured-services"
          aria-label="Scroll to featured services"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[#DFBE82]/80 hover:text-[#DFBE82] transition-colors"
        >
          <span className="text-[10px] uppercase tracking-[0.28em]">Scroll</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </a>
      </section>

      {/* ─── SUBTLE MARQUEE STRIP WITH ACCESSIBLE PAUSE CONTROL ─── */}
      <div
        className={`marquee-wrap relative bg-[#1C1916] border-y border-[#C8A464]/20 py-3.5 overflow-hidden ${
          marqueePaused ? 'is-paused' : ''
        }`}
      >
        <div className="flex w-max animate-marquee-slow items-center gap-10 pr-10">
          {[...craftPhrases, ...craftPhrases, ...craftPhrases].map((phrase, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[#DFBE82]/85 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8A464]" aria-hidden="true" />
              {phrase}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMarqueePaused((p) => !p)}
          aria-label={marqueePaused ? 'Resume scrolling highlights' : 'Pause scrolling highlights'}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#141210]/90 border border-[#C8A464]/35 text-[#DFBE82] hover:bg-[#C8A464] hover:text-[#141210] transition-colors cursor-pointer"
        >
          {marqueePaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
        </button>
      </div>

      {/* ─── 3 FEATURED SERVICES SECTION ─── */}
      <section
        id="featured-services"
        className="relative py-24 sm:py-32 px-5 sm:px-8 bg-[#FAF7F2]"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Signature Rituals"
            title="Curated Salon & Grooming Services"
            subtitle="Thoughtfully executed with Japanese precision shears, small-batch botanicals, and unhurried mastery."
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {featuredServices.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>

          <Reveal delay={0.2} className="mt-14 text-center">
            <Link
              to="/services"
              className="group inline-flex items-center gap-3 rounded-full border border-[#141210] bg-[#141210] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] transition-all duration-300 hover:bg-[#C8A464] hover:border-[#C8A464] hover:text-[#141210] hover:shadow-xl"
            >
              <span>View More Services</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ─── DARK ACCENT TRACK RECORD STRIP ─── */}
      <section className="relative bg-[#141210] text-[#FAF7F2] py-16 sm:py-20 px-5 sm:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_center,rgba(200,164,100,0.12),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {trackRecord.slice(0, 4).map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08} className="space-y-1.5">
              <p className="font-serif text-4xl sm:text-5xl font-medium text-[#DFBE82]">
                {item.value}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2]">
                {item.label}
              </p>
              <p className="text-xs text-[#A59887]">{item.note}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ─── GALLERY PREVIEW SECTION ─── */}
      <section className="py-24 sm:py-32 px-5 sm:px-8 bg-[#F3EDE3]">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <SectionHeading
              eyebrow="The Lookbook"
              title="Inside the Studio & Client Styles"
              subtitle="Moments of transformation — precision haircuts, luxury grooming sessions, and the tools behind every finish."
              align="left"
            />
            <Reveal delay={0.15}>
              <Link
                to="/gallery"
                className="group inline-flex items-center gap-2.5 rounded-full border border-[#141210]/25 bg-white/80 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#141210] hover:border-[#C8A464] hover:bg-[#141210] hover:text-[#DFBE82] transition-all whitespace-nowrap"
              >
                <span>Explore Full Gallery</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {previewGallery.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.06}>
                <Link
                  to="/gallery"
                  className={`group relative block overflow-hidden rounded-2xl bg-[#27231F] ${
                    idx === 0 || idx === 3 ? 'aspect-[4/3]' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-[#141210]/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-500" />
                  <div className="absolute inset-x-0 bottom-0 p-5 translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFBE82]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#FAF7F2]">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL RESERVATION CALLOUT ─── */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF7F2]">
        <Reveal className="mx-auto max-w-5xl rounded-3xl bg-[#141210] text-[#FAF7F2] px-7 py-14 sm:px-14 sm:py-16 text-center relative overflow-hidden border border-[#C8A464]/30 shadow-2xl">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-[#C8A464]/18 blur-3xl"
            aria-hidden="true"
          />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFBE82]">
            Instant Confirmation
          </p>
          <h2 className="relative mt-3 font-serif text-4xl sm:text-5xl font-medium leading-tight">
            Reserve Your Chair in Seconds
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#CFC4B5] leading-relaxed">
            Pick your preferred service, stylist, and time slot — both you and your barber receive an instant booking confirmation message.
          </p>
          <div className="relative mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/book"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em]"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>Book an Appointment</span>
            </Link>
            <Link
              to="/about"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#C8A464]/40 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#DFBE82] hover:bg-[#C8A464]/10 transition-colors"
            >
              <span>Meet Our Founder</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
