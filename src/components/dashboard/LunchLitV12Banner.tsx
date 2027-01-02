import { useState, useEffect } from 'react';
import { X, Sparkles, Snowflake, ShieldCheck, Vote, GraduationCap, ArrowRight, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

// Winter snowflakes drifting gently across the banner
const SNOWFLAKES = ['❄', '❅', '❆', '✧', '✦', '❄️'];

interface LunchLitV12BannerProps {
  onNavigate?: (tab: string) => void;
  onOpenWrapped?: () => void;
}

export function LunchLitV12Banner({ onNavigate, onOpenWrapped }: LunchLitV12BannerProps) {
  const [visible, setVisible] = useState(false);
  const [snowflakes, setSnowflakes] = useState<Array<{
    id: number;
    left: number;
    delay: number;
    symbol: string;
    duration: number;
    size: number;
    opacity: number;
  }>>([]);

  useEffect(() => {
    const dismissed = localStorage.getItem('lunchlit_v15_banner_dismissed');
    if (!dismissed) setVisible(true);

    // Generate gentle winter snowflakes
    setSnowflakes(
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: Math.random() * 96 + 2, // 2% to 98%
        delay: Math.random() * 5,
        symbol: SNOWFLAKES[Math.floor(Math.random() * SNOWFLAKES.length)],
        duration: 6 + Math.random() * 6,
        size: 13 + Math.random() * 12,
        opacity: 0.35 + Math.random() * 0.45,
      }))
    );
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem('lunchlit_v15_banner_dismissed', 'true');
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-600/30 dark:border-cyan-500/30 bg-gradient-to-br from-cyan-100/90 via-sky-50/95 to-indigo-100/90 dark:from-cyan-500/15 dark:via-blue-600/10 dark:to-indigo-500/15 p-5 sm:p-6 mb-3 shadow-lg backdrop-blur-sm">
      {/* Background Animated Winter Snowflakes */}
      {snowflakes.map((s) => (
        <span
          key={s.id}
          className="absolute pointer-events-none select-none text-sky-500/70 dark:text-cyan-200/80 animate-[confetti-fall_var(--d)_linear_infinite]"
          style={{
            left: `${s.left}%`,
            top: '-15%',
            fontSize: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            opacity: s.opacity,
            filter: 'drop-shadow(0 2px 6px rgba(56, 189, 248, 0.3))',
            ...({ '--d': `${s.duration}s` } as React.CSSProperties),
          }}
        >
          {s.symbol}
        </span>
      ))}

      {/* Dismiss Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2.5 right-2.5 h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-card/60 rounded-full z-10 transition-colors"
        onClick={dismiss}
        title="Dismiss banner"
      >
        <X className="h-4 w-4" />
      </Button>

      {/* Banner Content */}
      <div className="relative z-10 flex flex-col items-center text-center gap-3">
        {/* Version Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-600/15 dark:bg-cyan-500/20 border border-cyan-600/30 dark:border-cyan-400/30 text-cyan-800 dark:text-cyan-300 text-xs font-bold tracking-wide uppercase shadow-sm">
          <Snowflake className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Major Update Released</span>
          <span className="text-muted-foreground">•</span>
          <span className="text-indigo-900 dark:text-cyan-200">v1.5 Year-End Edition</span>
        </div>

        {/* Title */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <ShieldCheck className="h-6 w-6 text-cyan-700 dark:text-cyan-400 hidden sm:inline-block" />
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-display bg-gradient-to-r from-cyan-800 via-blue-700 to-indigo-700 dark:from-cyan-300 dark:via-sky-300 dark:to-indigo-300 bg-clip-text text-transparent">
            LunchLit v1.5 — Safety, Scenic Themes &amp; Year-End Edition
          </h2>
          <Sparkles className="h-6 w-6 text-amber-600 dark:text-amber-300 style-delay-200 hidden sm:inline-block" />
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-700 dark:text-muted-foreground max-w-2xl leading-relaxed">
          Ending 2026 strong &amp; launching 2027! Now with scroll-linked Animated Scenic Backgrounds, vibrant Light Mode polish, custom Profile Flairs, a 12 Months of Greatness tracker, an 8-slide 2026 Recap, Block/Report &amp; Chat Moderation, 62+ College Directory, and the live AI Study Buddy poll. 🌙✨
        </p>

        {/* Feature Highlights Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1 max-w-3xl">
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 text-cyan-600 dark:text-cyan-400" /> Animated Scenic Themes
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <span>🎯</span> 12 Months of Greatness
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <span>🏷️</span> Profile Flairs
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <span>🎆</span> 2026 Year-End Recap
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Block &amp; Chat Moderation
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <Flag className="w-3 h-3 text-destructive" /> Content &amp; User Reporting
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <Vote className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Live AI Buddy Poll
          </Badge>
          <Badge variant="secondary" className="text-[11px] font-semibold bg-white/90 dark:bg-card/80 border border-cyan-600/20 dark:border-cyan-500/20 text-foreground py-1 px-2.5 flex items-center gap-1 shadow-sm">
            <GraduationCap className="w-3 h-3 text-sky-600 dark:text-sky-400" /> 62+ College Directory
          </Badge>
        </div>

        {/* Quick Action Navigation */}
        {(onNavigate || onOpenWrapped) && (
          <div className="flex items-center gap-2 pt-1 flex-wrap justify-center">
            {onOpenWrapped && (
              <Button
                size="sm"
                variant="default"
                className="text-xs font-bold gap-1.5 h-8 px-3 rounded-lg shadow-md bg-amber-500 hover:bg-amber-400 text-slate-950"
                onClick={onOpenWrapped}
              >
                <Sparkles className="w-3.5 h-3.5" /> See 2026 Recap
              </Button>
            )}
            {onNavigate && (
              <Button
                size="sm"
                variant="outline"
                className="text-xs font-medium h-8 px-3 rounded-lg bg-card/60 hover:bg-card border-cyan-500/30 gap-1"
                onClick={() => onNavigate('settings')}
              >
                Try Scenic Themes &amp; Flairs <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            )}
            {onNavigate && (
              <Button
                size="sm"
                variant="outline"
                className="text-xs font-medium h-8 px-3 rounded-lg bg-card/60 hover:bg-card border-cyan-500/30"
                onClick={() => onNavigate('chat')}
              >
                Vote in AI Buddy Poll
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
