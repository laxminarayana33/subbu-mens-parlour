import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Scissors, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { LUXURY_EASE } from './Reveal';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About Us' },
];

export default function Navbar() {
  const { siteSettings } = useSalon();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  const useDarkSurface = !isHome || scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          useDarkSurface
            ? 'bg-[#141210]/90 backdrop-blur-xl border-b border-[#C8A464]/20 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.65)] py-3'
            : 'bg-gradient-to-b from-[#141210]/80 via-[#141210]/35 to-transparent py-5'
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="group flex items-center gap-3 shrink-0" aria-label={siteSettings.brandName}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/60 bg-[#1C1916]/80 text-[#DFBE82] transition-transform duration-500 group-hover:rotate-12">
              <Scissors className="h-4 w-4" />
            </span>
            <div className="leading-none">
              <span className="block font-serif text-2xl font-semibold tracking-wide text-[#FAF7F2]">
                {siteSettings.brandName}
              </span>
              <span className="hidden sm:block text-[9px] uppercase tracking-[0.28em] text-[#DFBE82]/90 mt-1">
                {siteSettings.brandTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                    isActive ? 'text-[#DFBE82]' : 'text-[#FAF7F2]/85 hover:text-[#DFBE82]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        className="absolute inset-x-4 -bottom-0.5 h-px bg-[#DFBE82]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}

            <Link
              to="/book"
              className={`btn-gold ml-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                location.pathname === '/book' ? 'ring-2 ring-[#FAF7F2]/60 ring-offset-2 ring-offset-[#141210]' : ''
              }`}
            >
              Book an Appointment
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/book"
              className="btn-gold rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/40 bg-[#1C1916]/80 text-[#FAF7F2] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              aria-label="Mobile navigation"
              className="fixed right-0 top-0 bottom-0 z-50 w-[min(85vw,320px)] bg-[#141210] border-l border-[#C8A464]/25 px-6 pt-24 pb-8 flex flex-col justify-between lg:hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-[#FAF7F2] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <nav className="flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={closeMobile}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-3.5 font-serif text-2xl transition-colors ${
                        isActive
                          ? 'bg-[#C8A464]/15 text-[#DFBE82] border border-[#C8A464]/30'
                          : 'text-[#FAF7F2] hover:bg-white/5 hover:text-[#DFBE82]'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Link
                  to="/book"
                  onClick={closeMobile}
                  className="btn-gold mt-4 rounded-full py-3.5 text-center text-xs font-semibold uppercase tracking-[0.18em]"
                >
                  Book an Appointment
                </Link>
              </nav>

              <div className="pt-6 border-t border-white/10 text-xs text-[#B8AA99] space-y-1.5">
                <p className="text-[#DFBE82] uppercase tracking-[0.2em] text-[10px]">
                  Visit Our Studio
                </p>
                <p>{siteSettings.address}</p>
                <p>{siteSettings.phone}</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
