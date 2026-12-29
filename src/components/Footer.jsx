import { Clock, Mail, MapPin, Phone, Scissors } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from './BrandIcons';

export default function Footer() {
  const { siteSettings } = useSalon();
  const { socials = {} } = siteSettings;

  const socialItems = [
    { name: 'Instagram', url: socials.instagram, icon: InstagramIcon },
    { name: 'Facebook', url: socials.facebook, icon: FacebookIcon },
    { name: 'X / Twitter', url: socials.twitter, icon: XIcon },
    { name: 'YouTube', url: socials.youtube, icon: YoutubeIcon },
  ].filter((item) => item.url);

  return (
    <footer className="bg-[#141210] text-[#FAF7F2] relative overflow-hidden">
      <div className="gold-rule w-full" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-[#C8A464]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/60 text-[#DFBE82]">
                <Scissors className="h-4 w-4" />
              </span>
              <div>
                <span className="block font-serif text-2xl font-semibold text-[#FAF7F2] leading-none">
                  {siteSettings.brandName}
                </span>
                <span className="block text-[9px] uppercase tracking-[0.26em] text-[#DFBE82] mt-1">
                  {siteSettings.brandTagline}
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#B8AA99] leading-relaxed">
              Precision haircuts, royal beard sculpting, classic hot-towel shaves, and modern men’s grooming in a refined studio setting.
            </p>
            <div className="flex items-center gap-2.5 pt-2">
              {socialItems.map(({ name, url, icon: Icon }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/30 bg-white/5 text-[#DFBE82] transition-all duration-300 hover:border-[#DFBE82] hover:bg-[#C8A464] hover:text-[#141210] hover:-translate-y-0.5"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.24em] text-[#DFBE82] mb-5">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm text-[#CFC4B5]">
              <li>
                <Link to="/" className="hover:text-[#DFBE82] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#DFBE82] transition-colors">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#DFBE82] transition-colors">
                  Lookbook &amp; Gallery
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#DFBE82] transition-colors">
                  Book an Appointment
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#DFBE82] transition-colors">
                  About Us &amp; Founder
                </Link>
              </li>
            </ul>
          </div>

          {/* Address & Contact */}
          <div>
            <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.24em] text-[#DFBE82] mb-5">
              Studio Address
            </h3>
            <ul className="space-y-4 text-sm text-[#CFC4B5]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#DFBE82] shrink-0 mt-1" />
                <span className="leading-relaxed">{siteSettings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#DFBE82] shrink-0" />
                <a href={`tel:${siteSettings.phone}`} className="hover:text-[#DFBE82] transition-colors">
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#DFBE82] shrink-0" />
                <a href={`mailto:${siteSettings.email}`} className="hover:text-[#DFBE82] transition-colors">
                  {siteSettings.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Studio Hours */}
          <div>
            <h3 className="text-[11px] font-sans font-semibold uppercase tracking-[0.24em] text-[#DFBE82] mb-5">
              Opening Hours
            </h3>
            <ul className="space-y-3 text-sm">
              {(siteSettings.hours || []).map((row, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-4 pb-2.5 border-b border-white/10 last:border-b-0"
                >
                  <span className="inline-flex items-center gap-2 text-[#CFC4B5]">
                    <Clock className="h-3.5 w-3.5 text-[#DFBE82]/80" />
                    {row.days}
                  </span>
                  <span className="text-[#FAF7F2] font-medium whitespace-nowrap">{row.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A59887]">
          <p>{siteSettings.copyrightText}</p>
          <p className="flex items-center gap-2">
            <span>Follow us on</span>
            <span className="text-[#DFBE82]">
              Instagram · Facebook · X · YouTube
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
