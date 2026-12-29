import { motion } from 'framer-motion';
import { ArrowUpRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE } from './Reveal';

export default function ServiceCard({ service, index = 0, dark = false }) {
  const { siteSettings } = useSalon();
  const currency = siteSettings.currency || '₹';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.08, 0.32), ease: LUXURY_EASE }}
      className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-500 ${
        dark
          ? 'bg-[#1C1916] border-[#C8A464]/20 hover:border-[#C8A464]/55 hover:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]'
          : 'bg-white border-[#E7DDD0] hover:border-[#C8A464]/70 hover:shadow-[0_24px_60px_-22px_rgba(20,18,16,0.18)]'
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#27231F]">
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-[#141210]/10 to-transparent opacity-80 group-hover:opacity-65 transition-opacity duration-500"
          aria-hidden="true"
        />
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="rounded-full bg-[#141210]/78 backdrop-blur-md border border-[#C8A464]/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFBE82]">
            {service.category}
          </span>
        </div>
        {service.duration && (
          <div className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#141210]/70 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-[#FAF7F2]">
            <Clock className="h-3 w-3 text-[#DFBE82]" />
            <span>{service.duration}</span>
          </div>
        )}
        <div className="absolute bottom-3.5 right-3.5 rounded-full bg-[#FAF7F2]/95 px-3.5 py-1 text-sm font-semibold text-[#141210] shadow-md">
          {currency}
          {Number(service.price).toLocaleString()}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3
          className={`font-serif text-2xl sm:text-[1.68rem] font-medium leading-tight transition-colors ${
            dark
              ? 'text-[#FAF7F2] group-hover:text-[#DFBE82]'
              : 'text-[#141210] group-hover:text-[#9C7A3F]'
          }`}
        >
          {service.name}
        </h3>
        <p
          className={`mt-2.5 text-sm leading-relaxed line-clamp-3 flex-1 ${
            dark ? 'text-[#CFC4B5]' : 'text-[#6E6459]'
          }`}
        >
          {service.description}
        </p>

        <div className="mt-6 pt-4 border-t border-[#E7DDD0]/70 flex items-center justify-between gap-3">
          <div>
            <span
              className={`block text-[10px] uppercase tracking-[0.2em] ${
                dark ? 'text-[#B8AA99]' : 'text-[#8E8376]'
              }`}
            >
              Starting At
            </span>
            <span
              className={`font-serif text-2xl font-semibold ${
                dark ? 'text-[#DFBE82]' : 'text-[#141210]'
              }`}
            >
              {currency}
              {Number(service.price).toLocaleString()}
            </span>
          </div>

          <Link
            to={`/book?service=${encodeURIComponent(service.id)}`}
            className="btn-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
          >
            <span>Book Appointment</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
