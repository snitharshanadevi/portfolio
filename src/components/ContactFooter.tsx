import { useRef } from 'react';
import { ArrowUpRight, Globe, Mail, Phone, Terminal } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { gsap, useGSAP } from '../lib/gsap';

export function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.footer-card', {
          y: 30,
          scale: 0.97,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      });
    },
    { scope: footerRef }
  );

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="footer-card flex flex-col justify-between gap-8 rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4F46E5] p-8 text-white shadow-lg sm:flex-row sm:items-end sm:p-10">
        <div>
          <p className="text-xs font-semibold tracking-widest text-indigo-200 uppercase">
            Get in Touch
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-4xl">
            Let&apos;s build something thoughtful.
          </h2>
          <p className="mt-2 text-sm text-indigo-100/90">
            {PROFILE.name} — {PROFILE.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111315] transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5]"
          >
            <Mail className="h-3.5 w-3.5" />
            {PROFILE.email}
          </a>
          <a
            href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111315] transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5]"
          >
            <Phone className="h-3.5 w-3.5" />
            {PROFILE.phone}
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111315] transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5]"
          >
            <Globe className="h-3.5 w-3.5" />
            LinkedIn
            <ArrowUpRight className="h-3 w-3" />
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-medium text-[#111315] transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5]"
          >
            <Terminal className="h-3.5 w-3.5" />
            GitHub
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#E5E7EB] pt-6 text-xs text-[#525866] sm:flex-row sm:items-center">
        <span>© {new Date().getFullYear()} {PROFILE.name}.</span>
        <span>Built with React 19, TypeScript, Tailwind CSS & GSAP.</span>
      </div>
    </footer>
  );
}
