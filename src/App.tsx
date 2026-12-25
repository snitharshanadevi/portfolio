import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ExperienceSection } from './sections/ExperienceSection/ExperienceSection';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TECHNICAL_SKILLS = [
  {
    category: 'Frontend',
    accent: 'bg-gradient-to-br from-indigo-200/80 via-fuchsia-100/75 to-amber-100/80 text-indigo-950',
    badge: 'bg-white/85 text-indigo-900 border border-white/90 shadow-xs',
    items: ['React.js', 'JavaScript (ES6+)', 'TypeScript', 'HTML5', 'CSS3'],
  },
  {
    category: 'React',
    accent: 'bg-gradient-to-br from-sky-200/80 via-teal-100/75 to-indigo-200/80 text-sky-950',
    badge: 'bg-white/85 text-sky-900 border border-white/90 shadow-xs',
    items: [
      'Functional Components',
      'Props',
      'State',
      'React Hooks',
      'Reusable Components',
      'Conditional Rendering',
      'Component-Based Architecture',
    ],
  },
  {
    category: 'UI & Styling',
    accent: 'bg-gradient-to-br from-rose-200/80 via-orange-100/75 to-violet-200/80 text-rose-950',
    badge: 'bg-white/85 text-rose-900 border border-white/90 shadow-xs',
    items: ['Responsive Web Design', 'Tailwind CSS', 'Flexbox', 'CSS Grid', 'UI/UX Design', 'Figma'],
  },
  {
    category: 'API & Data',
    accent: 'bg-gradient-to-br from-emerald-200/80 via-cyan-100/75 to-indigo-200/80 text-teal-950',
    badge: 'bg-white/85 text-teal-900 border border-white/90 shadow-xs',
    items: ['REST API Integration', 'JSON', 'HTTP Methods', 'Dynamic Data Rendering', 'Role-Based UI (RBAC)'],
  },
  {
    category: 'Tools',
    accent: 'bg-gradient-to-br from-amber-200/80 via-rose-100/75 to-purple-200/80 text-amber-950',
    badge: 'bg-white/85 text-amber-900 border border-white/90 shadow-xs',
    items: ['Vite', 'Git', 'GitHub', 'VS Code', 'npm', 'Swagger'],
  },
  {
    category: 'Additional',
    accent: 'bg-gradient-to-br from-violet-200/80 via-pink-100/75 to-teal-100/80 text-violet-950',
    badge: 'bg-white/85 text-violet-900 border border-white/90 shadow-xs',
    items: ['Java', 'Node.js', 'MongoDB', 'Canva'],
  },
];

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_texture;
  uniform vec2 u_resolution;
  uniform vec2 u_texResolution;
  uniform vec2 u_mouse;
  uniform float u_hover;
  uniform float u_time;

  vec2 coverUV(vec2 uv, vec2 res, vec2 texRes) {
    vec2 s = res;
    vec2 i = texRes;
    float rs = s.x / s.y;
    float ri = i.x / i.y;
    vec2 newSize = rs < ri ? vec2(i.x * s.y / i.y, s.y) : vec2(s.x, i.y * s.x / i.x);
    vec2 offset = (rs < ri ? vec2((newSize.x - s.x) / 2.0, 0.0) : vec2(0.0, (newSize.y - s.y) / 2.0)) / newSize;
    return uv * s / newSize + offset;
  }

  void main() {
    float aspect = u_resolution.x / u_resolution.y;
    vec2 uv = v_uv;
    vec2 dir = uv - u_mouse;
    vec2 aspectDir = vec2(dir.x * aspect, dir.y);
    float dist = length(aspectDir);

    vec2 distortedUV = uv;
    float highlight = 0.0;
    float shadow = 0.0;
    float chromShift = 0.0;

    if (u_hover > 0.001) {
      float r = 0.28;
      float strength = 0.72;
      float t = clamp(1.0 - dist / r, 0.0, 1.0);
      float smoothFalloff = t * t * (3.0 - 2.0 * t);

      float pinch = pow(smoothFalloff, 1.35) * strength * u_hover;
      float swirl = sin(u_time * 2.0 + dist * 16.0) * 0.015 * smoothFalloff * u_hover;
      vec2 tangent = vec2(-aspectDir.y, aspectDir.x);

      vec2 offset = (dir * pinch * 0.95) + (tangent / vec2(aspect, 1.0)) * swirl;
      distortedUV = uv + offset;

      float rim = smoothstep(0.05, 0.28, t) * (1.0 - smoothstep(0.28, 0.65, t));
      float lightDot = dot(normalize(aspectDir + 0.0001), normalize(vec2(-0.6, -0.8)));
      highlight = rim * max(0.0, lightDot) * 0.22 * u_hover;
      shadow = pow(smoothFalloff, 2.6) * 0.08 * u_hover;
      chromShift = rim * 0.0035 * strength * u_hover;
    }

    vec2 sampleUV = coverUV(distortedUV, u_resolution, u_texResolution);

    vec2 shiftVec = normalize(aspectDir + 0.0001) * chromShift;
    float rCol = texture2D(u_texture, clamp(sampleUV + shiftVec, 0.0, 1.0)).r;
    float gCol = texture2D(u_texture, clamp(sampleUV, 0.0, 1.0)).g;
    float bCol = texture2D(u_texture, clamp(sampleUV - shiftVec, 0.0, 1.0)).b;

    vec3 color = vec3(rCol, gCol, bCol);
    color = color - vec3(shadow) + vec3(highlight);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const personWrapRef = useRef<HTMLDivElement>(null);
  const personRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return;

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
    const uTime = gl.getUniformLocation(program, 'u_time');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let texW = 1920;
    let texH = 1080;

    const uploadTextureSource = (source: TexImageSource, width: number, height: number) => {
      texW = width;
      texH = height;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };

    const fallback = document.createElement('canvas');
    fallback.width = 1920;
    fallback.height = 1080;
    const fCtx = fallback.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#fcfcfd';
      fCtx.fillRect(0, 0, fallback.width, fallback.height);
    }
    uploadTextureSource(fallback, fallback.width, fallback.height);

    const bannerImg = new Image();
    bannerImg.onload = () => {
      uploadTextureSource(bannerImg, bannerImg.naturalWidth, bannerImg.naturalHeight);
    };
    bannerImg.src = '/images/self/banner.png';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize);
    resize();

    const state = {
      targetX: 0.5,
      targetY: 0.5,
      mouseX: 0.5,
      mouseY: 0.5,
      targetHover: 0,
      hover: 0,
      idleTimer: null as number | null,
    };

    const handlePointerMove = (clientX: number, clientY: number) => {
      state.targetX = clientX / window.innerWidth;
      state.targetY = clientY / window.innerHeight;
      state.targetHover = 1.0;
      if (state.idleTimer) window.clearTimeout(state.idleTimer);
      state.idleTimer = window.setTimeout(() => {
        state.targetHover = 0.0;
      }, 1200);
    };

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onMouseLeave = () => {
      state.targetHover = 0.0;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = () => {
      state.targetHover = 0.0;
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    canvas.addEventListener('touchend', onTouchEnd);

    let rafId = 0;
    const startTime = performance.now();
    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      state.mouseX += (state.targetX - state.mouseX) * 0.12;
      state.mouseY += (state.targetY - state.mouseY) * 0.12;
      state.hover += (state.targetHover - state.hover) * 0.08;

      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uTexResolution, texW, texH);
      gl.uniform2f(uMouse, state.mouseX, state.mouseY);
      gl.uniform1f(uHover, state.hover);
      gl.uniform1f(uTime, elapsed);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  // Scroll-linked person image: moves to left-side center-aligned on scroll
  useEffect(() => {
    const updatePersonOnScroll = () => {
      const wrap = personWrapRef.current;
      const personImg = personRef.current;
      if (!wrap || !personImg) return;
      const maxScroll = window.innerHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      const isDesktop = window.innerWidth >= 768;
      const shiftX = isDesktop ? -progress * (window.innerWidth * 0.18) : 0;
      const imgHeight = wrap.offsetHeight || window.innerHeight * 0.65;
      const shiftY = isDesktop
        ? -progress * ((window.innerHeight - imgHeight) * 0.5)
        : -progress * (window.innerHeight * 0.18);
      const scale = 1 - progress * 0.12;

      let extraUp = 0;
      const skillsEl = document.getElementById('skillsSection');
      if (skillsEl) {
        const rect = skillsEl.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          extraUp = rect.top - window.innerHeight;
        }
      }

      wrap.style.transform = `translate(calc(-50% + ${shiftX}px), ${shiftY + extraUp}px) scale(${scale})`;

      personImg.style.filter = `grayscale(${1 - progress}) saturate(${1 + progress * 0.3})`;
    };

    window.addEventListener('scroll', updatePersonOnScroll, { passive: true });
    window.addEventListener('resize', updatePersonOnScroll, { passive: true });
    updatePersonOnScroll();

    return () => {
      window.removeEventListener('scroll', updatePersonOnScroll);
      window.removeEventListener('resize', updatePersonOnScroll);
    };
  }, []);

  // GSAP 2-stage scroll narrative:
  // Stage 1: "Hi, I am Nitharshana Devi" rises into view
  // Stage 2: Heading shrinks & moves up-left, revealing the professional bio paragraph
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '#introSection',
            start: 'top top',
            end: '+=140%',
            pin: true,
            scrub: 1.4,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          '.hero-rise',
          { y: 90, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.1, ease: 'power2.out', duration: 0.4 }
        )
          .to('#heroHeadingWrap', {
            scale: 0.65,
            y: -8,
            transformOrigin: 'left top',
            ease: 'power2.inOut',
            duration: 0.45,
          })
          .fromTo(
            '#bioParagraph',
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, ease: 'power3.out', duration: 0.45 },
            '-=0.2'
          );

        // Technical Skills cards staggered reveal
        gsap.fromTo(
          '.skill-card',
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#skillsSection',
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative w-screen overflow-x-hidden select-none bg-[#fafafa]">
      <div className="relative w-screen h-screen overflow-hidden">
        <canvas ref={canvasRef} id="gl-canvas" />
        <div
          ref={personWrapRef}
          className="pointer-events-none fixed bottom-0 left-1/2 z-10 h-[calc(60vh+65px)] sm:h-[calc(72vh+65px)] flex items-end justify-center select-none will-change-transform"
        >
          <img
            ref={personRef}
            src="/images/self/person.png"
            alt="Nitharshana Devi S"
            className="relative z-10 h-full w-auto object-contain select-none"
          />
        </div>
      </div>

      <section
        id="introSection"
        className="relative z-20 w-full min-h-screen py-16 pb-20 md:pb-16 px-4 sm:px-6 md:pl-[46vw] lg:pl-[44vw] md:pr-8 flex items-end md:items-center justify-center md:justify-start bg-transparent overflow-hidden"
      >
        <div className="w-full max-w-2xl text-center md:text-left">
          <div id="heroHeadingWrap" className="will-change-transform">
            <p className="hero-rise text-sm sm:text-base font-semibold tracking-widest uppercase text-indigo-600 mb-2">
              Hi, I am
            </p>
            <h1 className="hero-rise hero-title font-black text-zinc-900">
              Nitharshana <span className="text-indigo-600">Devi</span>
            </h1>
          </div>

          <p
            id="bioParagraph"
            className="mt-3 text-base sm:text-lg md:text-xl leading-relaxed text-zinc-600 font-normal"
          >
            Frontend Developer with professional experience contributing to enterprise web
            application development. Experienced in building{' '}
            <strong className="font-semibold text-zinc-900">React</strong> and{' '}
            <strong className="font-semibold text-zinc-900">TypeScript</strong> interfaces,{' '}
            <strong className="font-semibold text-zinc-900">reusable UI components</strong>,{' '}
            <strong className="font-semibold text-zinc-900">responsive layouts</strong>,{' '}
            <strong className="font-semibold text-zinc-900">REST API integration</strong>, and{' '}
            <strong className="font-semibold text-zinc-900">
              role-based module/permission interfaces
            </strong>
            . Interested in developing maintainable, user-friendly frontend applications and
            collaborating with backend teams.
          </p>
        </div>
      </section>

      {/* Technical Skills Cards Section */}
      <section
        id="skillsSection"
        className="relative z-20 w-full bg-white border-t border-zinc-200/80 py-20 px-4 sm:px-6 lg:px-12"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-indigo-600">
              Capabilities
            </p>
            <h2
              style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
              className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900"
            >
              Technical Skills
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TECHNICAL_SKILLS.map((group) => (
              <div
                key={group.category}
                className={`skill-card noisy-gradient-card relative overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 ${group.accent}`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/60 blur-xl"
                />
                <h3 className="relative z-10 text-base font-extrabold tracking-tight uppercase mb-4">
                  {group.category}
                </h3>
                <div className="relative z-10 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${group.badge}`}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ExperienceSection />
    </div>
  );
}

export default App;
