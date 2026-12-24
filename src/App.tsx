import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Upload } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type DistortionMode = 0 | 1 | 2;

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
  uniform float u_radius;
  uniform float u_strength;
  uniform float u_time;
  uniform int u_mode;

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
      float r = max(0.001, u_radius);
      float t = clamp(1.0 - dist / r, 0.0, 1.0);
      float smoothFalloff = t * t * (3.0 - 2.0 * t);

      if (u_mode == 0) {
        float pinch = pow(smoothFalloff, 1.35) * u_strength * u_hover;
        float swirl = sin(u_time * 2.0 + dist * 16.0) * 0.015 * smoothFalloff * u_hover;
        vec2 tangent = vec2(-aspectDir.y, aspectDir.x);

        vec2 offset = (dir * pinch * 0.95) + (tangent / vec2(aspect, 1.0)) * swirl;
        distortedUV = uv + offset;

        float rim = smoothstep(0.05, 0.28, t) * (1.0 - smoothstep(0.28, 0.65, t));
        float lightDot = dot(normalize(aspectDir + 0.0001), normalize(vec2(-0.6, -0.8)));
        highlight = rim * max(0.0, lightDot) * 0.22 * u_hover;
        shadow = pow(smoothFalloff, 2.6) * 0.08 * u_hover;
        chromShift = rim * 0.0035 * u_strength * u_hover;

      } else if (u_mode == 1) {
        float bulge = pow(smoothFalloff, 1.2) * u_strength * 0.85 * u_hover;
        distortedUV = uv - dir * bulge;

        float domeLight = dot(normalize(aspectDir + 0.0001), normalize(vec2(0.5, 0.7)));
        highlight = smoothFalloff * (1.0 - smoothFalloff) * 4.0 * max(0.0, domeLight) * 0.2 * u_hover;
        chromShift = smoothFalloff * 0.0028 * u_strength * u_hover;

      } else {
        float wave = sin(dist * 42.0 - u_time * 5.2);
        float amp = wave * smoothFalloff * u_strength * 0.032 * u_hover;
        vec2 radial = normalize(aspectDir + 0.0001) / vec2(aspect, 1.0);
        distortedUV = uv + radial * amp;

        highlight = max(0.0, wave) * smoothFalloff * 0.14 * u_hover;
        shadow = max(0.0, -wave) * smoothFalloff * 0.05 * u_hover;
        chromShift = abs(wave) * smoothFalloff * 0.0022 * u_strength * u_hover;
      }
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const personRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<DistortionMode>(0);
  const [radius, setRadius] = useState(0.28);
  const [strength, setStrength] = useState(0.72);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const stateRef = useRef({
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

  useEffect(() => {
    stateRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    stateRef.current.radius = radius;
  }, [radius]);

  useEffect(() => {
    stateRef.current.strength = strength;
  }, [strength]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  // WebGL setup & render loop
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

    const uploadTextureSource = (source: TexImageSource, width: number, height: number) => {
      texW = width;
      texH = height;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };
    stateRef.current.uploadTexture = uploadTextureSource;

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

    const handlePointerMove = (clientX: number, clientY: number) => {
      const s = stateRef.current;
      s.targetX = clientX / window.innerWidth;
      s.targetY = clientY / window.innerHeight;
      s.targetHover = 1.0;
      if (s.idleTimer) window.clearTimeout(s.idleTimer);
      s.idleTimer = window.setTimeout(() => {
        s.targetHover = 0.0;
      }, 1200);
    };

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY);
    const onMouseLeave = () => {
      stateRef.current.targetHover = 0.0;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = () => {
      stateRef.current.targetHover = 0.0;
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
      const s = stateRef.current;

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

  // Scroll-linked person image: moves to left-center and transitions from B&W to color
  useEffect(() => {
    const updatePersonOnScroll = () => {
      const personImg = personRef.current;
      if (!personImg) return;
      const maxScroll = window.innerHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      const shiftX = -progress * (window.innerWidth * 0.26);
      const imgHeight = personImg.offsetHeight || window.innerHeight * 0.65;
      const shiftY = -progress * ((window.innerHeight - imgHeight) * 0.5);
      const scale = 1 - progress * 0.14;
      personImg.style.transform = `translate(calc(-50% + ${shiftX}px), ${shiftY}px) scale(${scale})`;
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

  // Self Intro Section: 2-stage GSAP ScrollTrigger animation
  // Stage 1: "Hi, I am Nitharshana Devi" rises & slides into view
  // Stage 2: On next scroll, the heading shrinks and moves up, revealing the bio paragraph
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '#heroTitleSection',
            start: 'top 70%',
            end: 'bottom 20%',
            scrub: 0.6,
          },
        });

        // Stage 1: Reveal "Nitharshana" (rise up) and "Devi" (slide from right)
        tl.fromTo(
          '#nitharshanaText',
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }
        )
          .fromTo(
            '#deviText',
            { x: 90, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
            '-=0.22'
          )
          // Stage 2: Shrink heading and move it up to make room for the self-intro paragraph
          .to('#heroHeadingWrap', {
            scale: 0.56,
            y: -56,
            transformOrigin: 'left top',
            duration: 0.45,
            ease: 'power2.inOut',
          })
          // Reveal self-intro paragraph and highlight skill badges
          .fromTo(
            '#bioParagraph',
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
            '-=0.25'
          )
          .fromTo(
            '.skill-highlight',
            { y: 8, opacity: 0.5 },
            { y: 0, opacity: 1, stagger: 0.05, duration: 0.3, ease: 'power2.out' },
            '-=0.2'
          );
      });
    },
    { scope: containerRef }
  );

  const handleUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        stateRef.current.uploadTexture?.(img, img.naturalWidth, img.naturalHeight);
        showToast(`Loaded ${file.name}`);
      };
      img.onerror = () => showToast('Could not load that image.');
      img.src = String(ev.target?.result ?? '');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div ref={containerRef} className="relative w-screen overflow-x-hidden select-none bg-[#fafafa]">
      {/* Full-viewport WebGL Canvas + Person */}
      <div className="relative w-screen h-screen overflow-hidden">
        <canvas ref={canvasRef} id="gl-canvas" />
        <img
          ref={personRef}
          id="personImg"
          src="/images/self/person.png"
          alt="Nitharshana Devi S"
          className="pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 z-10 h-[calc(60vh+5px)] sm:h-[calc(72vh+5px)] w-auto object-contain select-none will-change-transform"
        />
      </div>

      {/* Right-side centered 2-stage GSAP scroll section */}
      <section
        id="heroTitleSection"
        className="relative z-20 w-full min-h-screen py-16 px-6 flex items-center justify-center md:justify-end md:pr-[6vw] bg-transparent overflow-hidden"
      >
        <div className="w-full md:w-[54vw] max-w-2xl text-center md:text-left">
          <div id="heroHeadingWrap" className="will-change-transform">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              Frontend Developer · React &amp; TypeScript
            </div>
            <p className="text-sm sm:text-base font-semibold tracking-widest uppercase text-indigo-600 mb-2">
              Hi, I am
            </p>
            <h1
              style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
              className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-4 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08]"
            >
              <span className="inline-block overflow-hidden py-2">
                <span id="nitharshanaText" className="inline-block text-zinc-900">
                  Nitharshana
                </span>
              </span>
              <span id="deviText" className="inline-block py-2 text-indigo-600">
                Devi
              </span>
            </h1>
          </div>

          <p
            id="bioParagraph"
            className="mt-2 text-base sm:text-lg md:text-xl leading-relaxed text-zinc-600 font-normal"
          >
            Experienced in building{' '}
            <span className="skill-highlight inline-block font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-md">
              React
            </span>{' '}
            and{' '}
            <span className="skill-highlight inline-block font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-md">
              TypeScript
            </span>{' '}
            interfaces,{' '}
            <span className="skill-highlight inline-block font-semibold text-zinc-900 underline decoration-indigo-400 decoration-2 underline-offset-4">
              reusable UI components
            </span>
            ,{' '}
            <span className="skill-highlight inline-block font-semibold text-zinc-900 underline decoration-rose-400 decoration-2 underline-offset-4">
              responsive layouts
            </span>
            ,{' '}
            <span className="skill-highlight inline-block font-semibold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded-md">
              REST API integration
            </span>
            , and{' '}
            <span className="skill-highlight inline-block font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-md">
              role-based module/permission interfaces
            </span>
            . Interested in developing maintainable, user-friendly frontend applications and
            collaborating with backend teams.
          </p>
        </div>
      </section>

      {/* Subtle top-left badge */}
      <div className="pointer-events-none fixed top-4 left-4 sm:top-5 sm:left-6 z-20 flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/80 backdrop-blur-md border border-zinc-200/80 shadow-sm">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span className="text-xs sm:text-sm font-medium text-zinc-800 tracking-tight">
          Move cursor across the banner
        </span>
      </div>

      {/* Upload status toast */}
      <div
        className={`pointer-events-none fixed top-4 right-4 sm:top-5 sm:right-6 z-30 transition-all duration-300 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-medium shadow-lg ${
          toastMsg ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMsg ?? 'Banner loaded'}
      </div>

      {/* Floating Bottom Toolbar */}
      <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 w-[94vw] max-w-4xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/85 backdrop-blur-xl border border-zinc-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
          <div
            className="flex items-center p-1 rounded-xl bg-zinc-100/90 border border-zinc-200/60 w-full md:w-auto justify-between md:justify-start"
            role="group"
            aria-label="Distortion Mode"
          >
            {(
              [
                { id: 0, label: 'Concave (Pinch In)' },
                { id: 1, label: 'Convex (Liquid Bulge)' },
                { id: 2, label: 'Liquid Ripple' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  mode === item.id
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 sm:gap-5 w-full md:w-auto justify-center">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 whitespace-nowrap">
              <span>Radius</span>
              <input
                type="range"
                min="0.12"
                max="0.55"
                step="0.01"
                value={radius}
                onChange={(e) => setRadius(parseFloat(e.target.value))}
                className="w-20 sm:w-24"
              />
              <span className="w-8 text-right tabular-nums text-zinc-400">
                {radius.toFixed(2)}
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 whitespace-nowrap">
              <span>Strength</span>
              <input
                type="range"
                min="0.1"
                max="1.6"
                step="0.02"
                value={strength}
                onChange={(e) => setStrength(parseFloat(e.target.value))}
                className="w-20 sm:w-24"
              />
              <span className="w-8 text-right tabular-nums text-zinc-400">
                {strength.toFixed(2)}
              </span>
            </label>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.98] text-white text-xs font-medium transition-all shadow-sm whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Banner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
