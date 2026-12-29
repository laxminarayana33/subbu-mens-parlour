import { Award, Mail, MapPin, Phone, Quote, Scissors } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import AnimatedCounter from '../components/AnimatedCounter';
import { InstagramIcon } from '../components/BrandIcons';
import { Reveal, SectionHeading } from '../components/Reveal';

export default function AboutPage() {
  const { owner, trackRecord, milestones, team, siteSettings } = useSalon();

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Page Hero */}
      <section className="relative bg-[#141210] text-[#FAF7F2] pt-32 pb-20 px-5 sm:px-8 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,164,100,0.14),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl text-center">
          <SectionHeading
            eyebrow="Our Heritage"
            title={`About ${siteSettings.brandName}`}
            subtitle="A decade of refined grooming artistry, disciplined hygiene standards, and relationships built one chair at a time."
            dark
          />
        </div>
      </section>

      {/* ─── SERVICE TRACK RECORD ─── */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Service Track Record"
            title="Proven Craftsmanship in Numbers"
            subtitle="Every metric reflects years of client trust, international training, and consistent five-star experiences."
          />

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trackRecord.map((stat, idx) => (
              <Reveal
                key={stat.id}
                delay={idx * 0.08}
                className="rounded-2xl bg-white border border-[#E7DDD0] p-7 text-center hover:border-[#C8A464]/70 hover:shadow-xl transition-all"
              >
                <p className="font-serif text-5xl sm:text-6xl font-medium text-[#9C7A3F]">
                  <AnimatedCounter value={stat.value} />
                </p>
                <h3 className="mt-3 text-xs font-sans font-semibold uppercase tracking-[0.2em] text-[#141210]">
                  {stat.label}
                </h3>
                <p className="mt-1.5 text-xs text-[#6E6459]">{stat.note}</p>
              </Reveal>
            ))}
          </div>

          {/* Journey Milestones Timeline */}
          <div className="mt-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {milestones.map((m, idx) => (
                <Reveal
                  key={m.id}
                  delay={idx * 0.1}
                  className="relative rounded-2xl bg-[#F3EDE3] border border-[#E7DDD0] p-6 flex flex-col"
                >
                  <span className="font-serif text-4xl font-semibold text-[#C8A464]">
                    {m.year}
                  </span>
                  <div className="my-3 h-px w-12 bg-[#C8A464]/60" aria-hidden="true" />
                  <h3 className="font-serif text-2xl font-medium text-[#141210]">
                    {m.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#6E6459] leading-relaxed">
                    {m.description}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── OWNER DETAILS ─── */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 bg-[#141210] text-[#FAF7F2] relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-32 top-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-[#C8A464]/12 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm">
              <div
                className="absolute -inset-3 rounded-3xl border border-[#C8A464]/35 translate-x-2 translate-y-2"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-3xl bg-[#27231F] aspect-[3/4] shadow-2xl">
                <img
                  src={owner.photo}
                  alt={owner.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <span className="inline-block rounded-full bg-[#C8A464] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#141210]">
                    {owner.experience} Experience
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFBE82]">
                Meet the Owner
              </p>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#FAF7F2]">
                {owner.name}
              </h2>
              <p className="mt-1 text-sm uppercase tracking-[0.18em] text-[#B8AA99]">
                {owner.role}
              </p>
            </div>

            {owner.quote && (
              <blockquote className="relative rounded-2xl bg-white/5 border border-[#C8A464]/25 p-6">
                <Quote className="h-6 w-6 text-[#C8A464]/60 mb-2" />
                <p className="font-serif italic text-xl sm:text-2xl text-[#FAF7F2] leading-snug">
                  “{owner.quote}”
                </p>
              </blockquote>
            )}

            <p className="text-sm sm:text-base text-[#CFC4B5] leading-relaxed">
              {owner.bio}
            </p>

            {owner.certifications?.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DFBE82]">
                  Credentials &amp; Training
                </p>
                <ul className="space-y-2">
                  {owner.certifications.map((cert, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm text-[#DFD5C7]">
                      <Award className="h-4 w-4 text-[#DFBE82] shrink-0" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#CFC4B5] border-t border-white/10">
              {owner.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#DFBE82]" />
                  {owner.location}
                </span>
              )}
              {owner.phone && (
                <a href={`tel:${owner.phone}`} className="inline-flex items-center gap-1.5 hover:text-[#DFBE82]">
                  <Phone className="h-3.5 w-3.5 text-[#DFBE82]" />
                  {owner.phone}
                </a>
              )}
              {owner.email && (
                <a href={`mailto:${owner.email}`} className="inline-flex items-center gap-1.5 hover:text-[#DFBE82]">
                  <Mail className="h-3.5 w-3.5 text-[#DFBE82]" />
                  {owner.email}
                </a>
              )}
              {owner.instagram && (
                <a
                  href={owner.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#DFBE82] hover:underline"
                >
                  <InstagramIcon className="h-3.5 w-3.5" />
                  Follow Founder
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─── MASTER BARBERS & STYLISTS ─── */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 bg-[#F3EDE3]">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="The Artisans"
            title="Master Stylists & Barbers"
            subtitle="Every member of our team receives continuous education in precision cutting, color harmony, and bespoke client care."
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-7">
            {team.map((member, idx) => (
              <Reveal
                key={member.id}
                delay={idx * 0.08}
                className="group overflow-hidden rounded-2xl bg-white border border-[#E7DDD0] shadow-sm hover:shadow-xl transition-all"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#27231F]">
                  <img
                    src={member.image}
                    alt={member.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-[#141210]/80 border border-[#C8A464]/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFBE82]">
                    {member.experience}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-2xl font-medium text-[#141210]">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#6E6459] inline-flex items-center gap-1.5">
                    <Scissors className="h-3.5 w-3.5 text-[#9C7A3F]" />
                    {member.specialty}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 text-center">
            <Link
              to="/book"
              className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em]"
            >
              Reserve With Our Team
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
