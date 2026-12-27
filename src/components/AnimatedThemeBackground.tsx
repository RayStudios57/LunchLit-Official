import { useEffect, useMemo, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Scroll-responsive, soothing animated scenic backgrounds tailored to each theme.
 * Renders fixed behind all app content with pointer-events-none so interactions are untouched.
 */
export function AnimatedThemeBackground() {
  const { theme, colorMode, animatedBackground } = useTheme();
  const [scrollProgress, setScrollProgress] = useState(0);

  const isDark = useMemo(() => {
    if (colorMode === 'dark') return true;
    if (colorMode === 'light') return false;
    return typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  }, [colorMode]);

  useEffect(() => {
    if (!animatedBackground) return;
    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        setScrollProgress(progress);
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [animatedBackground]);

  // Precomputed stars / fireflies / sparkles so positions stay stable across renders
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: ((i * 37) % 94) + 3,
        top: ((i * 23) % 62) + 3,
        size: 1.5 + ((i * 7) % 3),
        delay: (i * 0.45) % 5,
        duration: 3 + ((i * 11) % 4),
      })),
    []
  );

  if (!animatedBackground) return null;

  // Parallax offsets driven gently by scroll (0 -> 1)
  const celestialShift = scrollProgress * 42; // subtle drift
  const horizonRise = (1 - scrollProgress) * 18; // river/waves settle gently into view as you scroll down

  // ── 1. MIDNIGHT: Glowing moon -> gradient night sky -> calm shimmering river ──
  if (theme === 'midnight') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #070b1e 0%, #0e1638 ${32 - scrollProgress * 8}%, #15254d ${64 - scrollProgress * 12}%, #0c233a 84%, #061426 100%)`
            : `linear-gradient(180deg, #cfd9f7 0%, #dce4fa ${32 - scrollProgress * 8}%, #c9daf6 ${66 - scrollProgress * 10}%, #adc8ec 86%, #8eb2e0 100%)`,
        }}
      >
        {/* Subtle twinkling stars */}
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full scenic-twinkle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: isDark ? 'rgba(226, 232, 255, 0.85)' : 'rgba(255, 255, 255, 0.85)',
              boxShadow: isDark ? '0 0 6px rgba(165, 180, 252, 0.8)' : 'none',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              transform: `translateY(${-scrollProgress * 22}px)`,
            }}
          />
        ))}

        {/* Luminous Moon at top */}
        <div
          className="absolute right-[10%] sm:right-[14%] top-[8%] transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${celestialShift * 0.65}px)` }}
        >
          <div
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full scenic-breathe"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 35% 35%, #f8fafc 0%, #e0e7ff 55%, #93c5fd 100%)'
                : 'radial-gradient(circle at 35% 35%, #ffffff 0%, #eef2ff 60%, #c7d2fe 100%)',
              boxShadow: isDark
                ? '0 0 55px rgba(165, 180, 252, 0.45), 0 0 120px rgba(99, 102, 241, 0.25)'
                : '0 0 50px rgba(255, 255, 255, 0.8), 0 0 90px rgba(129, 140, 248, 0.25)',
            }}
          />
        </div>

        {/* Soft rolling hills silhouette */}
        <div
          className="absolute inset-x-0 bottom-[16%] h-32 transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${horizonRise}px)` }}
        >
          <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="w-full h-full">
            <path
              d="M0,130 C240,70 420,170 720,115 C1020,60 1220,150 1440,105 L1440,200 L0,200 Z"
              fill={isDark ? 'rgba(15, 23, 52, 0.72)' : 'rgba(116, 142, 198, 0.28)'}
            />
          </svg>
        </div>

        {/* Calm Night River at bottom with moonlight shimmer */}
        <div
          className="absolute inset-x-0 bottom-0 h-[26vh] min-h-[150px] overflow-hidden transition-transform duration-300 ease-out"
          style={{
            transform: `translateY(${horizonRise * 0.5}px)`,
            background: isDark
              ? 'linear-gradient(180deg, rgba(16, 42, 76, 0.85) 0%, rgba(10, 29, 54, 0.95) 60%, rgba(6, 18, 36, 0.98) 100%)'
              : 'linear-gradient(180deg, rgba(125, 165, 224, 0.55) 0%, rgba(92, 134, 204, 0.65) 65%, rgba(69, 108, 179, 0.72) 100%)',
          }}
        >
          {/* Moonlight reflection pillar shimmering gently on the river */}
          <div className="absolute right-[10%] sm:right-[14%] top-0 bottom-0 w-28 sm:w-36 flex flex-col items-center justify-around py-3">
            {Array.from({ length: 7 }, (_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full scenic-river-shimmer"
                style={{
                  width: `${40 + ((i * 17) % 55)}%`,
                  backgroundColor: isDark ? 'rgba(224, 231, 255, 0.28)' : 'rgba(255, 255, 255, 0.5)',
                  animationDelay: `${i * 0.4}s`,
                }}
              />
            ))}
          </div>
          {/* Gentle animated wave band */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 w-[200%] h-10 opacity-45 scenic-wave-drift"
          >
            <path
              d="M0,40 Q180,10 360,40 T720,40 T1080,40 T1440,40 L1440,120 L0,120 Z"
              fill={isDark ? 'rgba(96, 165, 250, 0.16)' : 'rgba(255, 255, 255, 0.35)'}
            />
          </svg>
        </div>
      </div>
    );
  }

  // ── 2. OCEAN: Serene horizon sky -> rolling translucent aqua waves ──
  if (theme === 'ocean') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #061826 0%, #0a2a3f ${40 - scrollProgress * 10}%, #0d455e 75%, #07293c 100%)`
            : `linear-gradient(180deg, #e0f4fc 0%, #c8eaf8 ${42 - scrollProgress * 10}%, #9dd7ee 78%, #77c2e2 100%)`,
        }}
      >
        {/* Horizon glow */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[28%] w-[70vw] h-[40vh] rounded-full blur-3xl opacity-45 scenic-breathe"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(34,211,238,0.28) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, transparent 70%)',
            transform: `translate(-50%, ${celestialShift * 0.5}px)`,
          }}
        />
        {/* Layered ocean waves */}
        <div
          className="absolute inset-x-0 bottom-0 h-[28vh] overflow-hidden"
          style={{ transform: `translateY(${horizonRise * 0.6}px)` }}
        >
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute bottom-0 w-[200%] h-full scenic-wave-drift opacity-55">
            <path
              d="M0,70 C240,20 480,120 720,70 C960,20 1200,120 1440,70 L1440,160 L0,160 Z"
              fill={isDark ? 'rgba(14, 165, 233, 0.22)' : 'rgba(56, 189, 248, 0.28)'}
            />
          </svg>
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 w-[200%] h-[78%] scenic-wave-drift-slow opacity-70"
          >
            <path
              d="M0,95 C260,135 460,40 720,95 C980,145 1180,45 1440,95 L1440,160 L0,160 Z"
              fill={isDark ? 'rgba(6, 182, 212, 0.25)' : 'rgba(14, 165, 233, 0.28)'}
            />
          </svg>
        </div>
      </div>
    );
  }

  // ── 3. SUNSET: Warm golden hour dusk sun & layered silhouettes ──
  if (theme === 'sunset') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #1b1124 0%, #3d1d2f ${38 - scrollProgress * 8}%, #6b2f2e 72%, #29141b 100%)`
            : `linear-gradient(180deg, #ffe8d6 0%, #ffd0b5 ${38 - scrollProgress * 8}%, #f8a997 74%, #d9828b 100%)`,
        }}
      >
        {/* Sinking sunset sun */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[18%] w-40 h-40 sm:w-56 sm:h-56 rounded-full scenic-breathe"
          style={{
            transform: `translate(-50%, ${celestialShift * 1.1}px)`,
            background: isDark
              ? 'radial-gradient(circle, rgba(251,146,60,0.45) 0%, rgba(244,63,94,0.18) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(255,237,213,0.95) 0%, rgba(251,146,60,0.5) 55%, transparent 75%)',
          }}
        />
        {/* Mountain ridge silhouette */}
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[24vh] w-full"
          style={{ transform: `translateY(${horizonRise * 0.5}px)` }}
        >
          <path
            d="M0,120 L180,75 L360,130 L590,60 L820,125 L1080,70 L1290,115 L1440,85 L1440,220 L0,220 Z"
            fill={isDark ? 'rgba(28, 12, 22, 0.72)' : 'rgba(190, 95, 110, 0.25)'}
          />
          <path
            d="M0,155 L260,125 L520,165 L780,120 L1060,160 L1320,130 L1440,150 L1440,220 L0,220 Z"
            fill={isDark ? 'rgba(18, 9, 15, 0.88)' : 'rgba(145, 65, 85, 0.28)'}
          />
        </svg>
      </div>
    );
  }

  // ── 4. FOREST: Actual layered pine forest with drifting mist & fireflies ──
  if (theme === 'forest') {
    // Reusable SVG path for a realistic multi-tier pine tree silhouette
    const pineTree = (cx: number, baseY: number, height: number, width: number) => {
      const top = baseY - height;
      const w1 = width * 0.42;
      const w2 = width * 0.68;
      const w3 = width * 0.92;
      const w4 = width;
      const y1 = top + height * 0.28;
      const y2 = top + height * 0.50;
      const y3 = top + height * 0.72;
      const y4 = top + height * 0.91;
      const trunkW = Math.max(2, width * 0.1);
      return `M${cx},${top} L${cx + w1},${y1} L${cx + w1 * 0.45},${y1 - height * 0.04} L${cx + w2},${y2} L${cx + w2 * 0.48},${y2 - height * 0.05} L${cx + w3},${y3} L${cx + w3 * 0.52},${y3 - height * 0.05} L${cx + w4},${y4} L${cx + trunkW},${y4} L${cx + trunkW},${baseY} L${cx - trunkW},${baseY} L${cx - trunkW},${y4} L${cx - w4},${y4} L${cx - w3 * 0.52},${y3 - height * 0.05} L${cx - w3},${y3} L${cx - w2 * 0.48},${y2 - height * 0.05} L${cx - w2},${y2} L${cx - w1 * 0.45},${y1 - height * 0.04} L${cx - w1},${y1} Z`;
    };

    const farTrees = [
      { cx: 50, h: 120, w: 30 }, { cx: 125, h: 145, w: 34 }, { cx: 210, h: 110, w: 28 },
      { cx: 305, h: 138, w: 32 }, { cx: 400, h: 115, w: 26 }, { cx: 495, h: 142, w: 35 },
      { cx: 590, h: 108, w: 28 }, { cx: 685, h: 136, w: 32 }, { cx: 775, h: 122, w: 30 },
      { cx: 870, h: 146, w: 34 }, { cx: 960, h: 114, w: 28 }, { cx: 1055, h: 140, w: 33 },
      { cx: 1150, h: 118, w: 29 }, { cx: 1245, h: 144, w: 34 }, { cx: 1340, h: 126, w: 30 },
      { cx: 1410, h: 112, w: 26 },
    ];

    const midTrees = [
      { cx: 20, h: 175, w: 46 }, { cx: 95, h: 150, w: 38 }, { cx: 175, h: 190, w: 48 },
      { cx: 280, h: 145, w: 38 }, { cx: 370, h: 168, w: 42 }, { cx: 525, h: 142, w: 36 },
      { cx: 640, h: 160, w: 40 }, { cx: 820, h: 148, w: 38 }, { cx: 930, h: 170, w: 44 },
      { cx: 1040, h: 152, w: 38 }, { cx: 1190, h: 182, w: 46 }, { cx: 1295, h: 158, w: 40 },
      { cx: 1390, h: 188, w: 50 },
    ];

    const nearTrees = [
      { cx: 10, h: 245, w: 68 }, { cx: 88, h: 210, w: 56 }, { cx: 165, h: 165, w: 44 },
      { cx: 1280, h: 172, w: 46 }, { cx: 1355, h: 222, w: 58 }, { cx: 1430, h: 255, w: 72 },
    ];

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #06140c 0%, #0b2416 ${36 - scrollProgress * 8}%, #123622 68%, #071b10 100%)`
            : `linear-gradient(180deg, #e6f5e6 0%, #cde9d0 ${38 - scrollProgress * 8}%, #a6d6b1 72%, #6ea87f 100%)`,
        }}
      >
        {/* Soft forest canopy sunbeams / moonlight shafts */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at 50% 8%, rgba(134, 239, 172, 0.22) 0%, transparent 62%)'
              : 'linear-gradient(125deg, transparent 15%, rgba(255, 255, 230, 0.45) 30%, transparent 45%, rgba(255, 255, 230, 0.3) 65%, transparent 78%)',
          }}
        />

        {/* Fireflies drifting gently between the trees */}
        {particles.slice(0, 20).map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full scenic-firefly"
            style={{
              left: `${p.left}%`,
              top: `${p.top + 22}%`,
              width: `${p.size + 2}px`,
              height: `${p.size + 2}px`,
              backgroundColor: isDark ? 'rgba(217, 249, 157, 0.85)' : 'rgba(254, 249, 195, 0.9)',
              boxShadow: isDark ? '0 0 10px rgba(163, 230, 53, 0.75)' : '0 0 8px rgba(163, 230, 53, 0.45)',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration + 3}s`,
            }}
          />
        ))}

        {/* Far misty pine treeline */}
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-[6%] h-[28vh] min-h-[160px] w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${horizonRise * 0.9}px)` }}
        >
          <path
            d="M0,210 C280,175 560,225 840,185 C1120,150 1300,205 1440,180 L1440,260 L0,260 Z"
            fill={isDark ? 'rgba(20, 62, 38, 0.55)' : 'rgba(72, 138, 92, 0.25)'}
          />
          {farTrees.map((t, i) => (
            <path
              key={i}
              d={pineTree(t.cx, 260, t.h, t.w)}
              fill={isDark ? 'rgba(18, 56, 34, 0.72)' : 'rgba(62, 128, 82, 0.34)'}
            />
          ))}
        </svg>

        {/* Soft rolling mist layer between far and mid forest */}
        <div
          className="absolute inset-x-0 bottom-[4%] h-24 blur-2xl opacity-45 scenic-aurora-sway"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, rgba(167, 243, 208, 0.08), rgba(110, 231, 183, 0.16), rgba(167, 243, 208, 0.08))'
              : 'linear-gradient(90deg, rgba(255,255,255,0.4), rgba(240,253,244,0.65), rgba(255,255,255,0.4))',
          }}
        />

        {/* Mid-ground pine trees */}
        <svg
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[30vh] min-h-[180px] w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${horizonRise * 0.5}px)` }}
        >
          {midTrees.map((t, i) => (
            <path
              key={i}
              d={pineTree(t.cx, 280, t.h, t.w)}
              fill={isDark ? 'rgba(10, 38, 22, 0.88)' : 'rgba(42, 102, 62, 0.48)'}
            />
          ))}
        </svg>

        {/* Foreground framing pine trees & forest floor */}
        <svg
          viewBox="0 0 1440 300"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[34vh] min-h-[200px] w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${horizonRise * 0.18}px)` }}
        >
          <path
            d="M0,268 Q360,252 720,270 T1440,262 L1440,300 L0,300 Z"
            fill={isDark ? 'rgba(5, 22, 12, 0.96)' : 'rgba(28, 76, 44, 0.65)'}
          />
          {nearTrees.map((t, i) => (
            <path
              key={i}
              d={pineTree(t.cx, 300, t.h, t.w)}
              fill={isDark ? 'rgba(5, 22, 12, 0.96)' : 'rgba(28, 76, 44, 0.62)'}
            />
          ))}
        </svg>
      </div>
    );
  }

  // ── 5. LAVENDER: Dreamy pastel aurora ribbons & stardust ──
  if (theme === 'lavender') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #130b24 0%, #241442 ${42 - scrollProgress * 8}%, #301b52 78%, #160c29 100%)`
            : `linear-gradient(180deg, #f3ecff 0%, #e5d6fd ${42 - scrollProgress * 8}%, #d8c2fa 78%, #c7aaf6 100%)`,
        }}
      >
        <div
          className="absolute -left-[10%] top-[10%] w-[120%] h-[42vh] rounded-full blur-3xl scenic-aurora-sway opacity-55"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, rgba(192,132,252,0.22), rgba(244,114,182,0.18), rgba(129,140,248,0.22))'
              : 'linear-gradient(90deg, rgba(255,255,255,0.65), rgba(216,180,254,0.45), rgba(244,114,182,0.25))',
            transform: `translateY(${celestialShift * 0.4}px)`,
          }}
        />
        {particles.slice(0, 20).map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full scenic-twinkle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: isDark ? 'rgba(243, 232, 255, 0.8)' : 'rgba(255, 255, 255, 0.9)',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration + 1}s`,
            }}
          />
        ))}
      </div>
    );
  }

  // ── 6. EMERALD (default) / SUMMER / MATRIX ──
  if (theme === 'matrix') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #020a05 0%, #05160b 55%, #020904 100%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 36px, rgba(34,197,94,0.16) 37px, transparent 38px)',
          }}
        />
        {particles.slice(0, 18).map((p) => (
          <span
            key={p.id}
            className="absolute w-px h-16 rounded-full scenic-matrix-drop"
            style={{
              left: `${p.left}%`,
              top: '-10%',
              background: 'linear-gradient(180deg, transparent, rgba(74,222,128,0.55), transparent)',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration + 2}s`,
            }}
          />
        ))}
      </div>
    );
  }

  // Default: Emerald — faceted gemmy crystal emeralds & prismatic glints
  const emeraldGems = [
    { left: '8%', top: '14%', size: 84, rot: -18, delay: 0, dur: 9, op: 0.42 },
    { left: '82%', top: '12%', size: 96, rot: 22, delay: 1.5, dur: 11, op: 0.45 },
    { left: '22%', top: '58%', size: 62, rot: 12, delay: 0.8, dur: 10, op: 0.34 },
    { left: '74%', top: '62%', size: 78, rot: -24, delay: 2.2, dur: 12, op: 0.38 },
    { left: '48%', top: '26%', size: 46, rot: 30, delay: 3.1, dur: 8, op: 0.26 },
    { left: '12%', top: '80%', size: 110, rot: 14, delay: 0.4, dur: 13, op: 0.32 },
    { left: '86%', top: '82%', size: 88, rot: -12, delay: 1.9, dur: 11, op: 0.34 },
    { left: '54%', top: '78%', size: 54, rot: -32, delay: 2.6, dur: 9.5, op: 0.25 },
  ];

  const sparkles = [
    { left: '15%', top: '22%', size: 16, delay: 0.2 },
    { left: '78%', top: '20%', size: 20, delay: 1.1 },
    { left: '36%', top: '14%', size: 13, delay: 2.4 },
    { left: '62%', top: '38%', size: 15, delay: 0.7 },
    { left: '25%', top: '64%', size: 18, delay: 1.8 },
    { left: '88%', top: '54%', size: 14, delay: 3.0 },
    { left: '46%', top: '74%', size: 16, delay: 1.5 },
    { left: '70%', top: '82%', size: 13, delay: 2.7 },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background: isDark
          ? `linear-gradient(150deg, #041914 0%, #062b22 ${38 - scrollProgress * 8}%, #093b2f 70%, #031712 100%)`
          : `linear-gradient(150deg, #eafaf3 0%, #ccf2e1 ${40 - scrollProgress * 8}%, #a6e6cb 74%, #7ed5b2 100%)`,
      }}
    >
      {/* Faceted crystal ambient glow */}
      <div
        className="absolute inset-0 opacity-50 scenic-breathe"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 20% 22%, rgba(16,185,129,0.28) 0%, transparent 48%), radial-gradient(circle at 82% 76%, rgba(45,212,191,0.22) 0%, transparent 50%)'
            : 'radial-gradient(circle at 22% 20%, rgba(255,255,255,0.85) 0%, transparent 50%), radial-gradient(circle at 80% 74%, rgba(52,211,153,0.32) 0%, transparent 52%)',
        }}
      />

      {/* Soft geometric crystal facet rays */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-20"
        style={{ transform: `translateY(${-scrollProgress * 24}px)` }}
      >
        <polygon points="0,0 480,0 240,420" fill={isDark ? '#10b981' : '#ffffff'} opacity="0.28" />
        <polygon points="960,0 1440,0 1180,380" fill={isDark ? '#14b8a6' : '#ffffff'} opacity="0.22" />
        <polygon points="480,0 960,0 720,340" fill={isDark ? '#34d399' : '#6ee7b7'} opacity="0.16" />
        <polygon points="240,900 780,520 1200,900" fill={isDark ? '#059669' : '#10b981'} opacity="0.22" />
      </svg>

      {/* Floating Faceted Emerald Gems */}
      {emeraldGems.map((gem, idx) => (
        <div
          key={idx}
          className="absolute scenic-gem-float"
          style={{
            left: gem.left,
            top: gem.top,
            width: `${gem.size}px`,
            height: `${gem.size * 1.18}px`,
            opacity: gem.op,
            animationDelay: `${gem.delay}s`,
            animationDuration: `${gem.dur}s`,
            transform: `translateY(${-scrollProgress * (20 + (idx % 3) * 12)}px) rotate(${gem.rot}deg)`,
          }}
        >
          <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-[0_0_18px_rgba(16,185,129,0.45)]">
            {/* Outer emerald cut octagon/hex crystal */}
            <polygon
              points="50,2 90,32 90,88 50,118 10,88 10,32"
              fill={isDark ? '#059669' : '#10b981'}
            />
            {/* Top bright facet */}
            <polygon
              points="50,2 90,32 50,48 10,32"
              fill={isDark ? '#6ee7b7' : '#d1fae5'}
              opacity="0.85"
            />
            {/* Left mid-light facet */}
            <polygon
              points="10,32 50,48 30,80 10,88"
              fill={isDark ? '#34d399' : '#6ee7b7'}
              opacity="0.72"
            />
            {/* Right deep facet */}
            <polygon
              points="90,32 90,88 70,80 50,48"
              fill={isDark ? '#047857' : '#059669'}
              opacity="0.9"
            />
            {/* Bottom deep shadow facet */}
            <polygon
              points="30,80 70,80 50,118"
              fill={isDark ? '#064e3b' : '#047857'}
              opacity="0.92"
            />
            {/* Center table facet */}
            <polygon
              points="50,24 72,42 72,76 50,94 28,76 28,42"
              fill={isDark ? '#10b981' : '#34d399'}
              stroke={isDark ? 'rgba(209,250,229,0.6)' : 'rgba(255,255,255,0.8)'}
              strokeWidth="1.5"
              opacity="0.75"
            />
          </svg>
        </div>
      ))}

      {/* Crisp 4-point diamond crystal glints */}
      {sparkles.map((sp, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="absolute scenic-twinkle"
          style={{
            left: sp.left,
            top: sp.top,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            animationDelay: `${sp.delay}s`,
            animationDuration: `${3.2 + (i % 3)}s`,
          }}
        >
          <path
            d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z"
            fill={isDark ? 'rgba(209, 250, 229, 0.92)' : 'rgba(255, 255, 255, 0.95)'}
          />
        </svg>
      ))}
    </div>
  );
}
