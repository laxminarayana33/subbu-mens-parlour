import { motion } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = '',
  once = true,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 'some' }}
      transition={{ duration: 0.7, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
  className = '',
}) {
  const alignClass =
    align === 'center'
      ? 'text-center items-center mx-auto'
      : align === 'right'
        ? 'text-right items-end ml-auto'
        : 'text-left items-start';

  return (
    <Reveal className={`flex flex-col max-w-2xl ${alignClass} ${className}`}>
      {eyebrow && (
        <div className="flex items-center gap-3 mb-3">
          {align === 'center' && (
            <span className="h-px w-8 bg-[#C8A464]/70" aria-hidden="true" />
          )}
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
              dark ? 'text-[#DFBE82]' : 'text-[#9C7A3F]'
            }`}
          >
            {eyebrow}
          </span>
          <span className="h-px w-8 bg-[#C8A464]/70" aria-hidden="true" />
        </div>
      )}
      <h2
        className={`font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.08] tracking-tight ${
          dark ? 'text-[#FAF7F2]' : 'text-[#141210]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed ${
            dark ? 'text-[#CFC4B5]' : 'text-[#6E6459]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
