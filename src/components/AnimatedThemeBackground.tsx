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

  // ── 4. FOREST: Misty canopy gradient with softly drifting fireflies ──
  if (theme === 'forest') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background: isDark
            ? `linear-gradient(180deg, #07140d 0%, #0d2618 ${45 - scrollProgress * 8}%, #113320 78%, #07180f 100%)`
            : `linear-gradient(180deg, #e7f4e8 0%, #cfe8d4 ${45 - scrollProgress * 8}%, #b3dab9 80%, #8fc59a 100%)`,
        }}
      >
        {particles.slice(0, 18).map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full scenic-firefly"
            style={{
              left: `${p.left}%`,
              top: `${p.top + 18}%`,
              width: `${p.size + 2}px`,
              height: `${p.size + 2}px`,
              backgroundColor: isDark ? 'rgba(217, 249, 157, 0.75)' : 'rgba(255, 255, 210, 0.85)',
              boxShadow: isDark ? '0 0 10px rgba(163, 230, 53, 0.7)' : '0 0 8px rgba(132, 204, 22, 0.4)',
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration + 3}s`,
            }}
          />
        ))}
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[22vh] w-full"
          style={{ transform: `translateY(${horizonRise * 0.5}px)` }}
        >
          <path
            d="M0,130 C240,80 480,155 720,105 C960,55 1200,145 1440,100 L1440,200 L0,200 Z"
            fill={isDark ? 'rgba(8, 28, 17, 0.82)' : 'rgba(45, 110, 68, 0.22)'}
          />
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

  // Default: Emerald serene aurora & gentle winter sparkles
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background: isDark
          ? `linear-gradient(180deg, #071713 0%, #0c2c24 ${42 - scrollProgress * 8}%, #10382e 78%, #071b16 100%)`
          : `linear-gradient(180deg, #ecf8f2 0%, #d4efe3 ${42 - scrollProgress * 8}%, #b7e4d0 80%, #98d4b9 100%)`,
      }}
    >
      <div
        className="absolute -left-[10%] top-[6%] w-[120%] h-[38vh] rounded-full blur-3xl scenic-aurora-sway opacity-55"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, rgba(16,185,129,0.22), rgba(56,189,248,0.18), rgba(52,211,153,0.22))'
            : 'linear-gradient(90deg, rgba(255,255,255,0.7), rgba(110,231,183,0.35), rgba(125,211,252,0.3))',
          transform: `translateY(${celestialShift * 0.4}px)`,
        }}
      />
      {particles.slice(0, 18).map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full scenic-twinkle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: isDark ? 'rgba(209, 250, 229, 0.7)' : 'rgba(255, 255, 255, 0.85)',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration + 1}s`,
          }}
        />
      ))}
    </div>
  );
}
