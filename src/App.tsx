import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDownRight, Menu, Upload, X } from 'lucide-react';
import {
  DISTORTION_MODES,
  FRAGMENT_SHADER,
  VERTEX_SHADER,
  type DistortionMode,
} from './banner/shaders';
import { ProjectCard } from './components/ProjectCard';
import { SectionHeader } from './components/SectionHeader';
import { ACHIEVEMENT, EDUCATION } from './data/education';
import { EXPERIENCE } from './data/experience';
import { NAV_LINKS, PROFILE } from './data/profile';
import { PROJECTS } from './data/projects';
import { SKILL_GROUPS } from './data/skills';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [mode, setMode] = useState<DistortionMode>(0);
  const [radius, setRadius] = useState(0.28);
  const [strength, setStrength] = useState(0.72);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const shaderStateRef = useRef({
    mode: 0 as DistortionMode,
    radius: 0.28,
    strength: 0.72,
    targetX: 0.5,
    targetY: 0.5,
    mouseX: 0.5,
    mouseY: 0.5,
    targetHover: 0,
    hover: 0,
    idleTimer: null as number | null,
    uploadTexture: null as ((src: TexImageSource, w: number, h: number) => void) | null,
  });

  const aboutWords = useMemo(() => PROFILE.aboutStatement.split(' '), []);
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  useEffect(() => {
    shaderStateRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    shaderStateRef.current.radius = radius;
  }, [radius]);

  useEffect(() => {
    shaderStateRef.current.strength = strength;
  }, [strength]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track scroll position for header backdrop & bottom border (> 40px)
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // WebGL interactive wave-distortion canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const heroEl = heroSectionRef.current;
    if (!canvas || !heroEl) return;

    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTexResolution = gl.getUniformLocation(program, 'u_texResolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uHover = gl.getUniformLocation(program, 'u_hover');
    const uRadius = gl.getUniformLocation(program, 'u_radius');
    const uStrength = gl.getUniformLocation(program, 'u_strength');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMode = gl.getUniformLocation(program, 'u_mode');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let texW = 1920;
    let texH = 1080;

    const drawStaticFrame = () => {
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uTexResolution, texW, texH);
      gl.uniform2f(uMouse, 0.5, 0.5);
      gl.uniform1f(uHover, 0);
      gl.uniform1f(uRadius, shaderStateRef.current.radius);
      gl.uniform1f(uStrength, shaderStateRef.current.strength);
      gl.uniform1f(uTime, 0);
      gl.uniform1i(uMode, shaderStateRef.current.mode);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const uploadTextureSource = (source: TexImageSource, width: number, height: number) => {
      texW = width;
      texH = height;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (prefersReducedMotion) {
        drawStaticFrame();
      }
    };
    shaderStateRef.current.uploadTexture = uploadTextureSource;

    // Clean initial neutral canvas before image loads
    const fallback = document.createElement('canvas');
    fallback.width = 16;
    fallback.height = 9;
    const fCtx = fallback.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#fafafa';
      fCtx.fillRect(0, 0, fallback.width, fallback.height);
    }
    uploadTextureSource(fallback, fallback.width, fallback.height);

    const bannerImg = new Image();
    bannerImg.onload = () => {
      uploadTextureSource(bannerImg, bannerImg.naturalWidth, bannerImg.naturalHeight);
    };
    bannerImg.src = PROFILE.bannerImage;

    const resize = () => {
      const rect = heroEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (prefersReducedMotion) {
        drawStaticFrame();
      }
    };

    window.addEventListener('resize', resize);
    resize();

    const handlePointerMove = (clientX: number, clientY: number) => {
      if (prefersReducedMotion) return;
      const rect = heroEl.getBoundingClientRect();
      const s = shaderStateRef.current;
      s.targetX = (clientX - rect.left) / Math.max(1, rect.width);
      s.targetY = (clientY - rect.top) / Math.max(1, rect.height);
      s.targetHover = 1.0;

      if (s.idleTimer !== null) {
        window.clearTimeout(s.idleTimer);
      }
      s.idleTimer = window.setTimeout(() => {
        s.targetHover = 0.0;
        s.idleTimer = null;
      }, 1200);
    };

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onMouseLeave = () => {
      shaderStateRef.current.targetHover = 0.0;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = () => {
      shaderStateRef.current.targetHover = 0.0;
    };

    heroEl.addEventListener('mousemove', onMouseMove);
    heroEl.addEventListener('mouseleave', onMouseLeave);
    heroEl.addEventListener('touchstart', onTouchStart, { passive: true });
    heroEl.addEventListener('touchmove', onTouchMove, { passive: true });
    heroEl.addEventListener('touchend', onTouchEnd);

    let rafId = 0;
    if (!prefersReducedMotion) {
      const startTime = performance.now();
      const render = (now: number) => {
        const elapsed = (now - startTime) * 0.001;
        const s = shaderStateRef.current;

        s.mouseX += (s.targetX - s.mouseX) * 0.12;
        s.mouseY += (s.targetY - s.mouseY) * 0.12;
        s.hover += (s.targetHover - s.hover) * 0.08;

        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uTexResolution, texW, texH);
        gl.uniform2f(uMouse, s.mouseX, s.mouseY);
        gl.uniform1f(uHover, s.hover);
        gl.uniform1f(uRadius, s.radius);
        gl.uniform1f(uStrength, s.strength);
        gl.uniform1f(uTime, elapsed);
        gl.uniform1i(uMode, s.mode);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        rafId = requestAnimationFrame(render);
      };
      rafId = requestAnimationFrame(render);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      const s = shaderStateRef.current;
      if (s.idleTimer !== null) {
        window.clearTimeout(s.idleTimer);
        s.idleTimer = null;
      }
      s.uploadTexture = null;
      window.removeEventListener('resize', resize);
      heroEl.removeEventListener('mousemove', onMouseMove);
      heroEl.removeEventListener('mouseleave', onMouseLeave);
      heroEl.removeEventListener('touchstart', onTouchStart);
      heroEl.removeEventListener('touchmove', onTouchMove);
      heroEl.removeEventListener('touchend', onTouchEnd);
      gl.deleteTexture(texture);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  // All GSAP & ScrollTrigger animations in a single scoped useGSAP block
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Header fade in on load
        gsap.from('.site-header', {
          opacity: 0,
          y: -12,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // 2. Top gradient scroll progress bar (scrubbed 0 -> 1)
        gsap.fromTo(
          '.scroll-progress-bar',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );

        // 3. Hero load stagger (badge, greeting, name, paragraph, buttons)
        gsap.from('.hero-stagger', {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // 4. Hero scroll-scrubbed parallax: photo shifts left, scales to 0.9, grayscale -> full color
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        heroTl
          .fromTo(
            '#hero-photo',
            { xPercent: 0, scale: 1, filter: 'grayscale(1)' },
            {
              xPercent: -12,
              scale: 0.9,
              filter: 'grayscale(0)',
              ease: 'none',
            },
            0
          )
          .fromTo(
            '#hero-text',
            { opacity: 1, yPercent: 0 },
            {
              opacity: 0,
              yPercent: -30,
              ease: 'none',
            },
            0
          );

        // 5. About word-by-word scroll-scrubbed color reveal (zinc-300 -> zinc-900)
        gsap.fromTo(
          '.about-word',
          { color: '#d4d4d8' },
          {
            color: '#18181b',
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#about-statement',
              start: 'top 80%',
              end: 'bottom 45%',
              scrub: true,
            },
          }
        );

        // 6. About blurred indigo circle parallax (speed 0.4)
        gsap.fromTo(
          '#about-orb',
          { yPercent: -20 },
          {
            yPercent: 20,
            ease: 'none',
            scrollTrigger: {
              trigger: '#about',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        // 7. Skills rows fade up in order from top to bottom (y 50 -> 0)
        gsap.from('.skill-row', {
          y: 50,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '#skills-list',
            start: 'top 85%',
            once: true,
          },
        });

        // 8. Experience block fades up on scroll
        gsap.from('.experience-block', {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '#experience-content',
            start: 'top 85%',
            once: true,
          },
        });

        // 9. Projects: screenshot vertical parallax (0.1) + text column fade up
        gsap.utils.toArray<HTMLElement>('.project-row').forEach((row) => {
          const imgWrap = row.querySelector<HTMLElement>('[data-parallax-img]');
          if (imgWrap) {
            gsap.fromTo(
              imgWrap,
              { yPercent: -5 },
              {
                yPercent: 5,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          }

          const textCol = row.querySelector<HTMLElement>('.project-text');
          if (textCol) {
            gsap.from(textCol, {
              y: 40,
              opacity: 0,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: row,
                start: 'top 85%',
                once: true,
              },
            });
          }
        });

        // 10. Education rows & achievement fade up on scroll
        gsap.from('.education-row', {
          y: 40,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '#education-list',
            start: 'top 85%',
            once: true,
          },
        });

        // 11. Contact background outlined name strong parallax (speed 0.5)
        gsap.fromTo(
          '#contact-watermark',
          { yPercent: -25 },
          {
            yPercent: 25,
            ease: 'none',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        // 12. Contact content (label, email, links) fade up on scroll
        gsap.from('.contact-reveal', {
          y: 32,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 85%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleUploadChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        shaderStateRef.current.uploadTexture?.(img, img.naturalWidth, img.naturalHeight);
        showToast(`Loaded ${file.name}`);
      };
      img.onerror = () => showToast('Could not load that image.');
      img.src = String(ev.target?.result ?? '');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div ref={containerRef} className="relative min-h-screen w-full bg-[#fafafa] text-zinc-900">
      {/* Top scroll progress indicator (indigo to rose) */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-indigo-600 via-indigo-500 to-rose-500 will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* 1. NAVIGATION (fixed header) */}
      <header
        className={`site-header fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isScrolled || mobileMenuOpen
            ? 'border-b border-zinc-200 bg-white/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
          {/* Left: First name with indigo full stop */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#hero');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            {PROFILE.firstName}
            <span className="text-indigo-600">.</span>
          </a>

          {/* Centre: Desktop navigation links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="text-sm font-medium text-zinc-600 transition-colors duration-200 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Hire me CTA + Mobile menu toggle */}
          <div className="flex items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Hire me
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-900 transition-colors hover:bg-zinc-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen ? (
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="border-t border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-md md:hidden"
          >
            <ul className="flex flex-col divide-y divide-zinc-200">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    className="block py-3 text-base font-medium text-zinc-800 transition-colors hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      <main>
        {/* 2. HERO (full viewport height) */}
        <section
          ref={heroSectionRef}
          id="hero"
          aria-labelledby="hero-heading"
          className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#fafafa]"
        >
          {/* Full-screen WebGL Canvas */}
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <canvas ref={canvasRef} id="gl-canvas" />
            {/* Soft directional readability wash so hero typography stays high-contrast without boxes */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fafafa]/85 via-[#fafafa]/55 to-transparent md:bg-gradient-to-l md:from-[#fafafa]/90 md:via-[#fafafa]/60 md:to-transparent" />
          </div>

          {/* Foreground: Portrait centred at the bottom, grayscale at rest */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
            <img
              id="hero-photo"
              src={PROFILE.portraitImage}
              alt={PROFILE.fullName}
              className="h-[46svh] w-auto origin-bottom object-contain object-bottom will-change-transform sm:h-[52svh] md:h-[66svh] lg:h-[74svh]"
              style={{ filter: 'grayscale(1)' }}
            />
          </div>

          {/* Foreground: Hero text (centred above photo on mobile, right-aligned on desktop) */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-start justify-center px-6 pt-24 pb-6 md:items-center md:justify-end md:pb-20 lg:px-10">
            <div
              id="hero-text"
              className="max-w-lg text-center will-change-transform md:max-w-sm md:text-left lg:max-w-md xl:max-w-lg"
            >
              <div className="hero-stagger inline-flex items-center rounded-full border border-zinc-200 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-zinc-700 backdrop-blur-sm">
                {PROFILE.badge}
              </div>

              <p className="hero-stagger mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600">
                {PROFILE.greeting}
              </p>

              <h1
                id="hero-heading"
                className="hero-stagger font-display mt-3 text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
              >
                <span className="block text-zinc-900">{PROFILE.firstName}</span>
                <span className="block text-indigo-600">{PROFILE.lastName}</span>
              </h1>

              <p className="hero-stagger mt-5 text-base leading-relaxed text-zinc-600 sm:text-lg">
                {PROFILE.heroSummary}
              </p>

              <div className="hero-stagger mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#projects');
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  View projects
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#contact');
                  }}
                  className="inline-flex items-center rounded-full border border-zinc-900 bg-white/75 px-6 py-3 text-sm font-semibold text-zinc-900 backdrop-blur-sm transition-colors duration-200 hover:border-indigo-600 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  Contact me
                </a>
              </div>
            </div>
          </div>

          {/* Upload confirmation toast */}
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-none fixed right-6 top-20 z-50 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white shadow-sm transition-all duration-300 ${
              toastMsg ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
            }`}
          >
            {toastMsg}
          </div>

          {/* Bottom WebGL control bar */}
          <div className="relative z-30 mx-auto w-full max-w-5xl px-4 pb-4 sm:px-6 sm:pb-6">
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white/85 px-4 py-2.5 backdrop-blur-md md:flex-row">
              {/* Distortion mode selector */}
              <div
                role="group"
                aria-label="Banner distortion mode"
                className="flex w-full items-center gap-1 md:w-auto"
              >
                {DISTORTION_MODES.map((item) => {
                  const isActive = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      aria-pressed={isActive}
                      className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 md:flex-none cursor-pointer ${
                        isActive
                          ? 'bg-zinc-900 text-white'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Sliders */}
              <div className="flex w-full flex-wrap items-center justify-center gap-5 md:w-auto">
                <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-600">
                  <span>Radius</span>
                  <input
                    type="range"
                    min="0.12"
                    max="0.55"
                    step="0.01"
                    value={radius}
                    onChange={(e) => setRadius(parseFloat(e.target.value))}
                    className="shader-slider w-20 sm:w-24"
                  />
                  <span className="w-8 text-right font-mono text-[11px] tabular-nums text-zinc-500">
                    {radius.toFixed(2)}
                  </span>
                </label>

                <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-600">
                  <span>Strength</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1.6"
                    step="0.02"
                    value={strength}
                    onChange={(e) => setStrength(parseFloat(e.target.value))}
                    className="shader-slider w-20 sm:w-24"
                  />
                  <span className="w-8 text-right font-mono text-[11px] tabular-nums text-zinc-500">
                    {strength.toFixed(2)}
                  </span>
                </label>
              </div>

              {/* Upload Banner button */}
              <div className="w-full md:w-auto">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadChange}
                  className="hidden"
                  aria-label="Upload custom banner image"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-900 transition-colors duration-200 hover:border-indigo-600 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 md:w-auto cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload Banner
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ABOUT */}
        <section
          id="about"
          aria-labelledby="about-label"
          className="relative overflow-hidden py-24 md:py-32"
        >
          {/* Soft indigo blurred circle in top-right corner, drifting at parallax speed 0.4 */}
          <div
            id="about-orb"
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl will-change-transform md:h-[28rem] md:w-[28rem]"
          />

          <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
            <SectionHeader id="about-label" label="ABOUT" />

            <p
              id="about-statement"
              className="font-display mt-8 text-3xl font-bold leading-[1.22] tracking-tight text-zinc-900 md:text-5xl md:leading-[1.18]"
            >
              {aboutWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="about-word inline">
                  {word}
                  {idx < aboutWords.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* 4. SKILLS */}
        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="border-t border-zinc-200 py-24 md:py-32"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <SectionHeader id="skills-heading" label="SKILLS" heading="Tools & technologies" />

            <div id="skills-list" className="mt-14 divide-y divide-zinc-200 border-y border-zinc-200">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="skill-row grid grid-cols-1 gap-3 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-8"
                >
                  <h3 className="text-sm font-semibold tracking-tight text-zinc-900 md:col-span-4 md:text-base">
                    {group.category}
                  </h3>
                  <p className="text-base leading-relaxed text-zinc-600 md:col-span-8">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. EXPERIENCE */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="border-t border-zinc-200 py-24 md:py-32"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <SectionHeader id="experience-heading" label="EXPERIENCE" />

            <div
              id="experience-content"
              className="experience-block mt-12 grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12"
            >
              {/* Left column: Period & Company */}
              <div className="md:col-span-4">
                <p className="text-sm font-semibold tracking-wide text-indigo-600">
                  {EXPERIENCE.period}
                </p>
                <p className="mt-2 text-lg font-medium text-zinc-600">{EXPERIENCE.company}</p>
              </div>

              {/* Right column: Role & 6 highlights */}
              <div className="md:col-span-8">
                <h3 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
                  {EXPERIENCE.role}
                </h3>

                <ul className="mt-8 space-y-5">
                  {EXPERIENCE.highlights.map((point) => (
                    <li
                      key={point}
                      className="border-l-2 border-indigo-200 pl-5 text-base leading-relaxed text-zinc-600 transition-colors duration-300 hover:border-indigo-600 hover:text-zinc-900"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PROJECTS */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="border-t border-zinc-200 py-24 md:py-32"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader id="projects-heading" label="PROJECTS" heading="Selected work" />

            <div className="mt-16 space-y-32 md:mt-20">
              {PROJECTS.map((project, idx) => (
                <ProjectCard key={project.index} project={project} reversed={idx % 2 === 1} />
              ))}
            </div>
          </div>
        </section>

        {/* 7. EDUCATION & ACHIEVEMENT */}
        <section
          id="education"
          aria-labelledby="education-heading"
          className="border-t border-zinc-200 py-24 md:py-32"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <SectionHeader id="education-heading" label="EDUCATION" heading="Academic background" />

            <div
              id="education-list"
              className="mt-14 divide-y divide-zinc-200 border-y border-zinc-200"
            >
              {EDUCATION.map((entry) => (
                <div
                  key={entry.period}
                  className="education-row grid grid-cols-1 gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-8"
                >
                  <p className="font-mono text-sm font-medium text-zinc-500 md:col-span-3">
                    {entry.period}
                  </p>
                  <div className="md:col-span-6">
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
                      {entry.degree}
                    </h3>
                    <p className="mt-1 text-base text-zinc-600">{entry.institution}</p>
                  </div>
                  <p className="text-sm font-semibold text-indigo-600 md:col-span-3 md:text-right">
                    {entry.grade}
                  </p>
                </div>
              ))}
            </div>

            <p className="education-row mt-10 max-w-3xl text-base leading-relaxed text-zinc-600">
              <strong className="font-semibold text-zinc-900">{ACHIEVEMENT.title}</strong>{' '}
              {ACHIEVEMENT.description}
            </p>
          </div>
        </section>
      </main>

      {/* 8. CONTACT & FOOTER */}
      <footer
        id="contact"
        aria-labelledby="contact-label"
        className="relative overflow-hidden border-t border-zinc-200 py-24 md:py-32"
      >
        {/* Background outlined watermark drifting at parallax speed 0.5 */}
        <div
          id="contact-watermark"
          aria-hidden="true"
          className="stroke-watermark font-display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-center text-[16vw] font-extrabold leading-none tracking-tight will-change-transform"
        >
          {PROFILE.watermark}
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 text-center lg:px-10">
          <p
            id="contact-label"
            className="contact-reveal text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600"
          >
            CONTACT
          </p>

          <div className="contact-reveal mt-6">
            <a
              href={`mailto:${PROFILE.email}`}
              className="link-underline font-display break-all text-2xl font-extrabold tracking-tight text-zinc-900 transition-colors hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-4 sm:break-normal sm:text-4xl md:text-5xl"
            >
              {PROFILE.email}
            </a>
          </div>

          <div className="contact-reveal mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {PROFILE.contactLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                className="text-sm font-medium text-zinc-600 transition-colors duration-200 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-4 sm:text-base"
              >
                {link.label}
              </a>
            ))}
          </div>

          <p className="mt-24 text-xs text-zinc-400 md:mt-32">
            © {currentYear} {PROFILE.fullName}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
